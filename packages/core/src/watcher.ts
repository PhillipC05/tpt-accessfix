import { watch, type FSWatcher } from 'chokidar';
import { readFile } from 'node:fs/promises';
import type { AuditConfig, AccessibilityViolation, AuditResult } from '@tpt-accessfix/shared';
import { FrameworkType, ConfidenceScorer, computeImpact, computeSummary } from '@tpt-accessfix/shared';
import { RuleEngine } from './rules/rule-engine.js';

export interface WatcherOptions {
  debounceMs?: number;
  ignorePatterns?: string[];
}

export class FileWatcher {
  private watcher: FSWatcher | null = null;
  private config: AuditConfig;
  private ruleEngine: RuleEngine;
  private confidenceScorer: ConfidenceScorer;
  private fileResults: Map<string, AccessibilityViolation[]> = new Map();
  private onChangeCallback: ((result: AuditResult) => void) | null = null;
  private debounceTimer: NodeJS.Timeout | null = null;
  private options: WatcherOptions;

  constructor(config: AuditConfig = {}, options: WatcherOptions = {}) {
    this.config = {
      framework: FrameworkType.Unknown,
      rules: {},
      ignorePaths: ['node_modules', 'dist', '.git', 'build'],
      ...config,
    };
    this.options = {
      debounceMs: 300,
      ignorePatterns: [],
      ...options,
    };
    this.ruleEngine = new RuleEngine(this.config);
    this.confidenceScorer = new ConfidenceScorer();
  }

  async start(targetDir: string, onChange: (result: AuditResult) => void): Promise<void> {
    this.onChangeCallback = onChange;

    const ignored = [
      '**/node_modules/**',
      '**/dist/**',
      '**/.git/**',
      '**/build/**',
      ...(this.options.ignorePatterns || []),
    ];

    this.watcher = watch(targetDir, {
      ignored,
      persistent: true,
      ignoreInitial: true,
      awaitWriteFinish: {
        stabilityThreshold: 100,
        pollInterval: 50,
      },
    });

    this.watcher.on('change', (filePath: string) => this.handleFileChange(filePath));
    this.watcher.on('add', (filePath: string) => this.handleFileChange(filePath));
    this.watcher.on('unlink', (filePath: string) => this.handleFileRemove(filePath));
  }

  stop(): void {
    if (this.watcher) {
      this.watcher.close();
      this.watcher = null;
    }
    if (this.debounceTimer) {
      clearTimeout(this.debounceTimer);
      this.debounceTimer = null;
    }
  }

  getFileResults(): Map<string, AccessibilityViolation[]> {
    return new Map(this.fileResults);
  }

  getViolations(): AccessibilityViolation[] {
    const allViolations: AccessibilityViolation[] = [];
    for (const violations of this.fileResults.values()) {
      allViolations.push(...violations);
    }
    return allViolations;
  }

  private async handleFileChange(filePath: string): Promise<void> {
    if (this.debounceTimer) {
      clearTimeout(this.debounceTimer);
    }

    this.debounceTimer = setTimeout(async () => {
      await this.auditFile(filePath);
      this.emitResults();
    }, this.options.debounceMs);
  }

  private handleFileRemove(filePath: string): void {
    this.fileResults.delete(filePath);
    this.emitResults();
  }

  private async auditFile(filePath: string): Promise<void> {
    try {
      const content = await readFile(filePath, 'utf-8');
      const violations = await this.ruleEngine.evaluate(filePath, content);

      for (const violation of violations) {
        violation.confidence = this.confidenceScorer.score(violation);
        violation.impact = computeImpact(violation);
      }

      this.fileResults.set(filePath, violations);
    } catch (error) {
      console.error(`Error auditing ${filePath}:`, error);
    }
  }

  private emitResults(): void {
    if (!this.onChangeCallback) return;

    const violations = this.getViolations();
    const result: AuditResult = {
      violations,
      remediations: [],
      summary: computeSummary({
        violations,
        remediations: [],
        summary: {} as any,
        metadata: {} as any,
        timestamp: '',
      }),
      metadata: {
        framework: this.config.framework || FrameworkType.Unknown,
        fileCount: this.fileResults.size,
        totalLines: 0,
        duration: 0,
        engineVersion: '0.1.0',
        configHash: '',
      },
      timestamp: new Date().toISOString(),
    };

    this.onChangeCallback(result);
  }
}

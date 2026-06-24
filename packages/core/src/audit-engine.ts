import { readFile, stat } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import type {
  AuditConfig,
  AuditResult,
  AccessibilityViolation,
  Remediation,
} from '@tpt-accessfix/shared';
import {
  FrameworkType,
  OutputFormat,
  ConfidenceScorer,
  computeImpact,
  RemediationGenerator,
  ReportGenerator,
  computeSummary,
  detectFramework,
} from '@tpt-accessfix/shared';
import { FileScanner } from './file-scanner.js';
import { RuleEngine } from './rules/rule-engine.js';
import { CodemodEngine } from './codemods/codemod-engine.js';
import { PlaywrightBridge } from './playwright/playwright-bridge.js';

interface FileCache {
  hash: string;
  lastModified: number;
  violations: AccessibilityViolation[];
}

export class AuditEngine {
  private config: AuditConfig;
  private fileScanner: FileScanner;
  private ruleEngine: RuleEngine;
  private codemodEngine: CodemodEngine;
  private playwrightBridge: PlaywrightBridge;
  private confidenceScorer: ConfidenceScorer;
  private remediationGenerator: RemediationGenerator;
  private reportGenerator: ReportGenerator;
  private fileCache: Map<string, FileCache> = new Map();

  constructor(config: AuditConfig = {}) {
    this.config = {
      framework: FrameworkType.Unknown,
      level: 'AA' as any,
      rules: {},
      ignorePaths: ['node_modules', 'dist', '.git', 'build'],
      maxDepth: 10,
      output: OutputFormat.JSON,
      watch: false,
      interactive: false,
      ...config,
    };

    this.fileScanner = new FileScanner(this.config);
    this.ruleEngine = new RuleEngine(this.config);
    this.codemodEngine = new CodemodEngine();
    this.playwrightBridge = new PlaywrightBridge();
    this.confidenceScorer = new ConfidenceScorer();
    this.remediationGenerator = new RemediationGenerator();
    this.reportGenerator = new ReportGenerator();
  }

  async run(targetDir: string, incremental = false): Promise<AuditResult> {
    const startTime = Date.now();

    const files = await this.fileScanner.scan(targetDir);

    const framework = this.config.framework || FrameworkType.Unknown;
    if (framework === FrameworkType.Unknown) {
      const allContent = await this.readAllFiles(files);
      this.config.framework = detectFramework(files, allContent);
    }

    const violations: AccessibilityViolation[] = [];

    for (const file of files) {
      const fileStat = await stat(file);
      const currentModified = fileStat.mtimeMs;

      if (incremental) {
        const cached = this.fileCache.get(file);
        if (cached && cached.lastModified >= currentModified) {
          violations.push(...cached.violations);
          continue;
        }
      }

      const content = await readFile(file, 'utf-8');
      const contentHash = this.hashContent(content);

      const fileViolations = await this.ruleEngine.evaluate(file, content);
      violations.push(...fileViolations);

      this.fileCache.set(file, {
        hash: contentHash,
        lastModified: currentModified,
        violations: fileViolations,
      });
    }

    const htmlFiles = files.filter(f => f.endsWith('.html'));
    if (htmlFiles.length > 0) {
      const runtimeViolations = await this.playwrightBridge.analyze(htmlFiles);
      violations.push(...runtimeViolations);
    }

    for (const violation of violations) {
      violation.confidence = this.confidenceScorer.score(violation);
      violation.impact = computeImpact(violation);
    }

    const remediations: Remediation[] = violations.map(v =>
      this.remediationGenerator.generate(v),
    );

    if (this.config.interactive) {
      await this.codemodEngine.applyAutoFixes(violations, remediations);
    }

    const result: AuditResult = {
      violations,
      remediations,
      summary: computeSummary({ violations, remediations, summary: {} as any, metadata: {} as any, timestamp: '' }),
      metadata: {
        framework: this.config.framework || FrameworkType.Unknown,
        fileCount: files.length,
        totalLines: 0,
        duration: Date.now() - startTime,
        engineVersion: '0.1.0',
        configHash: this.getConfigHash(),
      },
      timestamp: new Date().toISOString(),
    };

    result.summary = computeSummary(result);

    return result;
  }

  async generateReport(result: AuditResult, format: OutputFormat): Promise<string> {
    return this.reportGenerator.generate(result, format);
  }

  clearCache(): void {
    this.fileCache.clear();
  }

  getCacheSize(): number {
    return this.fileCache.size;
  }

  private hashContent(content: string): string {
    return createHash('md5').update(content).digest('hex');
  }

  private async readAllFiles(files: string[]): Promise<string> {
    let content = '';
    for (const file of files.slice(0, 20)) {
      try {
        content += await readFile(file, 'utf-8');
      } catch {
        // skip unreadable files
      }
    }
    return content;
  }

  private getConfigHash(): string {
    return JSON.stringify(this.config).length.toString(16);
  }
}
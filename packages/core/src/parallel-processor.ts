import { readFile } from 'node:fs/promises';
import type { AccessibilityViolation, AuditConfig } from '@tpt-accessfix/shared';
import { FrameworkType } from '@tpt-accessfix/shared';
import { RuleEngine } from './rules/rule-engine.js';

export interface ParallelProcessorOptions {
  maxConcurrency?: number;
  chunkSize?: number;
}

interface ProcessChunk {
  files: string[];
  startIndex: number;
}

export class ParallelProcessor {
  private ruleEngine: RuleEngine;
  private options: Required<ParallelProcessorOptions>;

  constructor(config: AuditConfig = {}, options: ParallelProcessorOptions = {}) {
    this.options = {
      maxConcurrency: options.maxConcurrency ?? 4,
      chunkSize: options.chunkSize ?? 10,
    };

    this.ruleEngine = new RuleEngine({
      framework: config.framework || FrameworkType.Unknown,
      rules: config.rules,
    });
  }

  async processFiles(files: string[]): Promise<AccessibilityViolation[]> {
    const chunks = this.createChunks(files);
    const allViolations: AccessibilityViolation[] = [];

    const results = await Promise.all(
      chunks.map(chunk => this.processChunk(chunk))
    );

    for (const violations of results) {
      allViolations.push(...violations);
    }

    return allViolations;
  }

  async processFilesWithProgress(
    files: string[],
    onProgress: (processed: number, total: number) => void
  ): Promise<AccessibilityViolation[]> {
    const chunks = this.createChunks(files);
    const allViolations: AccessibilityViolation[] = [];
    let processed = 0;

    const batchSize = this.options.maxConcurrency;
    for (let i = 0; i < chunks.length; i += batchSize) {
      const batch = chunks.slice(i, i + batchSize);
      const batchResults = await Promise.all(
        batch.map(chunk => this.processChunk(chunk))
      );

      for (const violations of batchResults) {
        allViolations.push(...violations);
      }

      processed += batch.reduce((sum, chunk) => sum + chunk.files.length, 0);
      onProgress(processed, files.length);
    }

    return allViolations;
  }

  private createChunks(files: string[]): ProcessChunk[] {
    const chunks: ProcessChunk[] = [];

    for (let i = 0; i < files.length; i += this.options.chunkSize) {
      chunks.push({
        files: files.slice(i, i + this.options.chunkSize),
        startIndex: i,
      });
    }

    return chunks;
  }

  private async processChunk(chunk: ProcessChunk): Promise<AccessibilityViolation[]> {
    const violations: AccessibilityViolation[] = [];

    const filePromises = chunk.files.map(async (file) => {
      try {
        const content = await readFile(file, 'utf-8');
        return await this.ruleEngine.evaluate(file, content);
      } catch (error) {
        console.error(`Error processing ${file}:`, error);
        return [];
      }
    });

    const results = await Promise.all(filePromises);

    for (const result of results) {
      violations.push(...result);
    }

    return violations;
  }
}

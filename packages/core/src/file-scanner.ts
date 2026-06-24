import { readdir, stat } from 'node:fs/promises';
import { join, extname } from 'node:path';
import type { AuditConfig } from '@tpt-accessfix/shared';

const SUPPORTED_EXTENSIONS = new Set([
  '.ts', '.tsx', '.js', '.jsx', '.vue', '.svelte',
  '.html', '.htm', '.css', '.scss', '.less',
]);

export class FileScanner {
  private config: AuditConfig;

  constructor(config: AuditConfig) {
    this.config = config;
  }

  async scan(targetDir: string): Promise<string[]> {
    const files: string[] = [];
    const ignoreSet = new Set(this.config.ignorePaths || []);

    await this.scanDir(targetDir, targetDir, files, ignoreSet, 0);
    return files;
  }

  private async scanDir(
    rootDir: string,
    currentDir: string,
    files: string[],
    ignoreSet: Set<string>,
    depth: number,
  ): Promise<void> {
    if (this.config.maxDepth && depth > this.config.maxDepth) {
      return;
    }

    const dirName = currentDir.split(/[\\/]/).pop() || '';
    if (ignoreSet.has(dirName)) {
      return;
    }

    let entries: string[];
    try {
      entries = await readdir(currentDir);
    } catch {
      return;
    }

    for (const entry of entries) {
      const fullPath = join(currentDir, entry);

      let entryStat;
      try {
        entryStat = await stat(fullPath);
      } catch {
        continue;
      }

      if (entryStat.isDirectory()) {
        await this.scanDir(rootDir, fullPath, files, ignoreSet, depth + 1);
      } else if (entryStat.isFile()) {
        const ext = extname(entry).toLowerCase();
        if (SUPPORTED_EXTENSIONS.has(ext)) {
          files.push(fullPath);
        }
      }
    }
  }
}
import type { AccessibilityViolation, Codemod, Remediation } from '@tpt-accessfix/shared';
import { ConfidenceLevel } from '@tpt-accessfix/shared';
import { registerBuiltinCodemods } from './builtin-codemods.js';
import { writeFile } from 'node:fs/promises';

export class CodemodEngine {
  private codemods: Map<string, Codemod> = new Map();

  constructor() {
    registerBuiltinCodemods(this);
  }

  register(codemod: Codemod): void {
    this.codemods.set(codemod.id, codemod);
  }

  unregister(codemodId: string): boolean {
    return this.codemods.delete(codemodId);
  }

  getCodemod(id: string): Codemod | undefined {
    return this.codemods.get(id);
  }

  getAllCodemods(): Codemod[] {
    return Array.from(this.codemods.values());
  }

  getCodemodsByRule(ruleId: string): Codemod[] {
    return this.getAllCodemods().filter(c => c.ruleIds.includes(ruleId));
  }

  getCodemodsByConfidence(confidence: ConfidenceLevel): Codemod[] {
    return this.getAllCodemods().filter(c => c.confidence === confidence);
  }

  async loadCustomCodemods(codemodPaths: string[]): Promise<void> {
    for (const codemodPath of codemodPaths) {
      try {
        const codemodModule = await import(codemodPath);
        const codemod = codemodModule.default || codemodModule;
        if (this.isValidCodemod(codemod)) {
          this.register(codemod);
        }
      } catch (error) {
        console.error(`Failed to load custom codemod from ${codemodPath}:`, error);
      }
    }
  }

  private isValidCodemod(codemod: unknown): codemod is Codemod {
    return (
      typeof codemod === 'object' &&
      codemod !== null &&
      'id' in codemod &&
      'name' in codemod &&
      'apply' in codemod &&
      typeof (codemod as Codemod).apply === 'function'
    );
  }

  async applyAutoFixes(
    violations: AccessibilityViolation[],
    remediations: Remediation[],
  ): Promise<void> {
    const fileGroups = new Map<string, Array<{ violation: AccessibilityViolation; remediation: Remediation }>>();

    for (let i = 0; i < violations.length; i++) {
      const violation = violations[i];
      const remediation = remediations[i];

      if (violation.confidence !== ConfidenceLevel.High) continue;

      const file = violation.source.file;
      if (!fileGroups.has(file)) {
        fileGroups.set(file, []);
      }
      fileGroups.get(file)!.push({ violation, remediation });
    }

    for (const [filePath, fixes] of fileGroups) {
      await this.applyFixesToFile(filePath, fixes);
    }
  }

  private async applyFixesToFile(
    filePath: string,
    fixes: Array<{ violation: AccessibilityViolation; remediation: Remediation }>,
  ): Promise<void> {
    try {
      const { readFile } = await import('node:fs/promises');
      let content = await readFile(filePath, 'utf-8');
      let modified = false;

      for (const { violation, remediation } of fixes) {
        const codemod = this.findApplicableCodemod(violation);
        if (codemod) {
          const result = codemod.apply(filePath, content, violation);
          if (result.success && result.modified && result.content) {
            content = result.content;
            modified = true;
          }
        } else if (remediation.before && remediation.after) {
          if (content.includes(remediation.before)) {
            content = content.replace(remediation.before, remediation.after);
            modified = true;
          }
        }
      }

      if (modified) {
        await writeFile(filePath, content, 'utf-8');
      }
    } catch (error) {
      console.error(`Error applying fixes to ${filePath}:`, error);
    }
  }

  private findApplicableCodemod(violation: AccessibilityViolation): Codemod | undefined {
    for (const [, codemod] of this.codemods) {
      if (codemod.ruleIds.includes(violation.ruleId)) {
        return codemod;
      }
    }
    return undefined;
  }
}
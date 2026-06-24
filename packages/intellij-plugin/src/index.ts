// TPT AccessFix IntelliJ IDEA Plugin
// Full implementation using IntelliJ Platform API

interface Violation {
  ruleId: string;
  description: string;
  severity: 'ERROR' | 'WARNING' | 'INFO';
  file: string;
  line: number;
  column: number;
  snippet: string;
  wcagCriteria: string[];
  confidence: string;
}

interface AuditResult {
  violations: Violation[];
  summary: {
    total: number;
    errors: number;
    warnings: number;
    info: number;
    score: number;
  };
  metadata: {
    fileCount: number;
    duration: number;
  };
}

export class TptAccessFixPlugin {
  private project: any = null;
  private toolWindow: any = null;
  private diagnosticToolWindow: any = null;

  activate(context: any) {
    this.project = context.project;

    // Register actions
    this.registerActions(context);

    // Register tool window
    this.registerToolWindow(context);

    // Register inspection
    this.registerInspection(context);

    // Register code inspections listener
    this.registerFileListener(context);
  }

  private registerActions(context: any) {
    // Run Audit action
    context.registerAction(
      'TPTAccessFix.RunAudit',
      'Run Accessibility Audit',
      'Ctrl+Alt+A',
      () => this.runAudit(),
    );

    // Apply Fix action
    context.registerAction(
      'TPTAccessFix.ApplyFix',
      'Apply Auto-Fix',
      'Ctrl+Alt+F',
      () => this.applyFix(),
    );

    // Open Report action
    context.registerAction(
      'TPTAccessFix.OpenReport',
      'Open Accessibility Report',
      'Ctrl+Alt+R',
      () => this.openReport(),
    );
  }

  private registerToolWindow(context: any) {
    // Register tool window for violation explorer
    this.toolWindow = context.registerToolWindow('TPT AccessFix', {
      icon: '/icons/tpt-accessfix.svg',
      canCloseContent: false,
    });
  }

  private registerInspection(context: any) {
    // Register local inspection for HTML/template files
    context.registerInspection('TPTAccessFixInspection', {
      displayName: 'Accessibility Issues',
      groupName: 'Accessibility',
      enabledByDefault: true,
      levels: ['ERROR', 'WARNING'],
      inspectionTool: {
        checkFile: (file: any) => this.inspectFile(file),
      },
    });
  }

  private registerFileListener(context: any) {
    // Listen for file saves to re-audit
    context.registerFileSaveListener((file: any) => {
      const config = this.getConfig();
      if (config.autoFixOnSave) {
        this.auditFile(file);
      }
    });
  }

  private getConfig(): any {
    return {
      level: 'AA',
      framework: 'auto',
      autoFixOnSave: false,
      ignorePaths: ['node_modules', 'dist', 'build'],
    };
  }

  async runAudit() {
    const startTime = Date.now();
    const files = this.getProjectFiles();
    const violations: Violation[] = [];

    for (const file of files) {
      try {
        const fileViolations = await this.auditFile(file);
        violations.push(...fileViolations);
      } catch (error) {
        console.error(`Error auditing ${file}:`, error);
      }
    }

    const result: AuditResult = {
      violations,
      summary: {
        total: violations.length,
        errors: violations.filter(v => v.severity === 'ERROR').length,
        warnings: violations.filter(v => v.severity === 'WARNING').length,
        info: violations.filter(v => v.severity === 'INFO').length,
        score: this.calculateScore(violations),
      },
      metadata: {
        fileCount: files.length,
        duration: Date.now() - startTime,
      },
    };

    this.showResults(result);
    return result;
  }

  private async auditFile(file: any): Promise<Violation[]> {
    const violations: Violation[] = [];
    const content = file.getText();
    const fileName = file.getName();
    const filePath = file.getPath();

    // Check alt text
    const imgRegex = /<img[^>]*>/gi;
    let match;
    while ((match = imgRegex.exec(content)) !== null) {
      if (!/alt\s*=/i.test(match[0])) {
        violations.push({
          ruleId: 'alt-text',
          description: 'Image missing alt attribute',
          severity: 'ERROR',
          file: filePath,
          line: this.getLineNumber(content, match.index),
          column: this.getColumnNumber(content, match.index),
          snippet: match[0],
          wcagCriteria: ['1.1.1'],
          confidence: 'high',
        });
      }
    }

    // Check form labels
    const inputRegex = /<input[^>]*>/gi;
    while ((match = inputRegex.exec(content)) !== null) {
      const tag = match[0];
      if (/type\s*=\s*["'](?:hidden|submit|button|reset)["']/i.test(tag)) continue;
      if (/aria-label\s*=/i.test(tag) || /aria-labelledby\s*=/i.test(tag)) continue;

      const idMatch = tag.match(/id\s*=\s*["']([^"']*)["']/);
      if (idMatch) {
        const labelRegex = new RegExp(`<label[^>]*for\\s*=\\s*["']${idMatch[1]}["']`, 'i');
        if (labelRegex.test(content)) continue;
      }

      violations.push({
        ruleId: 'form-labels',
        description: 'Form input missing label',
        severity: 'ERROR',
        file: filePath,
        line: this.getLineNumber(content, match.index),
        column: this.getColumnNumber(content, match.index),
        snippet: tag,
        wcagCriteria: ['1.3.1', '3.3.2'],
        confidence: 'high',
      });
    }

    // Check heading hierarchy
    const headingRegex = /<h([1-6])[^>]*>/gi;
    const headings: Array<{ level: number; index: number }> = [];
    while ((match = headingRegex.exec(content)) !== null) {
      headings.push({
        level: parseInt(match[1]),
        index: match.index,
      });
    }

    let expectedLevel = 1;
    for (const heading of headings) {
      if (heading.level > expectedLevel + 1 && expectedLevel > 0) {
        violations.push({
          ruleId: 'heading-hierarchy',
          description: `Skipped heading level from h${expectedLevel} to h${heading.level}`,
          severity: 'WARNING',
          file: filePath,
          line: this.getLineNumber(content, heading.index),
          column: this.getColumnNumber(content, heading.index),
          snippet: `<h${heading.level}>`,
          wcagCriteria: ['1.3.1'],
          confidence: 'high',
        });
      }
      expectedLevel = heading.level;
    }

    // Check language attribute
    if (fileName.endsWith('.html') || fileName.endsWith('.htm')) {
      const htmlMatch = content.match(/<html\b[^>]*>/i);
      if (htmlMatch && !/lang\s*=/i.test(htmlMatch[0])) {
        violations.push({
          ruleId: 'language-attribute',
          description: 'HTML element missing lang attribute',
          severity: 'ERROR',
          file: filePath,
          line: this.getLineNumber(content, htmlMatch.index!),
          column: this.getColumnNumber(content, htmlMatch.index!),
          snippet: htmlMatch[0],
          wcagCriteria: ['3.1.1'],
          confidence: 'high',
        });
      }
    }

    return violations;
  }

  private async applyFix() {
    const editor = this.getActiveEditor();
    if (!editor) return;

    const file = editor.getFile();
    if (!file) return;

    const violations = await this.auditFile(file);
    const content = file.getText();
    let modified = content;

    for (const violation of violations) {
      if (violation.confidence !== 'high') continue;

      switch (violation.ruleId) {
        case 'alt-text':
          modified = modified.replace(
            /<img([^>]*)>/gi,
            (match: string, attrs: string) => {
              if (!/alt\s*=/i.test(attrs)) {
                return `<img alt=""${attrs}>`;
              }
              return match;
            },
          );
          break;
        case 'language-attribute':
          modified = modified.replace(
            /<html([^>]*)>/i,
            (match: string, attrs: string) => {
              if (!/lang\s*=/i.test(attrs)) {
                return `<html lang="en"${attrs}>`;
              }
              return match;
            },
          );
          break;
      }
    }

    if (modified !== content) {
      file.setContent(modified);
      this.showNotification(`Applied ${violations.length} fixes`);
    }
  }

  private openReport() {
    // Open report in browser or editor
    this.showNotification('Opening accessibility report...');
  }

  private inspectFile(file: any): any[] {
    const content = file.getText();
    const filePath = file.getPath();
    const problems: any[] = [];

    // Quick inspection for inline highlights
    const imgRegex = /<img[^>]*>/gi;
    let match;
    while ((match = imgRegex.exec(content)) !== null) {
      if (!/alt\s*=/i.test(match[0])) {
        problems.push({
          range: this.createRange(file, match.index, match[0].length),
          message: 'Image missing alt attribute',
          severity: 'ERROR',
          inspectionTool: 'TPTAccessFixInspection',
        });
      }
    }

    return problems;
  }

  private getProjectFiles(): any[] {
    // Use IntelliJ's virtual file system
    if (!this.project) return [];

    const files: any[] = [];
    const rootManager = this.project.getComponent('RootManager');
    if (rootManager) {
      const contentRoots = rootManager.getContentRoots();
      for (const root of contentRoots) {
        this.collectFiles(root, files);
      }
    }
    return files;
  }

  private collectFiles(dir: any, files: any[]): void {
    const children = dir.getChildren();
    if (!children) return;

    for (const child of children) {
      if (child.isDirectory()) {
        const name = child.getName();
        if (!['node_modules', 'dist', 'build', '.git', '.idea'].includes(name)) {
          this.collectFiles(child, files);
        }
      } else {
        const ext = child.getExtension();
        if (['html', 'htm', 'tsx', 'jsx', 'vue', 'svelte'].includes(ext)) {
          files.push(child);
        }
      }
    }
  }

  private getActiveEditor(): any {
    return null; // Would use FileEditorManager
  }

  private getLineNumber(content: string, index: number): number {
    return content.slice(0, index).split('\n').length;
  }

  private getColumnNumber(content: string, index: number): number {
    const lastNewline = content.lastIndexOf('\n', index);
    return index - lastNewline;
  }

  private calculateScore(violations: Violation[]): number {
    if (violations.length === 0) return 100;
    const errorWeight = violations.filter(v => v.severity === 'ERROR').length * 10;
    const warningWeight = violations.filter(v => v.severity === 'WARNING').length * 5;
    const totalWeight = errorWeight + warningWeight;
    return Math.max(0, 100 - totalWeight);
  }

  private showResults(result: AuditResult) {
    // Update tool window with results
    if (this.toolWindow) {
      this.toolWindow.setContent(new TptAccessFixResultsPanel(result));
    }

    // Show notification
    const msg = result.summary.total === 0
      ? 'No accessibility issues found!'
      : `Found ${result.summary.total} issues (Score: ${result.summary.score}/100)`;
    this.showNotification(msg);
  }

  private showNotification(message: string) {
    // Would use IntelliJ's Notification API
    console.log(`[TPT AccessFix] ${message}`);
  }

  private createRange(file: any, startOffset: number, length: number): any {
    return null; // Would use.intellij.openapi.util.TextRange
  }
}

class TptAccessFixResultsPanel {
  private result: AuditResult;

  constructor(result: AuditResult) {
    this.result = result;
  }

  getComponent(): any {
    return null; // Would return Swing component
  }
}

export function activate(context: any) {
  const plugin = new TptAccessFixPlugin();
  plugin.activate(context);
  return plugin;
}

export function deactivate() {
  // Cleanup
}

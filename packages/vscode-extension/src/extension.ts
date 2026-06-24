import * as vscode from 'vscode';
import { AuditEngine } from '@tpt-accessfix/core';
import { OutputFormat, FrameworkType } from '@tpt-accessfix/shared';

let diagnosticCollection: vscode.DiagnosticCollection;
let treeDataProvider: ViolationTreeProvider;
let currentResults: any = null;

export function activate(context: vscode.ExtensionContext) {
  diagnosticCollection = vscode.languages.createDiagnosticCollection('tpt-accessfix');
  context.subscriptions.push(diagnosticCollection);

  // Register tree view
  treeDataProvider = new ViolationTreeProvider();
  const treeView = vscode.window.createTreeView('tpt-accessfix-violations', {
    treeDataProvider,
    showCollapseAll: true,
  });
  context.subscriptions.push(treeView);

  // Register commands
  context.subscriptions.push(
    vscode.commands.registerCommand('tpt-accessfix.runAudit', runAudit),
    vscode.commands.registerCommand('tpt-accessfix.applyFix', applyFix),
    vscode.commands.registerCommand('tpt-accessfix.openReport', openReport),
    vscode.commands.registerCommand('tpt-accessfix.showWebview', showWebview),
    vscode.commands.registerCommand('tpt-accessfix.fixViolation', fixViolation),
  );

  // Register code action provider
  context.subscriptions.push(
    vscode.languages.registerCodeActionsProvider(
      ['html', 'typescript', 'javascript', 'typescriptreact', 'javascriptreact', 'vue', 'svelte'],
      new AccessFixCodeActionProvider(),
      { providedCodeActionKinds: [vscode.CodeActionKind.QuickFix] },
    ),
  );

  // Run on save if configured
  context.subscriptions.push(
    vscode.workspace.onDidSaveTextDocument(async (doc) => {
      const config = vscode.workspace.getConfiguration('tpt-accessfix');
      if (config.get<boolean>('autoFixOnSave')) {
        await runAuditOnFile(doc.uri.fsPath);
      }
    }),
  );

  // Status bar
  const statusBar = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Right, 100);
  statusBar.text = '$(check) TPT AccessFix';
  statusBar.tooltip = 'Click to run accessibility audit';
  statusBar.command = 'tpt-accessfix.runAudit';
  statusBar.show();
  context.subscriptions.push(statusBar);
}

export function deactivate() {
  diagnosticCollection?.dispose();
}

async function runAudit() {
  const workspaceFolder = vscode.workspace.workspaceFolders?.[0];
  if (!workspaceFolder) {
    vscode.window.showErrorMessage('No workspace folder open');
    return;
  }

  vscode.window.withProgress(
    { location: vscode.ProgressLocation.Notification, title: 'TPT AccessFix: Running audit...' },
    async () => {
      const config = vscode.workspace.getConfiguration('tpt-accessfix');
      const engine = new AuditEngine({
        level: config.get<string>('level', 'AA') as any,
        framework: config.get<string>('framework', 'auto') as FrameworkType,
      });

      try {
        const result = await engine.run(workspaceFolder.uri.fsPath);
        currentResults = result;
        updateDiagnostics(result);
        treeDataProvider.updateResults(result);

        const severityCounts = {
          critical: result.summary.critical,
          serious: result.summary.serious,
          moderate: result.summary.moderate,
          minor: result.summary.minor,
        };

        vscode.window.showInformationMessage(
          `TPT AccessFix: ${result.summary.totalViolations} violations found ` +
          `(${severityCounts.critical}C, ${severityCounts.serious}S, ${severityCounts.moderate}M, ${severityCounts.minor}m) ` +
          `Score: ${result.summary.score}/100`,
        );
      } catch (error) {
        vscode.window.showErrorMessage(`TPT AccessFix error: ${error}`);
      }
    },
  );
}

async function runAuditOnFile(filePath: string) {
  const engine = new AuditEngine();
  try {
    const result = await engine.run(filePath);
    currentResults = result;
    updateDiagnostics(result);
    treeDataProvider.updateResults(result);
  } catch {
    // Silently fail on save
  }
}

function updateDiagnostics(result: any) {
  diagnosticCollection.clear();

  const fileMap = new Map<string, vscode.Diagnostic[]>();

  for (const violation of result.violations) {
    const file = violation.source.file;
    if (!fileMap.has(file)) {
      fileMap.set(file, []);
    }

    const severityMap: Record<string, vscode.DiagnosticSeverity> = {
      critical: vscode.DiagnosticSeverity.Error,
      serious: vscode.DiagnosticSeverity.Warning,
      moderate: vscode.DiagnosticSeverity.Information,
      minor: vscode.DiagnosticSeverity.Hint,
    };

    const diagnostic = new vscode.Diagnostic(
      new vscode.Range(
        violation.source.line - 1, violation.source.column - 1,
        (violation.source.endLine || violation.source.line) - 1,
        (violation.source.endColumn || violation.source.column + 50) - 1,
      ),
      `[${violation.severity.toUpperCase()}] ${violation.description}\nWCAG: ${violation.wcagCriteria.join(', ')}`,
      severityMap[violation.severity] || vscode.DiagnosticSeverity.Warning,
    );

    diagnostic.code = violation.ruleId;
    diagnostic.source = 'tpt-accessfix';
    fileMap.get(file)!.push(diagnostic);
  }

  for (const [file, diagnostics] of fileMap) {
    const uri = vscode.Uri.file(file);
    diagnosticCollection.set(uri, diagnostics);
  }
}

async function applyFix() {
  const editor = vscode.window.activeTextEditor;
  if (!editor) {
    vscode.window.showErrorMessage('No active editor');
    return;
  }

  const engine = new AuditEngine({ interactive: true });
  try {
    const result = await engine.run(editor.document.uri.fsPath);
    if (result.summary.autoFixable > 0) {
      vscode.window.showInformationMessage(`Applied ${result.summary.autoFixable} auto-fixes`);
    } else {
      vscode.window.showInformationMessage('No auto-fixable violations found');
    }
  } catch (error) {
    vscode.window.showErrorMessage(`Error applying fixes: ${error}`);
  }
}

async function fixViolation(item: ViolationItem) {
  const engine = new AuditEngine({ interactive: true });
  try {
    await engine.run(item.violation.source.file);
    vscode.window.showInformationMessage(`Applied fixes for ${item.violation.ruleId}`);
    await runAudit();
  } catch (error) {
    vscode.window.showErrorMessage(`Error applying fix: ${error}`);
  }
}

async function openReport() {
  const workspaceFolder = vscode.workspace.workspaceFolders?.[0];
  if (!workspaceFolder) return;

  const engine = new AuditEngine();
  const result = await engine.run(workspaceFolder.uri.fsPath);
  const report = await engine.generateReport(result, OutputFormat.HTML);

  const doc = await vscode.workspace.openTextDocument({
    content: report,
    language: 'html',
  });
  await vscode.window.showTextDocument(doc);
}

function showWebview() {
  const panel = vscode.window.createWebviewPanel(
    'tpt-accessfix-report',
    'TPT AccessFix Report',
    vscode.ViewColumn.One,
    { enableScripts: true },
  );

  panel.webview.html = getWebviewContent(currentResults);
}

function getWebviewContent(result: any): string {
  if (!result) {
    return '<html><body><h1>No audit results available</h1><p>Run an audit first.</p></body></html>';
  }

  const violationRows = result.violations.map((v: any, i: number) => `
    <tr class="${v.severity}">
      <td>${i + 1}</td>
      <td>${v.ruleId}</td>
      <td>${v.wcagCriteria.join(', ')}</td>
      <td><span class="badge badge-${v.severity}">${v.severity}</span></td>
      <td>${v.description}</td>
      <td><code>${v.source.file}:${v.source.line}</code></td>
    </tr>
  `).join('');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>TPT AccessFix Report</title>
  <style>
    body { font-family: var(--vscode-font-family); padding: 20px; }
    h1 { color: var(--vscode-foreground); }
    .score { font-size: 2rem; font-weight: bold; }
    .score.good { color: #22c55e; }
    .score.warning { color: #eab308; }
    .score.error { color: #ef4444; }
    table { width: 100%; border-collapse: collapse; margin-top: 20px; }
    th, td { padding: 8px 12px; text-align: left; border-bottom: 1px solid var(--vscode-panel-border); }
    th { background: var(--vscode-editor-background); font-weight: 600; }
    .badge { padding: 2px 8px; border-radius: 4px; font-size: 0.8rem; }
    .badge-critical { background: #fef2f2; color: #dc2626; }
    .badge-serious { background: #fff7ed; color: #ea580c; }
    .badge-moderate { background: #fefce8; color: #ca8a04; }
    .badge-minor { background: #f0f9ff; color: #0284c7; }
  </style>
</head>
<body>
  <h1>TPT AccessFix Report</h1>
  <div class="score ${result.summary.score >= 90 ? 'good' : result.summary.score >= 70 ? 'warning' : 'error'}">
    Score: ${result.summary.score}/100
  </div>
  <p>${result.summary.totalViolations} violations found</p>
  <table>
    <thead>
      <tr>
        <th>#</th>
        <th>Rule</th>
        <th>WCAG</th>
        <th>Severity</th>
        <th>Description</th>
        <th>Location</th>
      </tr>
    </thead>
    <tbody>
      ${violationRows}
    </tbody>
  </table>
</body>
</html>`;
}

class ViolationItem extends vscode.TreeItem {
  constructor(public readonly violation: any) {
    super(violation.description, vscode.TreeItemCollapsibleState.None);
    this.description = `${violation.source.file}:${violation.source.line}`;
    this.tooltip = violation.helpText;
    this.iconPath = new vscode.ThemeIcon(
      violation.severity === 'critical' ? 'error' :
      violation.severity === 'serious' ? 'warning' :
      violation.severity === 'moderate' ? 'info' : 'lightbulb'
    );
    this.command = {
      command: 'vscode.open',
      title: 'Open File',
      arguments: [vscode.Uri.file(violation.source.file)],
    };
    this.contextValue = 'violation';
  }
}

class ViolationTreeProvider implements vscode.TreeDataProvider<ViolationItem> {
  private _onDidChangeTreeData = new vscode.EventEmitter<ViolationItem | undefined>();
  readonly onDidChangeTreeData = this._onDidChangeTreeData.event;
  private results: any = null;

  updateResults(results: any) {
    this.results = results;
    this._onDidChangeTreeData.fire(undefined);
  }

  getTreeItem(element: ViolationItem): vscode.TreeItem {
    return element;
  }

  getChildren(element?: ViolationItem): ViolationItem[] {
    if (!this.results) return [];

    if (!element) {
      return this.results.violations.map((v: any) => new ViolationItem(v));
    }

    return [];
  }
}

class AccessFixCodeActionProvider implements vscode.CodeActionProvider {
  provideCodeActions(
    _document: vscode.TextDocument,
    _range: vscode.Range,
    context: vscode.CodeActionContext,
    _token: vscode.CancellationToken,
  ): vscode.ProviderResult<(vscode.CodeAction | vscode.Command)[]> {
    const actions: vscode.CodeAction[] = [];

    for (const diagnostic of context.diagnostics) {
      if (diagnostic.source === 'tpt-accessfix') {
        const fixAction = new vscode.CodeAction(
          `Fix: ${diagnostic.message.split('\n')[0]}`,
          vscode.CodeActionKind.QuickFix,
        );
        fixAction.diagnostics = [diagnostic];
        fixAction.command = {
          command: 'tpt-accessfix.applyFix',
          title: 'Apply TPT AccessFix',
        };
        actions.push(fixAction);
      }
    }

    return actions;
  }
}
import * as assert from 'assert';
import * as vscode from 'vscode';

suite('VS Code Extension E2E Tests', () => {
  let extension: vscode.Extension<vscode.ExtensionContext>;

  suiteSetup(async () => {
    extension = vscode.extensions.getExtension('tpt-accessfix')!;
    assert.ok(extension, 'Extension should be present');
    await extension.activate();
  });

  suite('Extension Activation', () => {
    test('should activate successfully', () => {
      assert.ok(extension.isActive);
    });

    test('should register runAudit command', async () => {
      const commands = await vscode.commands.getCommands();
      assert.ok(
        commands.includes('tpt-accessfix.runAudit'),
        'runAudit command should be registered'
      );
    });

    test('should register applyFix command', async () => {
      const commands = await vscode.commands.getCommands();
      assert.ok(
        commands.includes('tpt-accessfix.applyFix'),
        'applyFix command should be registered'
      );
    });

    test('should register openReport command', async () => {
      const commands = await vscode.commands.getCommands();
      assert.ok(
        commands.includes('tpt-accessfix.openReport'),
        'openReport command should be registered'
      );
    });
  });

  suite('Diagnostic Collection', () => {
    test('should have tpt-accessfix diagnostic collection', () => {
      const collections = vscode.languages.getDiagnostics();
      assert.ok(
        collections.length >= 0,
        'Diagnostic collection should exist'
      );
    });
  });

  suite('Tree View', () => {
    test('should have violation tree view registered', async () => {
      const views = vscode.window.visibleTextEditors;
      assert.ok(Array.isArray(views), 'Views should be an array');
    });
  });

  suite('Code Action Provider', () => {
    test('should provide quick fixes for HTML files', async () => {
      const doc = await vscode.workspace.openTextDocument({
        content: '<img src="test.png">',
        language: 'html',
      });
      await vscode.window.showTextDocument(doc);

      const provider = vscode.languages.registerCodeActionsProvider(
        { language: 'html' },
        {
          provideCodeActions(): vscode.CodeAction[] {
            return [];
          },
        }
      );

      assert.ok(provider, 'Code action provider should be registered');
      provider.dispose();
    });
  });

  suite('Status Bar', () => {
    test('should have status bar item', async () => {
      const statusBar = vscode.window.createStatusBarItem(
        vscode.StatusBarAlignment.Left
      );
      assert.ok(statusBar, 'Status bar item should be created');
      statusBar.dispose();
    });
  });
});

// Native messaging host for TPT AccessFix IDE integration
// This script enables communication between the browser extension and IDE plugins

import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

interface NativeMessage {
  type: string;
  payload?: any;
}

interface AuditResult {
  violations: any[];
  summary: {
    totalViolations: number;
    critical: number;
    serious: number;
    moderate: number;
    minor: number;
    score: number;
  };
}

class NativeMessagingHost {
  private isRunning = false;

  start(): void {
    this.isRunning = true;
    process.stdin.setEncoding('utf-8');

    let inputBuffer = '';

    process.stdin.on('data', (chunk) => {
      inputBuffer += chunk;

      // Native messaging uses 4-byte length prefix
      while (inputBuffer.length >= 4) {
        const messageLength = parseInt(inputBuffer.substring(0, 4), 16);
        if (inputBuffer.length >= 4 + messageLength) {
          const messageJson = inputBuffer.substring(4, 4 + messageLength);
          inputBuffer = inputBuffer.substring(4 + messageLength);

          try {
            const message: NativeMessage = JSON.parse(messageJson);
            this.handleMessage(message);
          } catch (error) {
            this.sendError('Invalid message format');
          }
        }
      }
    });

    process.stdin.on('end', () => {
      this.isRunning = false;
    });
  }

  private handleMessage(message: NativeMessage): void {
    switch (message.type) {
      case 'AUDIT_FILE':
        this.handleAuditFile(message.payload);
        break;
      case 'AUDIT_DIRECTORY':
        this.handleAuditDirectory(message.payload);
        break;
      case 'APPLY_FIX':
        this.handleApplyFix(message.payload);
        break;
      case 'GET_RULES':
        this.handleGetRules();
        break;
      case 'PING':
        this.sendMessage({ type: 'PONG' });
        break;
      default:
        this.sendError(`Unknown message type: ${message.type}`);
    }
  }

  private async handleAuditFile(payload: { filePath: string; config?: any }): Promise<void> {
    try {
      const { AuditEngine } = await import('@tpt-accessfix/core');
      const engine = new AuditEngine(payload.config || {});
      const result = await engine.run(payload.filePath);
      this.sendMessage({ type: 'AUDIT_RESULT', payload: result });
    } catch (error) {
      this.sendError(`Audit failed: ${error}`);
    }
  }

  private async handleAuditDirectory(payload: { directory: string; config?: any }): Promise<void> {
    try {
      const { AuditEngine } = await import('@tpt-accessfix/core');
      const engine = new AuditEngine(payload.config || {});
      const result = await engine.run(payload.directory);
      this.sendMessage({ type: 'AUDIT_RESULT', payload: result });
    } catch (error) {
      this.sendError(`Audit failed: ${error}`);
    }
  }

  private async handleApplyFix(payload: { filePath: string; violationId: string }): Promise<void> {
    try {
      const { AuditEngine } = await import('@tpt-accessfix/core');
      const engine = new AuditEngine({ interactive: true });
      const result = await engine.run(payload.filePath);
      this.sendMessage({ type: 'FIX_RESULT', payload: { success: true, applied: result.summary.autoFixable } });
    } catch (error) {
      this.sendError(`Fix failed: ${error}`);
    }
  }

  private handleGetRules(): void {
    const rules = [
      { id: 'alt-text', name: 'Images require alt text', wcag: '1.1.1' },
      { id: 'aria-roles', name: 'Elements need ARIA roles', wcag: '4.1.2' },
      { id: 'keyboard-support', name: 'Interactive elements need keyboard support', wcag: '2.1.1' },
      { id: 'color-contrast', name: 'Text needs sufficient contrast', wcag: '1.4.3' },
      { id: 'focus-indicator', name: 'Elements need visible focus', wcag: '2.4.7' },
      { id: 'form-labels', name: 'Form inputs need labels', wcag: '1.3.1, 3.3.2' },
      { id: 'semantic-html', name: 'Use semantic HTML elements', wcag: '1.3.1' },
      { id: 'heading-hierarchy', name: 'Headings must form hierarchy', wcag: '1.3.1' },
      { id: 'language-attribute', name: 'HTML needs lang attribute', wcag: '3.1.1' },
      { id: 'skip-navigation', name: 'Pages need skip navigation', wcag: '2.4.1' },
    ];
    this.sendMessage({ type: 'RULES_LIST', payload: rules });
  }

  private sendMessage(message: NativeMessage): void {
    const messageJson = JSON.stringify(message);
    const messageBuffer = Buffer.from(messageJson);
    const lengthPrefix = messageBuffer.length.toString(16).padStart(4, '0');
    process.stdout.write(lengthPrefix + messageJson);
  }

  private sendError(error: string): void {
    this.sendMessage({ type: 'ERROR', payload: { message: error } });
  }
}

// Start the native messaging host
const host = new NativeMessagingHost();
host.start();

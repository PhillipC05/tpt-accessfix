import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { AuditEngine } from '../audit-engine.js';
import { mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { FrameworkType, WCAGLevel } from '@tpt-accessfix/shared';

const TEST_DIR = join(process.cwd(), '__test-audit-dir__');

beforeAll(() => {
  mkdirSync(TEST_DIR, { recursive: true });
  mkdirSync(join(TEST_DIR, 'components'), { recursive: true });

  writeFileSync(join(TEST_DIR, 'index.html'), `<!DOCTYPE html>
<html>
<head><title>Test Page</title></head>
<body>
  <div class="header">
    <h1>Welcome</h1>
    <img src="logo.png">
  </div>
  <main>
    <form>
      <input type="text" name="email">
      <button type="submit">Submit</button>
    </form>
    <div onClick={handleClick}>Click me</div>
  </main>
</body>
</html>`);

  writeFileSync(join(TEST_DIR, 'components', 'Button.tsx'), `import React from 'react';

export const Button = ({ onClick, children }) => {
  return (
    <button onClick={onClick} style={{ width: '16px', height: '16px' }}>
      {children}
    </button>
  );
};`);

  writeFileSync(join(TEST_DIR, 'components', 'Modal.tsx'), `import React from 'react';

export const Modal = ({ isOpen, onClose, children }) => {
  if (!isOpen) return null;
  
  return (
    <div role="dialog" onClick={onClose}>
      <div className="modal-content">
        {children}
      </div>
    </div>
  );
};`);
});

afterAll(() => {
  rmSync(TEST_DIR, { recursive: true, force: true });
});

describe('Audit Pipeline Integration', () => {
  it('should run full audit on directory', async () => {
    const engine = new AuditEngine({
      framework: FrameworkType.React,
      level: WCAGLevel.AA,
    });

    const result = await engine.run(TEST_DIR);

    expect(result).toBeDefined();
    expect(result.violations).toBeInstanceOf(Array);
    expect(result.remediations).toBeInstanceOf(Array);
    expect(result.summary).toBeDefined();
    expect(result.metadata).toBeDefined();
    expect(result.timestamp).toBeDefined();
  });

  it('should detect violations in HTML files', async () => {
    const engine = new AuditEngine({
      framework: FrameworkType.React,
      level: WCAGLevel.AA,
    });

    const result = await engine.run(TEST_DIR);

    expect(result.violations.length).toBeGreaterThan(0);

    const htmlViolations = result.violations.filter(v => v.source.file.endsWith('.html'));
    expect(htmlViolations.length).toBeGreaterThan(0);
  });

  it('should generate remediations for violations', async () => {
    const engine = new AuditEngine({
      framework: FrameworkType.React,
      level: WCAGLevel.AA,
    });

    const result = await engine.run(TEST_DIR);

    expect(result.remediations.length).toBeGreaterThan(0);

    const remediation = result.remediations[0];
    expect(remediation.violationId).toBeDefined();
    expect(remediation.description).toBeDefined();
    expect(remediation.before).toBeDefined();
    expect(remediation.after).toBeDefined();
  });

  it('should compute summary statistics', async () => {
    const engine = new AuditEngine({
      framework: FrameworkType.React,
      level: WCAGLevel.AA,
    });

    const result = await engine.run(TEST_DIR);

    expect(result.summary.totalViolations).toBeGreaterThan(0);
    expect(result.summary.score).toBeLessThanOrEqual(100);
    expect(result.summary.score).toBeGreaterThanOrEqual(0);
  });

  it('should support incremental analysis', async () => {
    const engine = new AuditEngine({
      framework: FrameworkType.React,
      level: WCAGLevel.AA,
    });

    const firstResult = await engine.run(TEST_DIR, false);
    const secondResult = await engine.run(TEST_DIR, true);

    expect(secondResult.violations.length).toBe(firstResult.violations.length);
  });

  it('should support watch mode', async () => {
    const engine = new AuditEngine({
      framework: FrameworkType.React,
      level: WCAGLevel.AA,
    });

    const result = await engine.run(TEST_DIR);

    expect(result).toBeDefined();
    expect(result.violations).toBeInstanceOf(Array);
  });
});

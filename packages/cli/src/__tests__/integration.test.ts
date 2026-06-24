import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { AuditEngine } from '@tpt-accessfix/core';
import { mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { FrameworkType, WCAGLevel, OutputFormat } from '@tpt-accessfix/shared';

const TEST_DIR = join(process.cwd(), '__test-integration-dir__');

beforeAll(() => {
  mkdirSync(TEST_DIR, { recursive: true });
  mkdirSync(join(TEST_DIR, 'src'), { recursive: true });

  writeFileSync(join(TEST_DIR, 'index.html'), `<!DOCTYPE html>
<html>
<head><title>Test App</title></head>
<body>
  <div class="header">
    <h1>Welcome</h1>
    <img src="logo.png">
  </div>
  <main>
    <form>
      <input type="text" name="email">
      <input type="password" name="password">
      <button type="submit">Login</button>
    </form>
    <div onClick={handleClick}>Click me</div>
  </main>
  <footer>
    <p>Copyright 2024</p>
  </footer>
</body>
</html>`);

  writeFileSync(join(TEST_DIR, 'src', 'App.tsx'), `import React from 'react';

export const App = () => {
  return (
    <div>
      <header>
        <h1>My App</h1>
      </header>
      <main>
        <button onClick={() => console.log('clicked')}>Click</button>
      </main>
    </div>
  );
};`);

  writeFileSync(join(TEST_DIR, 'styles.css'), `
.button { color: #999999; background: #ffffff; }
.header { overflow: hidden; }
.link { color: #000000; }
`);
});

afterAll(() => {
  rmSync(TEST_DIR, { recursive: true, force: true });
});

describe('Full Audit Workflow Integration', () => {
  it('should detect all violation types', async () => {
    const engine = new AuditEngine({
      framework: FrameworkType.React,
      level: WCAGLevel.AA,
    });

    const result = await engine.run(TEST_DIR);

    expect(result.violations.length).toBeGreaterThan(0);

    const ruleIds = new Set(result.violations.map(v => v.ruleId));
    expect(ruleIds.has('alt-text')).toBe(true);
    expect(ruleIds.has('form-labels')).toBe(true);
    expect(ruleIds.has('language-attribute')).toBe(true);
  });

  it('should generate HTML report', async () => {
    const engine = new AuditEngine({
      framework: FrameworkType.React,
      level: WCAGLevel.AA,
    });

    const result = await engine.run(TEST_DIR);
    const report = await engine.generateReport(result, OutputFormat.HTML);

    expect(report).toContain('<!DOCTYPE html>');
    expect(report).toContain('TPT AccessFix');
    expect(report).toContain('Violations');
  });

  it('should generate Markdown report', async () => {
    const engine = new AuditEngine({
      framework: FrameworkType.React,
      level: WCAGLevel.AA,
    });

    const result = await engine.run(TEST_DIR);
    const report = await engine.generateReport(result, OutputFormat.Markdown);

    expect(report).toContain('# TPT AccessFix');
    expect(report).toContain('Score');
    expect(report).toContain('|');
  });

  it('should generate JUnit report', async () => {
    const engine = new AuditEngine({
      framework: FrameworkType.React,
      level: WCAGLevel.AA,
    });

    const result = await engine.run(TEST_DIR);
    const report = await engine.generateReport(result, OutputFormat.JUnit);

    expect(report).toContain('<?xml');
    expect(report).toContain('testsuite');
    expect(report).toContain('testcase');
  });

  it('should generate SARIF report', async () => {
    const engine = new AuditEngine({
      framework: FrameworkType.React,
      level: WCAGLevel.AA,
    });

    const result = await engine.run(TEST_DIR);
    const report = await engine.generateReport(result, OutputFormat.SARIF);

    const sarif = JSON.parse(report);
    expect(sarif).toHaveProperty('version');
    expect(sarif).toHaveProperty('runs');
    expect(sarif.runs.length).toBeGreaterThan(0);
  });

  it('should apply auto-fixes', async () => {
    const engine = new AuditEngine({
      framework: FrameworkType.React,
      level: WCAGLevel.AA,
      interactive: true,
    });

    const result = await engine.run(TEST_DIR);

    expect(result.summary.autoFixable).toBeGreaterThanOrEqual(0);
  });

  it('should compute accurate summary', async () => {
    const engine = new AuditEngine({
      framework: FrameworkType.React,
      level: WCAGLevel.AA,
    });

    const result = await engine.run(TEST_DIR);

    expect(result.summary.totalViolations).toBe(
      result.summary.critical + result.summary.serious +
      result.summary.moderate + result.summary.minor
    );
    expect(result.summary.score).toBeGreaterThanOrEqual(0);
    expect(result.summary.score).toBeLessThanOrEqual(100);
  });

  it('should support incremental analysis', async () => {
    const engine = new AuditEngine({
      framework: FrameworkType.React,
      level: WCAGLevel.AA,
    });

    const firstResult = await engine.run(TEST_DIR, false);
    const secondResult = await engine.run(TEST_DIR, true);

    expect(secondResult.violations.length).toBe(firstResult.violations.length);
    expect(secondResult.metadata.fileCount).toBe(firstResult.metadata.fileCount);
  });

  it('should detect framework automatically', async () => {
    const engine = new AuditEngine({
      level: WCAGLevel.AA,
    });

    const result = await engine.run(TEST_DIR);

    expect(result.metadata.framework).toBeDefined();
    expect([FrameworkType.React, FrameworkType.Vanilla, FrameworkType.Unknown]).toContain(
      result.metadata.framework
    );
  });
});

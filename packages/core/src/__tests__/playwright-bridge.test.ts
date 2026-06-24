import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { PlaywrightBridge } from '../playwright/playwright-bridge.js';
import { mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';

const TEST_DIR = join(process.cwd(), '__test-playwright-dir__');

beforeAll(() => {
  mkdirSync(TEST_DIR, { recursive: true });

  writeFileSync(join(TEST_DIR, 'index.html'), `<!DOCTYPE html>
<html lang="en">
<head>
  <title>Test Page for Playwright</title>
  <style>
    .button { outline: none; }
    .form-group { margin: 10px; }
  </style>
</head>
<body>
  <main id="main-content">
    <h1>Test Page</h1>
    
    <div class="form-group">
      <label for="email">Email:</label>
      <input type="email" id="email" name="email">
    </div>
    
    <div class="form-group">
      <label for="password">Password:</label>
      <input type="password" id="password" name="password">
    </div>
    
    <button class="button" onclick="handleSubmit()">Submit</button>
    
    <div onclick="handleClick()" style="width: 20px; height: 20px;">
      Small clickable area
    </div>
    
    <img src="decorative.png">
    
    <div role="dialog" aria-modal="true">
      <h2>Modal Title</h2>
      <p>Modal content</p>
    </div>
  </main>
</body>
</html>`);
});

afterAll(() => {
  rmSync(TEST_DIR, { recursive: true, force: true });
});

describe('PlaywrightBridge Integration', () => {
  it('should analyze HTML files', async () => {
    const bridge = new PlaywrightBridge();
    const htmlFiles = [join(TEST_DIR, 'index.html')];

    const violations = await bridge.analyze(htmlFiles);

    expect(violations).toBeInstanceOf(Array);
    expect(violations.length).toBeGreaterThan(0);
  });

  it('should detect keyboard traps', async () => {
    const bridge = new PlaywrightBridge();
    const htmlFiles = [join(TEST_DIR, 'index.html')];

    const violations = await bridge.analyze(htmlFiles);

    const keyboardTrapViolations = violations.filter(v => v.ruleId === 'keyboard-trap-detection');
    expect(keyboardTrapViolations.length).toBeGreaterThan(0);
  });

  it('should detect focus order issues', async () => {
    const bridge = new PlaywrightBridge();
    const htmlFiles = [join(TEST_DIR, 'index.html')];

    const violations = await bridge.analyze(htmlFiles);

    const focusOrderViolations = violations.filter(v => v.ruleId === 'focus-order');
    expect(focusOrderViolations.length).toBeGreaterThan(0);
  });

  it('should provide WCAG criteria for violations', async () => {
    const bridge = new PlaywrightBridge();
    const htmlFiles = [join(TEST_DIR, 'index.html')];

    const violations = await bridge.analyze(htmlFiles);

    for (const violation of violations) {
      expect(violation.wcagCriteria).toBeDefined();
      expect(violation.wcagCriteria.length).toBeGreaterThan(0);
    }
  });

  it('should handle multiple HTML files', async () => {
    const bridge = new PlaywrightBridge();
    const htmlFiles = [
      join(TEST_DIR, 'index.html'),
      join(TEST_DIR, 'index.html'),
    ];

    const violations = await bridge.analyze(htmlFiles);

    expect(violations).toBeInstanceOf(Array);
  });

  it('should close browser connection', async () => {
    const bridge = new PlaywrightBridge();
    const htmlFiles = [join(TEST_DIR, 'index.html')];

    await bridge.analyze(htmlFiles);
    await bridge.close();

    expect(true).toBe(true);
  });
});

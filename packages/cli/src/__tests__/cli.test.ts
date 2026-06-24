import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { exec } from 'node:child_process';
import { promisify } from 'node:util';
import { mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';

const execAsync = promisify(exec);
const CLI_PATH = join(process.cwd(), 'dist', 'index.js');
const TEST_DIR = join(process.cwd(), '__test-cli-dir__');

beforeAll(() => {
  mkdirSync(TEST_DIR, { recursive: true });
  writeFileSync(join(TEST_DIR, 'index.html'), `<!DOCTYPE html>
<html>
<head><title>Test</title></head>
<body>
  <h1>Test</h1>
  <img src="test.png">
  <input type="text">
</body>
</html>`);
  writeFileSync(join(TEST_DIR, 'component.tsx'), `export const Button = () => <div onClick={() => {}}>Click</div>;`);
});

afterAll(() => {
  rmSync(TEST_DIR, { recursive: true, force: true });
});

describe('CLI Commands', () => {
  it('should show version', async () => {
    const { stdout } = await execAsync(`node ${CLI_PATH} --version`);
    expect(stdout.trim()).toBe('0.1.0');
  });

  it('should show help', async () => {
    const { stdout } = await execAsync(`node ${CLI_PATH} --help`);
    expect(stdout).toContain('TPT AccessFix');
    expect(stdout).toContain('audit');
    expect(stdout).toContain('fix');
    expect(stdout).toContain('init');
  });

  it('should initialize config', async () => {
    const { stdout } = await execAsync(`node ${CLI_PATH} init`, { cwd: TEST_DIR });
    expect(stdout).toContain('Configuration created');
  });

  it('should run audit', async () => {
    const { stdout } = await execAsync(`node ${CLI_PATH} audit .`, { cwd: TEST_DIR });
    expect(stdout).toContain('Score');
    expect(stdout).toContain('Violations');
  });

  it('should run audit with json output', async () => {
    const { stdout } = await execAsync(`node ${CLI_PATH} audit . --output json`, { cwd: TEST_DIR });
    const result = JSON.parse(stdout);
    expect(result).toHaveProperty('violations');
    expect(result).toHaveProperty('summary');
  });

  it('should run fix in dry-run mode', async () => {
    const { stdout } = await execAsync(`node ${CLI_PATH} fix . --dry-run`, { cwd: TEST_DIR });
    expect(stdout).toContain('Dry Run');
  });

  it('should generate report', async () => {
    const { stdout } = await execAsync(`node ${CLI_PATH} report . --output markdown`, { cwd: TEST_DIR });
    expect(stdout).toContain('Report generated');
  });
});

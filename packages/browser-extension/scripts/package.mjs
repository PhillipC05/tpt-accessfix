import { execSync } from 'node:child_process';
import { existsSync, rmSync } from 'node:fs';
import { join } from 'node:path';

const platform = process.argv[2] || 'chrome';
const srcDir = platform === 'firefox' ? 'firefox-dist' : 'chrome-dist';
const outFile = platform === 'firefox' ? 'tpt-accessfix-firefox.xpi' : 'tpt-accessfix-chrome.zip';

if (!existsSync(srcDir)) {
  console.error(`Error: ${srcDir} not found. Run "pnpm build:${platform}" first.`);
  process.exit(1);
}

if (existsSync(outFile)) {
  rmSync(outFile);
}

// Use PowerShell Compress-Archive on Windows, zip on Unix
const isWindows = process.platform === 'win32';
if (isWindows) {
  execSync(
    `powershell -Command "Compress-Archive -Path '${join(srcDir, '*')}' -DestinationPath '${outFile}'"`,
    { stdio: 'inherit' }
  );
} else {
  execSync(`cd ${srcDir} && zip -r ../${outFile} .`, { stdio: 'inherit' });
}

console.log(`Packaged ${platform} extension: ${outFile}`);

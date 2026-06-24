import { execSync } from 'node:child_process';
import { existsSync, mkdirSync, cpSync, rmSync } from 'node:fs';
import { join } from 'node:path';

const version = '0.1.0';
const pluginName = 'tpt-accessfix-intellij';
const outFile = `${pluginName}-${version}.zip`;
const stagingDir = join('staging', pluginName);

if (!existsSync('dist')) {
  console.error('Error: dist/ not found. Run "pnpm build" first.');
  process.exit(1);
}

// Clean and create staging layout: <plugin-name>/lib/*.js + META-INF/plugin.xml
if (existsSync('staging')) rmSync('staging', { recursive: true });
mkdirSync(join(stagingDir, 'lib'), { recursive: true });
mkdirSync(join(stagingDir, 'META-INF'), { recursive: true });

cpSync('dist', join(stagingDir, 'lib'), { recursive: true });
cpSync('src/plugin.xml', join(stagingDir, 'META-INF', 'plugin.xml'));

if (existsSync(outFile)) rmSync(outFile);

const isWindows = process.platform === 'win32';
if (isWindows) {
  execSync(
    `powershell -Command "Compress-Archive -Path '${join('staging', '*')}' -DestinationPath '${outFile}'"`,
    { stdio: 'inherit' }
  );
} else {
  execSync(`cd staging && zip -r ../${outFile} .`, { stdio: 'inherit' });
}

rmSync('staging', { recursive: true });
console.log(`Packaged IntelliJ plugin: ${outFile}`);

import { cpSync, mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const platform = process.argv[2] || 'chrome';

const outDir = platform === 'firefox' ? 'firefox-dist' : 'chrome-dist';
mkdirSync(join(outDir, 'icons'), { recursive: true });

// Copy compiled JS files
if (existsSync('dist')) {
  cpSync('dist', join(outDir, 'dist'), { recursive: true });
}

// Copy popup HTML
if (existsSync('src/popup.html')) {
  cpSync('src/popup.html', join(outDir, 'popup.html'));
}

// Copy options HTML
if (existsSync('src/options.html')) {
  cpSync('src/options.html', join(outDir, 'options.html'));
}

// Read and update manifest
const manifestPath = platform === 'firefox' ? 'src/manifest-firefox.json' : 'src/manifest-chrome.json';
let manifest;
if (existsSync(manifestPath)) {
  manifest = JSON.parse(readFileSync(manifestPath, 'utf-8'));
} else {
  manifest = platform === 'firefox' ? {
    manifest_version: 2,
    name: 'TPT AccessFix',
    version: '0.1.0',
    description: 'Accessibility audit and remediation',
    background: { scripts: ['background.js'] },
    permissions: ['activeTab', 'scripting', 'storage'],
    icons: { '16': 'icons/icon16.png', '48': 'icons/icon48.png', '128': 'icons/icon128.png' },
  } : {
    manifest_version: 3,
    name: 'TPT AccessFix',
    version: '0.1.0',
    description: 'Accessibility audit and remediation',
    background: { service_worker: 'background.js' },
    permissions: ['activeTab', 'scripting', 'storage'],
    action: { default_popup: 'popup.html' },
    content_scripts: [{ matches: ['<all_urls>'], js: ['content.js'] }],
    icons: { '16': 'icons/icon16.png', '48': 'icons/icon48.png', '128': 'icons/icon128.png' },
  };
}

writeFileSync(join(outDir, 'manifest.json'), JSON.stringify(manifest, null, 2));
console.log(`Built ${platform} extension in ${outDir}/`);

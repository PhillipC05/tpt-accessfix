# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**TPT AccessFix** is a WCAG accessibility automation platform that both detects violations and applies automated fixes via codemods. The key differentiator is the confidence-tiered remediation system: high-confidence fixes (images, forms, language attrs) can be auto-applied; medium/low confidence requires review. See `spec.txt` for the full design document.

## Commands

All commands run from the repo root via `pnpm` + Turbo.

```bash
pnpm dev          # Watch mode for all packages (parallel)
pnpm build        # Build all packages (respects dep order via Turbo)
pnpm test         # Run all tests (requires build first)
pnpm lint         # ESLint all packages
pnpm format       # Prettier format
pnpm clean        # Remove all dist/ directories
```

Individual package (run from the package directory or with `--filter`):
```bash
pnpm --filter @tpt-accessfix/core build
pnpm --filter @tpt-accessfix/core test
pnpm --filter tpt-accessfix-vscode build   # produces .vsix
```

Single test file:
```bash
cd packages/core && pnpm exec vitest run src/rules/alt-text.test.ts
```

The Rust engine uses Cargo (`engines/rust-engine/`); the ML engine uses Python (`engines/ml-engine/`). These are independent from the pnpm workspace.

## Architecture

### Monorepo Layout

```
packages/
  shared/            # Zero-dep: types, enums, confidence logic, report generation
  core/              # Audit + remediation engine (Babel/Recast AST, Playwright)
  cli/               # `tpt-accessfix` binary (Commander)
  vscode-extension/  # VS Code extension (.vsix)
  browser-extension/ # Chrome + Firefox WebExtensions
  component-library/ # Accessible React components
  storybook-addon/   # Storybook a11y panel
  figma-plugin/      # Figma design plugin
  sketch-plugin/     # Sketch plugin
  intellij-plugin/   # IntelliJ plugin
  vim-plugin/        # Vim/Neovim plugin

engines/
  ml-engine/         # Python: image analysis, remediation classification (PyTorch/sklearn)
  rust-engine/       # Rust: parallel rule execution (Rayon), performance-critical paths
```

Internal packages reference each other as `workspace:*`.

### Data Flow

```
FileScanner (Globby + Chokidar)
  → RuleEngine [19 rules] → AccessibilityViolation[]
    → ConfidenceScorer
      → CodemodEngine [13 codemods, Babel/Recast AST] → Remediation[]
        → ReportGenerator → AuditResult (json/html/junit/sarif/markdown)
```

`AuditEngine` in `packages/core` orchestrates this entire pipeline. It maintains a file cache (content hash + mtime) for incremental analysis.

### Key Packages

**`@tpt-accessfix/shared`** — The single source of truth for types. All other packages import from here. Defines:
- `AccessibilityViolation`, `Remediation`, `AuditResult`
- `WCAGLevel` (A/AA/AAA), `Severity` (Critical/Serious/Moderate/Minor), `ConfidenceLevel` (High/Medium/Low)
- `FrameworkType` (React/Vue/Angular/Svelte/Vanilla)
- `OutputFormat` (JSON/HTML/JUnit/SARIF/Markdown)

**`@tpt-accessfix/core`** — The audit engine. Key exports:
- `AuditEngine` — top-level orchestrator
- `RuleEngine` — registry pattern; supports custom rule registration
- `CodemodEngine` — Babel parser + Recast for safe AST transforms
- `PlaywrightBridge` — runtime DOM capture for issues invisible to static analysis (focus traps, keyboard nav)
- `ParallelProcessor` — parallel file/rule execution

**`tpt-accessfix` (CLI)** — Subcommands:
- `init [dir]` — generates `.tpt-accessfix.json` config
- `audit [dir]` — runs scan, outputs report; `--save-snapshot` appends a score snapshot to `.tpt-accessfix-snapshots.json` for trend tracking
- `fix [dir]` — applies codemods (`--dry-run` available)
- `watch [dir]` — real-time re-audit on file save
- `report [dir]` — generates a formatted compliance report
- `compliance [dir]` — full WCAG compliance report for legal documentation (`--project`, `--auditor`, `--level`)
- `trend [dir]` — analyses score snapshots over time; defaults to `.tpt-accessfix-snapshots.json`
- `benchmark [dir]` — compares score against 10 industry presets (`--industry`, `--list-industries`)

**`tpt-accessfix-vscode`** — VS Code extension with an "Accessibility Violations" tree view, quick-fix code actions, and a webview report panel. Keybinding: `Ctrl+Alt+A`. E2E tests use `@vscode/test-electron` (`src/__tests__/extension.test.ts`).

**`@tpt-accessfix/browser-extension`** — Chrome (Manifest V3) and Firefox (Manifest V2) extensions. Build: `pnpm build:chrome` / `pnpm build:firefox`. Package for stores: `pnpm package:chrome` → `tpt-accessfix-chrome.zip`, `pnpm package:firefox` → `tpt-accessfix-firefox.xpi`.

**`@tpt-accessfix/intellij-plugin`** — IntelliJ IDEA plugin (TypeScript, delegates to core). Package: `pnpm package` → `tpt-accessfix-intellij-0.1.0.zip` with proper `META-INF/plugin.xml` layout. Plugin descriptor: `src/plugin.xml`.

**`@tpt-accessfix/figma-plugin`** — Figma plugin. Icon at `assets/icon.png` (128×128 PNG). Manifest: `manifest.json`.

### Rules and Codemods

19 built-in rules mapped to WCAG criteria. Confidence determines automation level:
- **High** → auto-apply: `alt-text` (1.1.1), `form-label` (1.3.1/3.3.2), `language-attribute` (3.1.1), `semantic-html`, `heading-hierarchy`, `focus-indicator`, `skip-navigation`
- **Medium** → requires review: `aria-roles`, `keyboard-support`, `color-contrast`, `target-size`, etc.
- **Low** → educational only

13 codemods perform actual fixes; each has a `risk` level: `safe`, `caution`, or `danger`.

### TypeScript Config

All packages extend `tsconfig.base.json`:
- Target: ES2022, ESNext modules, `moduleResolution: "bundler"`
- Strict mode, `noUnusedLocals`, `noUnusedParameters`
- `isolatedModules: true` for parallel compilation
- React JSX enabled globally (even non-React packages inherit this)

### Code Style

Prettier: single quotes, 100-char line width, trailing commas, LF endings.

ESLint: TypeScript strict + type-checking rules. `console.log` is disallowed — use `console.warn`/`console.error` only. Unused vars are an error unless prefixed with `_`.

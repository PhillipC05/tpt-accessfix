# TODO - TPT AccessFix

## 1. Monorepo Setup & Configuration
- [x] Initialize pnpm workspace (`pnpm-workspace.yaml`)
- [x] Set up Turborepo pipeline (`turbo.json`)
- [x] Set up base TypeScript config (`tsconfig.base.json`)
- [x] Add ESLint configuration (`.eslintrc` or `eslint.config.js`)
- [x] Add `.prettierrc` configuration
- [x] Add `.gitignore` rules for `dist/`, `node_modules/`, `.turbo/`
- [x] Run `pnpm install` and verify clean install
- [x] Run `pnpm build` and verify all packages build
- [x] Set up Changesets for versioning
- [ ] Publish npm packages (`@tpt-accessfix/*`)
- [ ] Publish VS Code extension to marketplace
- [ ] Publish Chrome extension to Chrome Web Store
- [ ] Publish Firefox extension to Firefox Add-ons

---

## 2. `packages/shared` — Shared Types, Enums & Utilities
- [x] Define core types (`types.ts`): `AuditResult`, `Violation`, `Remediation`, `AuditOptions`, `Framework`
- [x] Define enums (`enums.ts`): `Severity`, `WCAGLevel`, `Confidence`, `RuleCategory`
- [x] Define confidence system (`confidence.ts`): High/Medium/Low tiers
- [x] Define remediation types (`remediation.ts`): `Codemod`, `FixSuggestion`, `FixResult`
- [x] Define framework types (`frameworks.ts`): `Framework`, `FrameworkDetector`
- [x] Define report types (`reports.ts`): `ReportFormat`, `AuditReport`
- [x] Define AST types (`ast.ts`): `ASTNode`, `ParsedFile`
- [x] Define rule registry types (`rules/index.ts`)
- [x] Add unit tests for type guards and utilities
- [x] Add unit tests for framework detection

---

## 3. `packages/core` — Audit Engine, Rule Engine & Codemods

### 3.1 Audit Engine
- [x] Implement `AuditEngine` class — orchestrates scan → analyze → remediate
- [x] Implement `FileScanner` — discovers files by glob, reads, categorizes
- [x] Implement `PlaywrightBridge` — browser-based accessibility tree capture
- [x] Add incremental analysis (only re-check changed files)
- [x] Add watch mode with `chokidar` file watching
- [x] Add parallel processing of component trees
- [x] Add rule configuration/overrides per-project

### 3.2 WCAG Rules (16 implemented)
- [x] `alt-text-rule` — WCAG 1.1.1: Images must have alt text
- [x] `aria-role-rule` — WCAG 4.1.2: Interactive elements need ARIA roles
- [x] `keyboard-support-rule` — WCAG 2.1.1: Click handlers need keyboard support
- [x] `color-contrast-rule` — WCAG 1.4.3: Text needs sufficient contrast
- [x] `focus-indicator-rule` — WCAG 2.4.7: Interactive elements need visible focus
- [x] `form-label-rule` — WCAG 1.3.1, 3.3.2: Form inputs need labels
- [x] `semantic-html-rule` — WCAG 1.3.1: Use semantic HTML5 elements
- [x] `heading-hierarchy-rule` — WCAG 1.3.1: Headings must form proper hierarchy
- [x] `language-attribute-rule` — WCAG 3.1.1: HTML needs lang attribute
- [x] `skip-navigation-rule` — WCAG 2.4.1: Pages need skip navigation link
- [x] `target-size-rule` — WCAG 2.5.8: Interactive targets must be large enough
- [x] `focus-appearance-rule` — WCAG 2.4.13: Focus indicators must be visible
- [x] `dragging-movements-rule` — WCAG 2.5.7: Dragging operations must have alternatives
- [x] `contrast-enhanced-rule` — WCAG 1.4.6: Enhanced color contrast (AAA)
- [x] `non-text-contrast-rule` — WCAG 1.4.11: Non-text element contrast
- [x] `text-spacing-rule` — WCAG 1.4.12: Text spacing adjustments (AAA)
- [x] Add framework-specific rule interpretations (React, Vue, Angular, Svelte)

### 3.3 Codemods (10 implemented)
- [x] `alt-text-codemod` — Auto-generate alt from nearby text
- [x] `form-label-codemod` — Link inputs to labels
- [x] `semantic-html-codemod` — Convert div soup to semantic HTML
- [x] `keyboard-handler-codemod` — Add keyboard event handlers
- [x] `language-attribute-codemod` — Add lang attribute
- [x] `focus-trap-codemod` — Modal/dropdown focus management
- [x] `skip-link-codemod` — Insert skip navigation link
- [x] `aria-live-codemod` — Add live regions for dynamic content
- [x] `heading-codemod` — Fix heading hierarchy
- [x] `contrast-codemod` — Suggest accessible color palette
- [x] Validate codemods against test suite (no regressions)
- [x] Implement codemod confidence scoring

### 3.4 Rule Engine
- [x] Implement `RuleEngine` — loads, runs, and reports rules
- [x] Implement built-in rule registry (`builtin-rules.ts`)
- [x] Implement `CodemodEngine` — applies codemods to ASTs
- [x] Implement built-in codemod registry (`builtin-codemods.ts`)
- [x] Add custom rule loading from project config
- [x] Add custom codemod loading from project config

### 3.5 Core Tests
- [x] Unit tests for each rule (mock AST inputs)
- [x] Unit tests for each codemod (snapshot tests)
- [x] Integration tests for audit pipeline
- [x] Integration tests for Playwright bridge

---

## 4. `packages/cli` — CLI Tool (`tpt-accessfix`)
- [x] Implement CLI entry point with Commander.js
- [x] Implement `tpt-accessfix init` — detect framework, generate config
- [x] Implement `tpt-accessfix audit [dir]` — run accessibility audit
- [x] Add `--output` flag: json, html, junit, sarif, markdown
- [x] Add `--framework` flag: react, vue, angular, svelte, vanilla, auto
- [x] Add `--level` flag: A, AA, AAA
- [x] Add `--interactive` flag — interactive mode with auto-fix prompts
- [x] Implement `tpt-accessfix fix [dir]` — apply auto-fixes
- [x] Add `--dry-run` flag — preview without changes
- [x] Add `tpt-accessfix watch` — real-time feedback mode
- [x] Add `tpt-accessfix report` — generate compliance reports
- [x] Add colorized terminal output with `picocolors`
- [x] Add progress indicator for large scans
- [x] Add configuration file support (`.tpt-accessfix.json`)
- [x] Unit tests for CLI commands
- [x] Integration tests for full audit workflow

---

## 5. `packages/vscode-extension` — VS Code Extension
- [x] Set up VS Code extension manifest (`package.json` contributes)
- [x] Register commands: `runAudit`, `applyFix`, `openReport`
- [x] Add keybinding: `Ctrl+Alt+A` / `Cmd+Alt+A`
- [x] Add configuration: `enabled`, `level`, `framework`, `autoFixOnSave`
- [x] Implement `extension.ts` — activate, register commands
- [x] Implement inline diagnostics (squiggly lines for violations)
- [x] Implement quick-fix actions (code actions)
- [x] Implement status bar indicator
- [x] Implement tree view for violation explorer
- [x] Add watch mode (re-audit on file save)
- [x] Add webview panel for report visualization
- [x] Test on VS Code stable + Insiders
- [x] Package as `.vsix` for marketplace

---

## 6. `packages/browser-extension` — Chrome & Firefox Extension
- [x] Set up background script (`background.ts`)
- [x] Configure build scripts for Chrome and Firefox
- [x] Implement content script for page scanning
- [x] Implement popup UI (scan button, results list)
- [x] Implement options page (configuration)
- [x] Add native messaging for IDE integration
- [x] Add WebExtensions API cross-browser compatibility
- [x] Create `manifest.json` for Chrome (Manifest V3)
- [x] Create `manifest.json` for Firefox
- [x] Add icon assets (16x16, 48x48, 128x128)
- [ ] Test on Chrome, Edge, Firefox
- [ ] Package for Chrome Web Store
- [ ] Package for Firefox Add-ons

---

## 7. `packages/component-library` — Accessible React Components
- [x] Implement `Modal.tsx` — accessible modal with focus trap
- [x] Implement `Dropdown.tsx` — accessible dropdown with keyboard nav
- [x] Implement `DataTable.tsx` — accessible data table
- [x] Implement `SkipLink.tsx` — skip navigation component
- [x] Implement `FocusTrap.tsx` — focus trap utility
- [x] Implement `useFocusTrap` hook
- [x] Implement `useKeyboardNavigation` hook
- [x] Implement `useAnnounce` hook — screen reader announcements
- [x] Define component types (`types.ts`)
- [x] Add `Accordion.tsx` — accessible accordion
- [x] Add `Tabs.tsx` — accessible tabs
- [x] Add `Tooltip.tsx` — accessible tooltip
- [x] Add `Toast.tsx` — accessible toast notifications
- [x] Add `Menu.tsx` — accessible menu component
- [x] Add `ComboBox.tsx` — accessible combo box
- [x] Add CSS styles (`styles.css`)
- [ ] Add Storybook stories for each component
- [ ] Unit tests for each component (React Testing Library)
- [ ] Unit tests for each hook
- [x] Export all components from `index.ts`

---

## 8. `packages/storybook-addon` — Storybook A11y Addon
- [x] Set up addon entry point (`index.ts`)
- [x] Implement addon panel showing violations
- [x] Implement decorator for automatic a11y checks
- [x] Add parameter configuration (`parameters.a11y`)
- [x] Add fix suggestion UI in panel
- [x] Add Storybook 7.x compatibility
- [x] Add Storybook 8.x compatibility
- [ ] Write addon documentation

---

## 9. `packages/figma-plugin` — Figma Design Plugin
- [x] Set up plugin entry point (`code.ts`)
- [x] Implement UI panel for a11y results
- [x] Check text contrast ratios on canvas
- [x] Check color contrast in styles
- [x] Check text size/readability
- [x] Generate a11y report from Figma file
- [x] Add `manifest.json` for Figma
- [ ] Create Figma plugin icon
- [ ] Test in Figma desktop + web

---

## 10. `packages/sketch-plugin` — Sketch Plugin
- [x] Set up plugin entry point (`index.ts`)
- [x] Implement Sketch plugin API integration
- [x] Check layer contrast ratios
- [x] Check text accessibility
- [x] Generate a11y report
- [ ] Test in Sketch

---

## 11. `packages/intellij-plugin` — IntelliJ IDEA Plugin
- [x] Set up plugin entry point (`index.ts`)
- [x] Implement IntelliJ plugin structure (plugin.xml)
- [x] Add inspection provider for a11y violations
- [x] Add quick-fix intentions
- [x] Add tool window for report
- [ ] Package as `.jar` / `.zip`

---

## 12. `packages/vim-plugin` — Vim/Neovim Plugin
- [x] Set up plugin entry point (`index.ts`)
- [x] Implement Neovim Lua plugin structure
- [x] Add LSP integration for diagnostics
- [x] Add commands for audit/fix
- [x] Add floating window for results
- [ ] Write plugin documentation

---

## 13. `engines/ml-engine` — Python ML Component
- [x] Set up `requirements.txt` (numpy, scikit-learn, pillow, torch, transformers)
- [x] Implement `remediation_classifier.py`
- [x] Train remediation pattern classifier
- [x] Implement computer vision model for UI context analysis
- [x] Add ARIA label suggestion model
- [x] Add accessible palette suggestion model
- [x] Add model serialization/deserialization
- [x] Add Python ↔ TypeScript bridge (native messaging or HTTP)
- [ ] Write model evaluation tests
- [x] Add model versioning

---

## 14. `engines/rust-engine` — Rust Performance Engine
- [x] Set up `Cargo.toml` with dependencies
- [x] Implement `lib.rs` — library exports
- [x] Implement `main.rs` — CLI binary
- [x] Implement fast parallel AST parsing (using `rayon`)
- [x] Implement parallel rule execution
- [x] Add HTML tokenizer
- [x] Add accessibility tree computation
- [x] Add streaming AST processing (bounded memory)
- [x] Add configurable depth limits for recursive analysis
- [ ] Build NAPI bindings for Node.js integration
- [x] Add benchmarks (criterion)
- [x] Add integration tests

---

## 15. Documentation (`docs/`)
- [x] Write Getting Started guide
- [x] Write CLI reference documentation
- [x] Write Configuration reference
- [x] Write Rule catalog (each WCAG rule documented)
- [x] Write Codemod catalog (each fix documented)
- [x] Write VS Code extension guide
- [x] Write Browser extension guide
- [x] Write Component library guide
- [x] Write Storybook addon guide
- [x] Write Figma/Sketch plugin guides
- [x] Write Contributing guide
- [x] Write Architecture overview
- [ ] Add inline JSDoc/TSDoc comments to all public APIs
- [ ] Generate API docs with TypeDoc

---

## 16. Examples (`examples/`)
- [x] Create React example app with a11y issues
- [x] Create Vue example app
- [x] Create Angular example app
- [x] Create Svelte example app
- [x] Create vanilla HTML example
- [x] Add before/after demo showing fixes applied

---

## 17. Testing
- [x] Unit tests for `@tpt-accessfix/shared`
- [x] Unit tests for `@tpt-accessfix/core` rules
- [x] Unit tests for `@tpt-accessfix/core` codemods
- [x] Unit tests for `@tpt-accessfix/core` engines
- [x] Unit tests for `tpt-accessfix` CLI
- [x] Unit tests for `@tpt-accessfix/component-library`
- [x] Integration tests for full audit pipeline
- [x] Integration tests for Playwright bridge
- [x] E2E tests for CLI workflow
- [ ] E2E tests for VS Code extension
- [ ] E2E tests for browser extension
- [x] Set up test coverage reporting
- [x] Add test fixtures (HTML files with known violations)

---

## 18. Performance & Optimization
- [x] Implement incremental analysis (only re-check changed files)
- [x] Implement intelligent caching of accessibility tree computations
- [x] Add parallel processing of component trees (Rust engine)
- [x] Optimize memory usage with streaming AST processing
- [x] Add benchmark suite for scan performance
- [ ] Profile and optimize codemod application

---

## 19. Compliance & Reporting
- [x] Generate WCAG 2.2 AA compliance reports
- [x] Add JUnit XML output format
- [x] Add SARIF output format
- [ ] Add trend analysis (accessibility improvements over time)
- [ ] Add industry benchmarking
- [ ] Add compliance report for legal documentation
- [x] Add educational explanations for each violation (links to WCAG, assistive tech scenarios)

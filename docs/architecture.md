# Architecture Overview

TPT AccessFix is a multi-package monorepo implementing an accessibility automation platform.

## Project Structure

```
tpt-accessfix/
├── packages/
│   ├── shared/              # Shared types, enums, utilities
│   ├── core/                # Audit engine, rules, codemods
│   ├── cli/                 # CLI tool
│   ├── vscode-extension/    # VS Code extension
│   ├── browser-extension/   # Chrome & Firefox extension
│   ├── component-library/   # Accessible React components
│   ├── storybook-addon/     # Storybook a11y addon
│   ├── figma-plugin/        # Figma design plugin
│   ├── sketch-plugin/       # Sketch design plugin
│   ├── intellij-plugin/     # IntelliJ IDEA plugin
│   └── vim-plugin/          # Vim/Neovim plugin
├── engines/
│   ├── ml-engine/           # Python ML component
│   └── rust-engine/         # Rust performance engine
├── docs/                    # Documentation
└── examples/                # Usage examples
```

## Core Architecture

### Audit Pipeline

```
Source Files → File Scanner → Rule Engine → Violations → Codemod Engine → Fixes
                    ↓
              Playwright Bridge (runtime analysis)
```

1. **File Scanner** - Discovers files by glob patterns, respects ignore paths
2. **Rule Engine** - Loads and executes WCAG rules against file content
3. **Playwright Bridge** - Optional runtime analysis using headless browser
4. **Codemod Engine** - Applies automated fixes based on violations
5. **Report Generator** - Produces reports in multiple formats

### Confidence System

The three-tier confidence system determines how fixes are applied:

- **High** - Auto-applied (e.g., missing alt text with nearby text)
- **Medium** - Requires review (e.g., ARIA role suggestions)
- **Low** - Educational guidance (e.g., complex keyboard patterns)

### Rule Architecture

Rules implement the `Rule` interface:

```typescript
interface Rule {
  id: string;
  name: string;
  description: string;
  wcagCriteria: string[];
  level: WCAGLevel;
  category: ViolationCategory;
  evaluate(context: RuleContext): RuleResult | Promise<RuleResult>;
}
```

### Codemod Architecture

Codemods implement the `Codemod` interface:

```typescript
interface Codemod {
  id: string;
  name: string;
  description: string;
  ruleIds: string[];
  confidence: ConfidenceLevel;
  risk: 'safe' | 'caution' | 'danger';
  apply(file: string, content: string, violation: AccessibilityViolation): CodemodResult;
}
```

## Technology Stack

### TypeScript (Primary)
- Core engine, CLI, all plugins
- Babel/SWC for AST manipulation
- Playwright for browser automation

### Python (ML Engine)
- Computer vision for UI analysis
- NLP for alt text generation
- Color contrast calculations

### Rust (Performance Engine)
- Parallel file processing with rayon
- HTML tokenization
- Fast regex-based rule evaluation

## Data Flow

1. User runs `tpt-accessfix audit .`
2. CLI initializes `AuditEngine` with configuration
3. `FileScanner` discovers all HTML/JSX/TSX files
4. `RuleEngine` evaluates each file against 16 WCAG rules
5. `PlaywrightBridge` performs runtime analysis on HTML files
6. `ConfidenceScorer` assigns confidence levels to violations
7. `RemediationGenerator` creates fix suggestions
8. `ReportGenerator` produces output in requested format
9. Results displayed in terminal/file

## Plugin Architecture

Each plugin follows a similar pattern:

1. **Entry Point** - Main plugin logic
2. **Commands** - User-triggered actions
3. **UI** - Results display (panel, tree view, webview)
4. **Integration** - Platform-specific APIs

## Performance Considerations

- **Incremental Analysis** - Only re-check changed files
- **Parallel Processing** - Rust engine processes files concurrently
- **Streaming** - Bounded memory for large files
- **Caching** - File content and results cached
- **Lazy Loading** - Rules loaded on demand
# TPT AccessFix

Open-source accessibility automation platform that goes beyond traditional a11y auditing by providing **automated remediation suggestions and one-click fixes** for common WCAG violations.

## Architecture

```
tpt-accessfix/
├── packages/
│   ├── shared/              # Shared types, enums, utilities
│   ├── core/                # Audit engine, rules engine, codemods
│   ├── cli/                 # CLI tool (tpt-accessfix)
│   ├── vscode-extension/    # VS Code extension
│   ├── browser-extension/   # Chrome & Firefox extension
│   ├── component-library/   # Accessible React components
│   ├── storybook-addon/     # Storybook a11y addon
│   ├── figma-plugin/        # Figma design plugin
│   ├── sketch-plugin/       # Sketch design plugin
│   ├── intellij-plugin/     # IntelliJ IDEA plugin
│   └── vim-plugin/          # Vim/Neovim plugin
├── engines/
│   ├── ml-engine/           # Python ML component (Python)
│   └── rust-engine/         # Performance engine (Rust)
├── examples/                # Usage examples
└── docs/                    # Documentation
```

## Quick Start

```bash
# Install dependencies
pnpm install

# Build all packages
pnpm build

# Run an accessibility audit
pnpm --filter tpt-accessfix build
./packages/cli/dist/index.js audit . --output html

# Or use the CLI directly
tpt-accessfix init
tpt-accessfix audit . --output html
tpt-accessfix fix . --dry-run
```

## CLI Commands

- `tpt-accessfix init` - Initialize configuration
- `tpt-accessfix audit [dir]` - Run accessibility audit
  - `--output <format>` - json, html, junit, sarif, markdown
  - `--framework <fw>` - react, vue, angular, svelte, vanilla, auto
  - `--level <level>` - A, AA, AAA
  - `--interactive` - Interactive mode with auto-fix prompts
- `tpt-accessfix fix [dir]` - Apply auto-fixes
  - `--dry-run` - Preview without making changes

## WCAG Rules Implemented

| Rule ID | WCAG | Description | Confidence |
|---------|------|-------------|------------|
| `alt-text` | 1.1.1 | Images must have alt text | High |
| `aria-roles` | 4.1.2 | Interactive elements need ARIA roles | Medium |
| `keyboard-support` | 2.1.1 | Click handlers need keyboard support | Medium |
| `color-contrast` | 1.4.3 | Text needs sufficient contrast | Medium |
| `focus-indicator` | 2.4.7 | Interactive elements need visible focus | High |
| `form-labels` | 1.3.1, 3.3.2 | Form inputs need labels | High |
| `semantic-html` | 1.3.1 | Use semantic HTML5 elements | High |
| `heading-hierarchy` | 1.3.1 | Headings must form proper hierarchy | High |
| `language-attribute` | 3.1.1 | HTML needs lang attribute | High |
| `skip-navigation` | 2.4.1 | Pages need skip navigation link | High |

## Confidence System

- **High**: Auto-applied (e.g., missing alt text, form labels)
- **Medium**: Requires review (e.g., ARIA role suggestions)
- **Low**: Educational guidance (e.g., keyboard patterns)

## Technology Stack

- **TypeScript** - Core engine, CLI, all plugins
- **Python** - ML-based remediation suggestions
- **Rust** - High-performance parallel rule execution
- **Playwright** - Runtime accessibility tree capture
- **Babel/SWC** - AST manipulation for codemods

## License

Apache License 2.0

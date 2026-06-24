# Getting Started with TPT AccessFix

TPT AccessFix is an open-source accessibility automation platform that provides automated remediation suggestions and one-click fixes for common WCAG violations.

## Installation

```bash
# Install globally
npm install -g tpt-accessfix

# Or use npx
npx tpt-accessfix audit .
```

## Quick Start

### 1. Initialize Configuration

```bash
tpt-accessfix init
```

This creates a `.tpt-accessfix.json` configuration file in your project root.

### 2. Run an Audit

```bash
# Audit current directory
tpt-accessfix audit .

# Audit specific directory
tpt-accessfix audit ./src

# Specify output format
tpt-accessfix audit . --output html
```

### 3. Apply Auto-Fixes

```bash
# Preview fixes (dry run)
tpt-accessfix fix . --dry-run

# Apply fixes
tpt-accessfix fix .
```

### 4. Watch Mode

```bash
# Real-time feedback
tpt-accessfix audit . --watch
```

## Configuration

Edit `.tpt-accessfix.json`:

```json
{
  "framework": "react",
  "level": "AA",
  "rules": {},
  "ignorePaths": ["node_modules", "dist"],
  "maxDepth": 10,
  "output": "json"
}
```

### Options

| Option | Description | Default |
|--------|-------------|---------|
| `framework` | Framework to use (react, vue, angular, svelte, vanilla, auto) | `auto` |
| `level` | WCAG level (A, AA, AAA) | `AA` |
| `rules` | Rule-specific configuration | `{}` |
| `ignorePaths` | Paths to ignore | `["node_modules", "dist"]` |
| `output` | Output format (json, html, junit, sarif, markdown) | `json` |

## Output Formats

### JSON
```bash
tpt-accessfix audit . --output json
```

### HTML Report
```bash
tpt-accessfix audit . --output html
# Generates accessibility-report.html
```

### Markdown
```bash
tpt-accessfix audit . --output markdown
```

### JUnit XML
```bash
tpt-accessfix audit . --output junit
```

### SARIF
```bash
tpt-accessfix audit . --output sarif
```

## CLI Commands

| Command | Description |
|---------|-------------|
| `tpt-accessfix init` | Initialize configuration |
| `tpt-accessfix audit [dir]` | Run accessibility audit |
| `tpt-accessfix fix [dir]` | Apply auto-fixes |
| `tpt-accessfix report [dir]` | Generate compliance report |
| `tpt-accessfix watch` | Real-time feedback mode |

## WCAG Rules

TPT AccessFix implements 16 WCAG rules:

### WCAG A Rules
- `alt-text` - Images must have alt text (1.1.1)
- `form-labels` - Form inputs need labels (1.3.1, 3.3.2)
- `language-attribute` - HTML needs lang attribute (3.1.1)
- `aria-roles` - Interactive elements need ARIA roles (4.1.2)
- `keyboard-support` - Click handlers need keyboard support (2.1.1)

### WCAG AA Rules
- `color-contrast` - Text needs sufficient contrast (1.4.3)
- `focus-indicator` - Interactive elements need visible focus (2.4.7)
- `heading-hierarchy` - Headings must form proper hierarchy (1.3.1)
- `semantic-html` - Use semantic HTML5 elements (1.3.1)
- `skip-navigation` - Pages need skip navigation link (2.4.1)
- `target-size` - Interactive targets must be large enough (2.5.8)
- `focus-appearance` - Focus indicators must be visible (2.4.13)
- `dragging-movements` - Dragging operations must have alternatives (2.5.7)

### WCAG AAA Rules
- `contrast-enhanced` - Enhanced color contrast (1.4.6)
- `non-text-contrast` - Non-text element contrast (1.4.11)
- `text-spacing` - Text spacing adjustments (1.4.12)

## IDE Integration

### VS Code
Install the TPT AccessFix extension from the marketplace.

### IntelliJ
Install the TPT AccessFix plugin from JetBrains Marketplace.

### Vim/Neovim
Use your preferred plugin manager to install the TPT AccessFix plugin.

## Browser Extension

Install the TPT AccessFix browser extension from:
- Chrome Web Store
- Firefox Add-ons

## Component Library

```jsx
import { Modal, Dropdown, Tabs } from '@tpt-accessfix/component-library';

function App() {
  return (
    <Modal isOpen={true} onClose={() => {}} title="Accessible Modal">
      <p>This modal is fully accessible.</p>
    </Modal>
  );
}
```

## Troubleshooting

### No violations found
- Ensure files have HTML/JSX/TSX extensions
- Check `ignorePaths` configuration
- Try running with `--level A` for basic checks

### Browser extension not working
- Ensure the extension has necessary permissions
- Try refreshing the page
- Check browser console for errors

### VS Code extension issues
- Reload the window (Ctrl+Shift+P → Reload Window)
- Check Output panel for errors
- Verify extension is enabled in settings
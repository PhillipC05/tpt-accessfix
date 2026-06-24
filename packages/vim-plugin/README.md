# TPT AccessFix Vim/Neovim Plugin

An accessibility audit plugin for Vim and Neovim that provides real-time feedback on WCAG violations in your code.

## Features

- **LSP Integration**: Uses Language Server Protocol for diagnostics
- **Floating Window Results**: View audit results in a floating window
- **Quick Fix Support**: Apply suggested fixes directly from the editor
- **Real-time Feedback**: Audit on save or on demand

## Requirements

- Neovim 0.8+ (for Lua support) or Vim 8.1+ with +python3
- `tpt-accessfix` CLI installed globally or locally
- LSP client configured (nvim-lspconfig recommended)

## Installation

### Using lazy.nvim

```lua
{
  "tpt-accessfix/tpt-accessfix",
  ft = { "html", "jsx", "tsx", "vue", "svelte", "angular" },
  config = function()
    require("tpt-accessfix").setup()
  end,
}
```

### Using packer.nvim

```lua
use {
  "tpt-accessfix/tpt-accessfix",
  ft = { "html", "jsx", "tsx", "vue", "svelte", "angular" },
  config = function()
    require("tpt-accessfix").setup()
  end,
}
```

### Using Vim-Plug

```vim
Plug 'tpt-accessfix/tpt-accessfix', { 'do': 'npm install' }
```

## Configuration

Create a `.tpt-accessfix.json` in your project root:

```json
{
  "level": "AA",
  "framework": "react",
  "rules": {
    "alt-text": { "enabled": true },
    "color-contrast": { "enabled": true, "severity": "warning" }
  }
}
```

### Plugin Options

```lua
require("tpt-accessfix").setup({
  -- Enable/disable the plugin
  enabled = true,
  -- WCAG level to check (A, AA, AAA)
  level = "AA",
  -- Auto-audit on file save
  auto_audit = true,
  -- Show diagnostics in virtual text
  virtual_text = true,
  -- Show diagnostics in signs column
  signs = true,
  -- Floating window configuration
  float = {
    border = "rounded",
    max_width = 80,
    max_height = 20,
  },
})
```

## Commands

| Command | Description |
|---------|-------------|
| `:TptAudit` | Run accessibility audit on current file |
| `:TptAuditAll` | Audit all files in project |
| `:TptFix` | Apply auto-fixes to current file |
| `:TptFixDryRun` | Preview fixes without applying |
| `:TptReport` | Generate compliance report |
| `:TptConfig` | Open configuration file |

## Keybindings

Default keybindings (customize via config):

| Key | Mode | Description |
|-----|------|-------------|
| `<leader>ta` | Normal | Audit current file |
| `<leader>tf` | Normal | Fix current file |
| `<leader>tr` | Normal | Show audit report |
| `<leader>td` | Normal | Show violations in float |

## LSP Configuration

### nvim-lspconfig

```lua
require("lspconfig").tpt_accessfix.setup({
  cmd = { "tpt-accessfix", "lsp" },
  filetypes = { "html", "jsx", "tsx", "vue", "svelte" },
  root_dir = require("lspconfig.util").root_pattern(
    "package.json",
    ".tpt-accessfix.json",
    ".git"
  ),
})
```

### Built-in LSP

```lua
vim.lsp.start({
  name = "tpt-accessfix",
  cmd = { "tpt-accessfix", "lsp" },
  root_dir = vim.fs.dirname(
    vim.fs.find({ "package.json", ".tpt-accessfix.json" }, { upward = true })[1]
  ),
})
```

## Diagnostics

Violations appear as LSP diagnostics with severity mapping:

| WCAG Severity | LSP Severity |
|---------------|--------------|
| Error | Error |
| Warning | Warning |
| Info | Information |
| Hint | Hint |

## Floating Window

The floating window displays:
- **Violation List**: All issues found in the current file
- **WCAG Criteria**: Links to relevant success criteria
- **Fix Suggestions**: Actionable remediation steps
- **Severity Badges**: Visual indicators for each violation

## File Types

The plugin supports:
- HTML/HTML5
- JSX/TSX (React)
- Vue (SFC)
- Svelte
- Angular templates

## Integration with Other Plugins

### Telescope

```lua
-- Add telescope extension
require("telescope").load_extension("tpt_accessfix")

-- Search violations
vim.keymap.set("n", "<leader>tS", function()
  require("telescope").extensions.tpt_accessfix.violations()
end)
```

### Trouble.nvim

```lua
-- Open violations in Trouble
vim.keymap.set("n", "<leader>tt", function()
  require("trouble").open("tpt_accessfix")
end)
```

## Troubleshooting

### Plugin not loading

1. Ensure `tpt-accessfix` CLI is installed: `npm list -g tpt-accessfix`
2. Check LSP logs: `:LspLog`
3. Verify file type detection: `:set filetype?`

### No diagnostics showing

1. Run `:TptAudit` manually to test
2. Check project configuration
3. Verify `tpt-accessfix` can run in project root

### Performance issues

- Set `auto_audit = false` and audit manually
- Exclude large files via configuration
- Use `:TptAuditAll` sparingly on large projects

## Development

### Building from Source

```bash
cd packages/vim-plugin
npm install
npm run build
```

### Running Tests

```bash
npm test
```

## Related Packages

- `tpt-accessfix` - CLI tool
- `@tpt-accessfix/core` - Core audit engine
- `@tpt-accessfix/shared` - Shared types

## License

Apache-2.0

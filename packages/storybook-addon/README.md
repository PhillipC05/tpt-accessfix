# TPT AccessFix Storybook Addon

An accessibility audit addon for Storybook that automatically checks your stories for WCAG violations and displays them in a dedicated panel.

## Installation

```bash
npm install @tpt-accessfix/storybook-addon --save-dev
```

## Setup

Add the addon to your `.storybook/main.ts`:

```typescript
import type { StorybookConfig } from '@storybook/react-vite';

const config: StorybookConfig = {
  stories: ['../src/**/*.stories.@(js|jsx|mjs|ts|tsx)'],
  addons: [
    '@storybook/addon-links',
    '@storybook/addon-essentials',
    '@tpt-accessfix/storybook-addon',  // Add this line
  ],
  framework: {
    name: '@storybook/react-vite',
    options: {},
  },
};

export default config;
```

## Usage

### Automatic Audit

The addon automatically runs accessibility audits on all stories. Violations are displayed in the TPT AccessFix panel in Storybook's addon area.

### Manual Decorator

You can also use the decorator directly in your stories:

```typescript
import { withAccessibilityAudit } from '@tpt-accessfix/storybook-addon';

export default {
  title: 'Components/Button',
  decorators: [withAccessibilityAudit],
};
```

### Configuration

Configure the addon via Storybook parameters in your `.storybook/preview.ts`:

```typescript
import type { Preview } from '@storybook/react';

const preview: Preview = {
  parameters: {
    a11y: {
      // Run audits automatically
      manual: false,
      // WCAG level to check against
      level: 'AA',
      // Framework-specific rules
      framework: 'react',
    },
  },
};

export default preview;
```

## Panel Features

The TPT AccessFix panel provides:

- **Violation List**: All accessibility issues found in the current story
- **Severity Indicators**: Color-coded badges (error, warning, info)
- **WCAG Criteria**: Links to relevant WCAG success criteria
- **Fix Suggestions**: Actionable remediation steps for each violation
- **Violation Count**: Quick summary of issues by severity

## Rule Categories

The addon checks for violations across these categories:

- **Perceivable**: Alt text, color contrast, text spacing
- **Operable**: Keyboard support, focus indicators, target sizes
- **Understandable**: Form labels, error identification, language attributes
- **Robust**: ARIA roles, semantic HTML, valid markup

## Custom Rules

You can extend the addon with custom rules via your project configuration:

```json
{
  "rules": {
    "custom-rule-id": {
      "enabled": true,
      "severity": "warning",
      "description": "Custom accessibility rule"
    }
  }
}
```

## Storybook Compatibility

- Storybook 7.x and 8.x
- React, Vue, Angular, and Svelte frameworks
- Vite and Webpack builders

## Troubleshooting

### Panel Not Showing

Ensure the addon is listed in `.storybook/main.ts` and the development server is restarted.

### No Violations Detected

Check that:
1. The addon is properly configured in `preview.ts`
2. The `manual` parameter is set to `false` for automatic audits
3. Your stories render actual DOM elements (not just story metadata)

### Performance Issues

For large component libraries, consider:
- Using the `level` parameter to limit checks (e.g., `'A'` instead of `'AAA'`)
- Excluding specific rules via project configuration
- Running audits selectively on specific stories

## Related Packages

- `@tpt-accessfix/core` - Core audit engine
- `@tpt-accessfix/shared` - Shared types and utilities
- `tpt-accessfix` - CLI tool for project-wide audits

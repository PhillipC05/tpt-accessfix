# Contributing to TPT AccessFix

Thank you for your interest in contributing! This guide will help you get started.

## Development Setup

### Prerequisites

- Node.js 18+
- pnpm 8+
- Rust toolchain (for rust-engine)
- Python 3.8+ (for ml-engine)

### Getting Started

1. Clone the repository:
   ```bash
   git clone https://github.com/tpt-accessfix/tpt-accessfix.git
   cd tpt-accessfix
   ```

2. Install dependencies:
   ```bash
   pnpm install
   ```

3. Build all packages:
   ```bash
   pnpm build
   ```

4. Run tests:
   ```bash
   pnpm test
   ```

## Project Structure

- `packages/shared` - Shared types and utilities
- `packages/core` - Audit engine and rules
- `packages/cli` - Command-line interface
- `packages/vscode-extension` - VS Code extension
- `packages/browser-extension` - Browser extension
- `packages/component-library` - React components
- `engines/rust-engine` - Rust performance engine
- `engines/ml-engine` - Python ML engine

## Adding a New Rule

1. Create a new file in `packages/core/src/rules/`:
   ```typescript
   import type { Rule, RuleContext, RuleResult } from '@tpt-accessfix/shared';
   import { WCAGLevel, WCAGPrinciple, WCAGGuideline, ViolationCategory, ConfidenceLevel } from '@tpt-accessfix/shared';

   export class MyNewRule implements Rule {
     id = 'my-new-rule';
     name = 'Description of the rule';
     description = 'Detailed description';
     wcagCriteria = ['X.X.X'];
     level = WCAGLevel.AA;
     category = ViolationCategory.Other;

     evaluate(context: RuleContext): RuleResult {
       const violations: RuleResult['violations'] = [];
       // Your rule logic here
       return { violations, passed: violations.length === 0 };
     }
   }
   ```

2. Register the rule in `packages/core/src/rules/builtin-rules.ts`

3. Export from `packages/core/src/rules/index.ts`

4. Add tests in `packages/core/src/__tests__/rules.test.ts`

## Adding a New Codemod

1. Create a new file in `packages/core/src/codemods/`:
   ```typescript
   import type { Codemod, CodemodResult, AccessibilityViolation } from '@tpt-accessfix/shared';
   import { ConfidenceLevel } from '@tpt-accessfix/shared';

   export class MyNewCodemod implements Codemod {
     id = 'codemod-my-new';
     name = 'Description';
     description = 'Detailed description';
     ruleIds = ['my-new-rule'];
     confidence = ConfidenceLevel.High;
     risk = 'safe' as const;

     apply(file: string, content: string, violation: AccessibilityViolation): CodemodResult {
       // Your codemod logic here
       return { success: true, modified: false };
     }
   }
   ```

2. Register in `packages/core/src/codemods/builtin-codemods.ts`

3. Add tests in `packages/core/src/__tests__/codemods.test.ts`

## Code Style

- Use TypeScript strict mode
- Follow existing code patterns
- Add JSDoc comments for public APIs
- Keep functions small and focused
- Use descriptive variable names

## Testing

### Unit Tests
```bash
pnpm --filter @tpt-accessfix/core test
```

### Integration Tests
```bash
pnpm test
```

### Rust Tests
```bash
cd engines/rust-engine && cargo test
```

## Pull Request Process

1. Create a feature branch from `main`
2. Make your changes
3. Add tests for new functionality
4. Ensure all tests pass
5. Update documentation if needed
6. Submit a pull request

## Reporting Issues

- Use GitHub Issues
- Include steps to reproduce
- Include expected vs actual behavior
- Include browser/OS information

## License

By contributing, you agree that your contributions will be licensed under the Apache License 2.0.

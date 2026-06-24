import type { Rule, RuleContext, RuleResult } from '@tpt-accessfix/shared';
import { WCAGLevel, WCAGPrinciple, WCAGGuideline, ViolationCategory, ConfidenceLevel } from '@tpt-accessfix/shared';

export class KeyboardSupportRule implements Rule {
  id = 'keyboard-support';
  name = 'Interactive elements must have keyboard support';
  description = 'All interactive elements must be keyboard accessible with proper event handlers';
  wcagCriteria = ['2.1.1'];
  level = WCAGLevel.A;
  category = ViolationCategory.Keyboard;

  evaluate(context: RuleContext): RuleResult {
    const violations: RuleResult['violations'] = [];

    // Check for onClick without onKeyDown
    const clickWithoutKeyRegex = /onClick\s*=\s*\{([^}]+)\}(?![\s\S]*?onKeyDown)/gi;
    let match: RegExpExecArray | null;

    while ((match = clickWithoutKeyRegex.exec(context.content)) !== null) {
      const snippet = context.content.slice(
        Math.max(0, match.index - 20),
        match.index + match[0].length + 20,
      );

      violations.push({
        wcagCriteria: this.wcagCriteria,
        level: this.level,
        principle: WCAGPrinciple.Operable,
        guideline: WCAGGuideline.Keyboard,
        category: this.category,
        description: 'Click handler without keyboard support',
        helpText: 'Add onKeyDown handler to support keyboard activation. Users should be able to activate this element with the Enter or Space key.',
        helpUrl: 'https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html',
        source: {
          file: context.file,
          line: this.getLineNumber(context.content, match.index),
          column: this.getColumnNumber(context.content, match.index),
        },
        snippet,
        severity: 'serious',
        confidence: ConfidenceLevel.Medium,
        framework: context.framework,
        impact: 0,
        tags: ['wcag-aa', 'keyboard', 'interactive'],
      });
    }

    // Check for elements with role="button" without keyboard handlers
    const roleButtonRegex = /role\s*=\s*["']button["'][^>]*>(?![\s\S]*?onKeyDown)/gi;
    while ((match = roleButtonRegex.exec(context.content)) !== null) {
      const snippet = context.content.slice(
        Math.max(0, match.index - 30),
        match.index + match[0].length + 30,
      );

      violations.push({
        wcagCriteria: this.wcagCriteria,
        level: this.level,
        principle: WCAGPrinciple.Operable,
        guideline: WCAGGuideline.Keyboard,
        category: this.category,
        description: 'Element with role="button" missing keyboard handler',
        helpText: 'Elements with role="button" must be keyboard accessible. Add onKeyDown handler for Enter and Space keys.',
        helpUrl: 'https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html',
        source: {
          file: context.file,
          line: this.getLineNumber(context.content, match.index),
          column: this.getColumnNumber(context.content, match.index),
        },
        snippet,
        severity: 'serious',
        confidence: ConfidenceLevel.Medium,
        framework: context.framework,
        impact: 0,
        tags: ['wcag-aa', 'keyboard', 'aria'],
      });
    }

    return {
      violations,
      passed: violations.length === 0,
    };
  }

  private getLineNumber(content: string, index: number): number {
    return content.slice(0, index).split('\n').length;
  }

  private getColumnNumber(content: string, index: number): number {
    const lastNewline = content.lastIndexOf('\n', index);
    return index - lastNewline;
  }
}
import type { Rule, RuleContext, RuleResult } from '@tpt-accessfix/shared';
import { WCAGLevel, WCAGPrinciple, WCAGGuideline, ViolationCategory, ConfidenceLevel } from '@tpt-accessfix/shared';

export class FocusAppearanceRule implements Rule {
  id = 'focus-appearance';
  name = 'Focus indicators must be visible';
  description = 'When components receive keyboard focus, the focus indicator must have sufficient size and contrast';
  wcagCriteria = ['2.4.13'];
  level = WCAGLevel.AA;
  category = ViolationCategory.Focus;

  evaluate(context: RuleContext): RuleResult {
    const violations: RuleResult['violations'] = [];

    // Check for outline:none or outline:0 without replacement
    const outlineNoneRegex = /outline\s*:\s*(none|0)\s*;/gi;
    let match: RegExpExecArray | null;

    while ((match = outlineNoneRegex.exec(context.content)) !== null) {
      const lineStart = context.content.lastIndexOf('\n', match.index) + 1;
      const lineEnd = context.content.indexOf('\n', match.index);
      const line = context.content.slice(lineStart, lineEnd !== -1 ? lineEnd : undefined);

      // Check if there's a box-shadow or alternative focus indicator nearby
      const hasBoxShadow = /box-shadow\s*:/.test(line);
      const hasBorder = /border\s*:/.test(line);

      if (!hasBoxShadow && !hasBorder) {
        violations.push({
          wcagCriteria: this.wcagCriteria,
          level: this.level,
          principle: WCAGPrinciple.Operable,
          guideline: WCAGGuideline.FocusAppearance,
          category: this.category,
          description: 'Focus indicator removed without visible alternative',
          helpText: 'Provide a focus indicator with at least 2px outline width and 3:1 contrast ratio against adjacent colors.',
          helpUrl: 'https://www.w3.org/WAI/WCAG22/Understanding/focus-appearance.html',
          source: {
            file: context.file,
            line: this.getLineNumber(context.content, match.index),
            column: this.getColumnNumber(context.content, match.index),
          },
          snippet: line.trim(),
          severity: 'serious',
          confidence: ConfidenceLevel.High,
          framework: context.framework,
          impact: 0,
          tags: ['wcag-aa', 'focus', 'appearance'],
        });
      }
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

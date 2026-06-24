import type { Rule, RuleContext, RuleResult } from '@tpt-accessfix/shared';
import { WCAGLevel, WCAGPrinciple, WCAGGuideline, ViolationCategory, ConfidenceLevel } from '@tpt-accessfix/shared';

export class FocusIndicatorRule implements Rule {
  id = 'focus-indicator';
  name = 'Interactive elements must have visible focus indicators';
  description = 'All interactive elements should have visible focus styles for keyboard navigation';
  wcagCriteria = ['2.4.7'];
  level = WCAGLevel.AA;
  category = ViolationCategory.Focus;

  evaluate(context: RuleContext): RuleResult {
    const violations: RuleResult['violations'] = [];

    // Check CSS for focus styles
    const hasFocusStyle = /:focus\s*\{/.test(context.content);
    const hasFocusVisible = /:focus-visible\s*\{/.test(context.content);
    const hasOutlineNone = /outline\s*:\s*none/i.test(context.content);
    const hasOutline0 = /outline\s*:\s*0/i.test(context.content);

    if (hasOutlineNone || hasOutline0) {
      // Find instances of outline:none
      const outlineRegex = /outline\s*:\s*(none|0)/gi;
      let match: RegExpExecArray | null;
      while ((match = outlineRegex.exec(context.content)) !== null) {
        const line = context.content.slice(
          Math.max(0, context.content.lastIndexOf('\n', match.index) + 1),
          context.content.indexOf('\n', match.index) !== -1
            ? context.content.indexOf('\n', match.index)
            : undefined,
        );

        violations.push({
          wcagCriteria: this.wcagCriteria,
          level: this.level,
          principle: WCAGPrinciple.Operable,
          guideline: WCAGGuideline.FocusOrder,
          category: this.category,
          description: 'Focus outline removed without replacement',
          helpText: 'When removing default outlines, always provide a visible alternative focus indicator like box-shadow or a custom outline.',
          helpUrl: 'https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html',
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
          tags: ['wcag-aa', 'focus', 'keyboard'],
        });
      }
    }

    if (!hasFocusStyle && !hasFocusVisible && context.content.includes(':hover')) {
      violations.push({
        wcagCriteria: this.wcagCriteria,
        level: this.level,
        principle: WCAGPrinciple.Operable,
        guideline: WCAGGuideline.FocusOrder,
        category: this.category,
        description: 'No visible focus indicator styles found',
        helpText: 'Add :focus-visible styles to all interactive elements. Example: .element:focus-visible { outline: 2px solid #4A90D9; outline-offset: 2px; }',
        helpUrl: 'https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html',
        source: {
          file: context.file,
          line: 0,
          column: 0,
        },
        snippet: '',
        severity: 'moderate',
        confidence: ConfidenceLevel.Medium,
        framework: context.framework,
        impact: 0,
        tags: ['wcag-aa', 'focus', 'keyboard'],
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
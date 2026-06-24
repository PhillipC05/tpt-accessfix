import type { Rule, RuleContext, RuleResult } from '@tpt-accessfix/shared';
import { WCAGLevel, WCAGPrinciple, WCAGGuideline, ViolationCategory, ConfidenceLevel } from '@tpt-accessfix/shared';

export class AriaRoleRule implements Rule {
  id = 'aria-roles';
  name = 'Elements with interactive roles need proper ARIA attributes';
  description = 'Interactive elements should have appropriate ARIA roles and required attributes';
  wcagCriteria = ['4.1.2'];
  level = WCAGLevel.A;
  category = ViolationCategory.Aria;

  evaluate(context: RuleContext): RuleResult {
    const violations: RuleResult['violations'] = [];

    // Check for clickable divs/span without proper role
    const clickableRegex = /<(div|span|p)([^>]*)(?:onClick|onclick)\s*=\s*\{([^}]+)\}([^>]*)>/gi;
    let match: RegExpExecArray | null;

    while ((match = clickableRegex.exec(context.content)) !== null) {
      const tag = match[0];
      const hasRole = /role\s*=\s*["']([^"']*)["']/i.test(tag);
      const hasTabIndex = /tabIndex\s*=\s*\{?\s*0\s*\}?/i.test(tag);

      if (!hasRole) {
        violations.push({
          wcagCriteria: this.wcagCriteria,
          level: this.level,
          principle: WCAGPrinciple.Robust,
          guideline: WCAGGuideline.NameRoleValue,
          category: this.category,
          description: 'Interactive element missing ARIA role',
          helpText: 'Add role="button" or another appropriate role to this interactive element.',
          helpUrl: 'https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html',
          source: {
            file: context.file,
            line: this.getLineNumber(context.content, match.index),
            column: this.getColumnNumber(context.content, match.index),
          },
          snippet: tag,
          severity: 'serious',
          confidence: ConfidenceLevel.Medium,
          framework: context.framework,
          impact: 0,
          tags: ['wcag-aa', 'aria', 'roles'],
          context: { suggestedRole: 'button' },
        });
      }

      if (!hasTabIndex) {
        violations.push({
          wcagCriteria: this.wcagCriteria,
          level: this.level,
          principle: WCAGPrinciple.Robust,
          guideline: WCAGGuideline.NameRoleValue,
          category: this.category,
          description: 'Interactive element missing tabIndex',
          helpText: 'Add tabIndex={0} to make this element focusable via keyboard.',
          helpUrl: 'https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html',
          source: {
            file: context.file,
            line: this.getLineNumber(context.content, match.index),
            column: this.getColumnNumber(context.content, match.index),
          },
          snippet: tag,
          severity: 'serious',
          confidence: ConfidenceLevel.Medium,
          framework: context.framework,
          impact: 0,
          tags: ['wcag-aa', 'aria', 'keyboard'],
          context: { suggestedRole: 'button' },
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
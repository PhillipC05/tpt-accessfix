import type { Rule, RuleContext, RuleResult } from '@tpt-accessfix/shared';
import { WCAGLevel, WCAGPrinciple, WCAGGuideline, ViolationCategory, ConfidenceLevel } from '@tpt-accessfix/shared';

export class SkipNavigationRule implements Rule {
  id = 'skip-navigation';
  name = 'Page should have a skip navigation link';
  description = 'Pages should provide a way to skip directly to the main content';
  wcagCriteria = ['2.4.1'];
  level = WCAGLevel.A;
  category = ViolationCategory.Navigation;

  evaluate(context: RuleContext): RuleResult {
    const violations: RuleResult['violations'] = [];

    // Check for skip link
    const hasSkipLink = /skip\s*(?:to|over|navigation|content|main)/i.test(context.content);
    const hasMainElement = /<main\b/i.test(context.content);
    const hasRoleMain = /role\s*=\s*["']main["']/i.test(context.content);

    if (!hasSkipLink && (hasMainElement || hasRoleMain)) {
      violations.push({
        wcagCriteria: this.wcagCriteria,
        level: this.level,
        principle: WCAGPrinciple.Operable,
        guideline: WCAGGuideline.BypassBlocks,
        category: this.category,
        description: 'Missing skip navigation link',
        helpText: 'Add a "Skip to main content" link as the first focusable element on the page. It should link to the main content area.',
        helpUrl: 'https://www.w3.org/WAI/WCAG22/Understanding/bypass-blocks.html',
        source: {
          file: context.file,
          line: 0,
          column: 0,
        },
        snippet: '',
        severity: 'serious',
        confidence: ConfidenceLevel.High,
        framework: context.framework,
        impact: 0,
        tags: ['wcag-aa', 'navigation', 'keyboard'],
      });
    }

    return {
      violations,
      passed: violations.length === 0,
    };
  }
}
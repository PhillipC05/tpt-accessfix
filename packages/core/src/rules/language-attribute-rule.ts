import type { Rule, RuleContext, RuleResult } from '@tpt-accessfix/shared';
import { WCAGLevel, WCAGPrinciple, WCAGGuideline, ViolationCategory, ConfidenceLevel } from '@tpt-accessfix/shared';

export class LanguageAttributeRule implements Rule {
  id = 'language-attribute';
  name = 'Page must have a lang attribute';
  description = 'The <html> element must have a lang attribute to define the page language';
  wcagCriteria = ['3.1.1'];
  level = WCAGLevel.A;
  category = ViolationCategory.Language;

  evaluate(context: RuleContext): RuleResult {
    const violations: RuleResult['violations'] = [];

    const htmlRegex = /<html\b([^>]*)>/i;
    const match = context.content.match(htmlRegex);

    if (match) {
      const htmlTag = match[0];
      const attrs = match[1];

      const hasLang = /lang\s*=\s*["']([^"']*)["']/i.test(attrs);
      const hasXMLLang = /xml:lang\s*=\s*["']([^"']*)["']/i.test(attrs);

      if (!hasLang && !hasXMLLang) {
        violations.push({
          wcagCriteria: this.wcagCriteria,
          level: this.level,
          principle: WCAGPrinciple.Understandable,
          guideline: WCAGGuideline.LanguageOfPage,
          category: this.category,
          description: 'HTML element missing lang attribute',
          helpText: 'Add a lang attribute to the <html> element to specify the page language (e.g., lang="en" for English).',
          helpUrl: 'https://www.w3.org/WAI/WCAG22/Understanding/language-of-page.html',
          source: {
            file: context.file,
            line: this.getLineNumber(context.content, match.index ?? 0),
            column: this.getColumnNumber(context.content, match.index ?? 0),
          },
          snippet: htmlTag,
          severity: 'critical',
          confidence: ConfidenceLevel.High,
          framework: context.framework,
          impact: 0,
          tags: ['wcag-aa', 'language', 'html'],
          context: { language: 'en' },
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
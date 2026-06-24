import type { Rule, RuleContext, RuleResult } from '@tpt-accessfix/shared';
import { WCAGLevel, WCAGPrinciple, WCAGGuideline, ViolationCategory, ConfidenceLevel } from '@tpt-accessfix/shared';

export class HeadingHierarchyRule implements Rule {
  id = 'heading-hierarchy';
  name = 'Headings must form a proper hierarchy';
  description = 'Heading levels should not be skipped and should form a logical outline';
  wcagCriteria = ['1.3.1'];
  level = WCAGLevel.A;
  category = ViolationCategory.Structure;

  evaluate(context: RuleContext): RuleResult {
    const violations: RuleResult['violations'] = [];

    // Find all heading tags
    const headingRegex = /<h([1-6])(?:[^>]*)>/gi;
    const headings: Array<{ level: number; index: number; tag: string }> = [];
    let match: RegExpExecArray | null;

    while ((match = headingRegex.exec(context.content)) !== null) {
      headings.push({
        level: parseInt(match[1]),
        index: match.index,
        tag: match[0],
      });
    }

    // Check for skipped heading levels
    let expectedLevel = 1;
    for (const heading of headings) {
      if (heading.level > expectedLevel + 1) {
        violations.push({
          wcagCriteria: this.wcagCriteria,
          level: this.level,
          principle: WCAGPrinciple.Perceivable,
          guideline: WCAGGuideline.InfoAndRelationships,
          category: this.category,
          description: `Skipped heading level: h${expectedLevel} to h${heading.level}`,
          helpText: `Heading levels should not skip from h${expectedLevel} to h${heading.level}. Use h${expectedLevel + 1} for this subsection.`,
          helpUrl: 'https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html',
          source: {
            file: context.file,
            line: this.getLineNumber(context.content, heading.index),
            column: this.getColumnNumber(context.content, heading.index),
          },
          snippet: heading.tag,
          severity: 'moderate',
          confidence: ConfidenceLevel.High,
          framework: context.framework,
          impact: 0,
          tags: ['wcag-aa', 'headings', 'structure'],
        });
      }
      expectedLevel = heading.level;
    }

    // Check for multiple h1 elements
    const h1Count = headings.filter(h => h.level === 1).length;
    if (h1Count > 1) {
      for (const h1 of headings.filter(h => h.level === 1)) {
        violations.push({
          wcagCriteria: this.wcagCriteria,
          level: this.level,
          principle: WCAGPrinciple.Perceivable,
          guideline: WCAGGuideline.InfoAndRelationships,
          category: this.category,
          description: 'Multiple h1 elements found',
          helpText: 'A page should typically have only one h1 element. Consider using h2 or lower for additional headings.',
          helpUrl: 'https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html',
          source: {
            file: context.file,
            line: this.getLineNumber(context.content, h1.index),
            column: this.getColumnNumber(context.content, h1.index),
          },
          snippet: h1.tag,
          severity: 'moderate',
          confidence: ConfidenceLevel.High,
          framework: context.framework,
          impact: 0,
          tags: ['wcag-aa', 'headings', 'structure'],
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
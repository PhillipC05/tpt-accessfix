import type { Rule, RuleContext, RuleResult } from '@tpt-accessfix/shared';
import { WCAGLevel, WCAGPrinciple, WCAGGuideline, ViolationCategory, ConfidenceLevel } from '@tpt-accessfix/shared';

export class TextSpacingRule implements Rule {
  id = 'text-spacing';
  name = 'Text must allow user-defined spacing';
  description = 'Content must be presentable without loss of information when users adjust text spacing';
  wcagCriteria = ['1.4.12'];
  level = WCAGLevel.AAA;
  category = ViolationCategory.Text;

  evaluate(context: RuleContext): RuleResult {
    const violations: RuleResult['violations'] = [];

    // Check for fixed heights on text containers that might clip when spacing is increased
    const fixedHeightRegex = /(?:line-height|height)\s*:\s*(\d+px)/gi;
    let match: RegExpExecArray | null;

    while ((match = fixedHeightRegex.exec(context.content)) !== null) {
      const line = this.getLine(context.content, match.index);
      const value = parseInt(match[1]);

      // Fixed pixel heights can cause text clipping
      if (value < 20 && /height\s*:/.test(line)) {
        violations.push({
          wcagCriteria: this.wcagCriteria,
          level: this.level,
          principle: WCAGPrinciple.Perceivable,
          guideline: WCAGGuideline.TextSpacing,
          category: this.category,
          description: 'Fixed height may clip text when spacing is increased',
          helpText: 'Use relative units (em, rem, %) or min-height instead of fixed heights to allow text spacing adjustments.',
          helpUrl: 'https://www.w3.org/WAI/WCAG22/Understanding/text-spacing.html',
          source: {
            file: context.file,
            line: this.getLineNumber(context.content, match.index),
            column: this.getColumnNumber(context.content, match.index),
          },
          snippet: line.trim(),
          severity: 'minor',
          confidence: ConfidenceLevel.Low,
          framework: context.framework,
          impact: 0,
          tags: ['wcag-aaa', 'text', 'spacing'],
        });
      }
    }

    // Check for overflow:hidden on text containers
    const overflowRegex = /overflow\s*:\s*hidden/gi;
    while ((match = overflowRegex.exec(context.content)) !== null) {
      const line = this.getLine(context.content, match.index);

      // Check if this is on a text-related element
      const precedingText = context.content.slice(Math.max(0, match.index - 100), match.index);
      if (/(?:text|paragraph|content|description|label)/i.test(precedingText)) {
        violations.push({
          wcagCriteria: this.wcagCriteria,
          level: this.level,
          principle: WCAGPrinciple.Perceivable,
          guideline: WCAGGuideline.TextSpacing,
          category: this.category,
          description: 'overflow:hidden may clip text when spacing is increased',
          helpText: 'Avoid overflow:hidden on text containers to allow users to adjust text spacing without loss of content.',
          helpUrl: 'https://www.w3.org/WAI/WCAG22/Understanding/text-spacing.html',
          source: {
            file: context.file,
            line: this.getLineNumber(context.content, match.index),
            column: this.getColumnNumber(context.content, match.index),
          },
          snippet: line.trim(),
          severity: 'minor',
          confidence: ConfidenceLevel.Low,
          framework: context.framework,
          impact: 0,
          tags: ['wcag-aaa', 'text', 'spacing', 'overflow'],
        });
      }
    }

    return {
      violations,
      passed: violations.length === 0,
    };
  }

  private getLine(content: string, index: number): string {
    const lineStart = content.lastIndexOf('\n', index) + 1;
    const lineEnd = content.indexOf('\n', index);
    return content.slice(lineStart, lineEnd !== -1 ? lineEnd : undefined);
  }

  private getLineNumber(content: string, index: number): number {
    return content.slice(0, index).split('\n').length;
  }

  private getColumnNumber(content: string, index: number): number {
    const lastNewline = content.lastIndexOf('\n', index);
    return index - lastNewline;
  }
}

import type { Rule, RuleContext, RuleResult } from '@tpt-accessfix/shared';
import { WCAGLevel, WCAGPrinciple, WCAGGuideline, ViolationCategory, ConfidenceLevel } from '@tpt-accessfix/shared';

export class AltTextRule implements Rule {
  id = 'alt-text';
  name = 'Images require alt text';
  description = 'All <img> elements must have an alt attribute with meaningful text or be marked as decorative';
  wcagCriteria = ['1.1.1'];
  level = WCAGLevel.A;
  category = ViolationCategory.Images;

  evaluate(context: RuleContext): RuleResult {
    const violations: RuleResult['violations'] = [];
    const imgRegex = /<img[^>]*>/gi;
    let match: RegExpExecArray | null;

    while ((match = imgRegex.exec(context.content)) !== null) {
      const imgTag = match[0];
      const hasAlt = /alt\s*=\s*["']([^"']*)["']/i.test(imgTag);
      const hasAriaLabel = /aria-label\s*=\s*["']([^"']*)["']/i.test(imgTag);
      const hasRolePresentation = /role\s*=\s*["']presentation["']/i.test(imgTag);
      const isDecorative = hasRolePresentation;

      if (!hasAlt && !hasAriaLabel && !isDecorative) {
        // Check for nearby text context
        const nearbyText = this.extractNearbyText(context.content, match.index);

        violations.push({
          wcagCriteria: this.wcagCriteria,
          level: this.level,
          principle: WCAGPrinciple.Perceivable,
          guideline: WCAGGuideline.NonTextContent,
          category: this.category,
          description: 'Image is missing alt text',
          helpText: 'Add an alt attribute to describe the image content. If the image is decorative, use alt="" or role="presentation".',
          helpUrl: 'https://www.w3.org/WAI/WCAG22/Understanding/non-text-content.html',
          source: {
            file: context.file,
            line: this.getLineNumber(context.content, match.index),
            column: this.getColumnNumber(context.content, match.index),
          },
          snippet: imgTag,
          severity: 'critical',
          confidence: nearbyText ? ConfidenceLevel.High : ConfidenceLevel.High,
          framework: context.framework,
          impact: 0,
          tags: ['wcag-aa', 'images', 'alt-text'],
          context: nearbyText ? { nearbyText } : undefined,
        });
      }
    }

    return {
      violations,
      passed: violations.length === 0,
    };
  }

  private extractNearbyText(content: string, index: number): string | null {
    // Look for text within 100 characters before the img tag
    const before = content.slice(Math.max(0, index - 100), index);
    const textMatch = before.match(/([A-Z][A-Za-z\s]{3,50})$/);
    if (textMatch) {
      return textMatch[1].trim();
    }
    return null;
  }

  private getLineNumber(content: string, index: number): number {
    return content.slice(0, index).split('\n').length;
  }

  private getColumnNumber(content: string, index: number): number {
    const lastNewline = content.lastIndexOf('\n', index);
    return index - lastNewline;
  }
}
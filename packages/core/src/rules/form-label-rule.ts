import type { Rule, RuleContext, RuleResult } from '@tpt-accessfix/shared';
import { WCAGLevel, WCAGPrinciple, WCAGGuideline, ViolationCategory, ConfidenceLevel } from '@tpt-accessfix/shared';

export class FormLabelRule implements Rule {
  id = 'form-labels';
  name = 'Form inputs must have associated labels';
  description = 'All form inputs must have a properly associated label element';
  wcagCriteria = ['1.3.1', '3.3.2'];
  level = WCAGLevel.A;
  category = ViolationCategory.Forms;

  evaluate(context: RuleContext): RuleResult {
    const violations: RuleResult['violations'] = [];

    // Find input elements without labels
    const inputRegex = /<(?:input|textarea|select)([^>]*?)>/gi;
    let match: RegExpExecArray | null;

    while ((match = inputRegex.exec(context.content)) !== null) {
      const element = match[0];
      const elementType = match[1].match(/type\s*=\s*["']([^"']*)["']/i)?.[1] || 'text';

      // Skip hidden, submit, button, reset types
      if (['hidden', 'submit', 'button', 'reset'].includes(elementType)) {
        continue;
      }

      const hasId = /id\s*=\s*["']([^"']*)["']/i.exec(element);
      const hasAriaLabel = /aria-label\s*=\s*["']([^"']*)["']/i.test(element);
      const hasAriaLabelledby = /aria-labelledby\s*=\s*["']([^"']*)["']/i.test(element);
      const hasTitle = /title\s*=\s*["']([^"']*)["']/i.test(element);

      const isLabelled = hasAriaLabel || hasAriaLabelledby || hasTitle;

      if (!isLabelled && hasId) {
        // Check if there's a label with matching 'for' attribute
        const id = hasId[1];
        const labelRegex = new RegExp(`<label[^>]*for\\s*=\\s*["']${id}["'][^>]*>`, 'i');
        const hasMatchingLabel = labelRegex.test(context.content);

        if (hasMatchingLabel) continue;
      }

      if (!isLabelled) {
        const fieldName = this.suggestFieldName(element);
        violations.push({
          wcagCriteria: this.wcagCriteria,
          level: this.level,
          principle: WCAGPrinciple.Perceivable,
          guideline: WCAGGuideline.InfoAndRelationships,
          category: this.category,
          description: `Form element missing label${hasId ? ` (id="${hasId[1]}")` : ''}`,
          helpText: 'Add a label element with the "for" attribute matching the input\'s "id", or use aria-label.',
          helpUrl: 'https://www.w3.org/WAI/WCAG22/Understanding/labels-or-instructions.html',
          source: {
            file: context.file,
            line: this.getLineNumber(context.content, match.index),
            column: this.getColumnNumber(context.content, match.index),
          },
          snippet: element,
          severity: 'critical',
          confidence: ConfidenceLevel.High,
          framework: context.framework,
          impact: 0,
          tags: ['wcag-aa', 'forms', 'labels'],
          context: { fieldName },
        });
      }
    }

    return {
      violations,
      passed: violations.length === 0,
    };
  }

  private suggestFieldName(element: string): string {
    const nameMatch = element.match(/name\s*=\s*["']([^"']*)["']/i);
    if (nameMatch) return nameMatch[1];
    const placeholderMatch = element.match(/placeholder\s*=\s*["']([^"']*)["']/i);
    if (placeholderMatch) return placeholderMatch[1];
    const typeMatch = element.match(/type\s*=\s*["']([^"']*)["']/i);
    if (typeMatch) return typeMatch[1] || 'input';
    return 'input';
  }

  private getLineNumber(content: string, index: number): number {
    return content.slice(0, index).split('\n').length;
  }

  private getColumnNumber(content: string, index: number): number {
    const lastNewline = content.lastIndexOf('\n', index);
    return index - lastNewline;
  }
}
import type { Rule, RuleContext, RuleResult } from '@tpt-accessfix/shared';
import { WCAGLevel, WCAGPrinciple, WCAGGuideline, ViolationCategory, ConfidenceLevel } from '@tpt-accessfix/shared';

export class DraggingMovementsRule implements Rule {
  id = 'dragging-movements';
  name = 'Dragging operations must have alternatives';
  description = 'Any functionality that uses dragging must have a single-pointer alternative without dragging';
  wcagCriteria = ['2.5.7'];
  level = WCAGLevel.AA;
  category = ViolationCategory.Keyboard;

  evaluate(context: RuleContext): RuleResult {
    const violations: RuleResult['violations'] = [];

    // Check for onDrag handlers without equivalent non-drag alternatives
    const dragRegex = /onDrag(?:Start|End|Over|Enter|Leave)?\s*=\s*\{[^}]+\}/gi;
    let match: RegExpExecArray | null;

    while ((match = dragRegex.exec(context.content)) !== null) {
      const elementStart = context.content.lastIndexOf('<', match.index);
      const elementEnd = context.content.indexOf('>', match.index);
      const element = context.content.slice(elementStart, elementEnd + 1);

      // Check if element also has onClick or keyboard handlers
      const hasClickHandler = /onClick\s*=/.test(element);
      const hasKeyboardHandler = /onKeyDown|onKeyUp|onKeyPress/.test(element);

      if (!hasClickHandler && !hasKeyboardHandler) {
        violations.push({
          wcagCriteria: this.wcagCriteria,
          level: this.level,
          principle: WCAGPrinciple.Operable,
          guideline: WCAGGuideline.DraggingMovements,
          category: this.category,
          description: 'Dragging functionality without single-pointer alternative',
          helpText: 'Provide an alternative way to achieve the same result without dragging, such as up/down buttons or input fields.',
          helpUrl: 'https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html',
          source: {
            file: context.file,
            line: this.getLineNumber(context.content, match.index),
            column: this.getColumnNumber(context.content, match.index),
          },
          snippet: element.trim(),
          severity: 'serious',
          confidence: ConfidenceLevel.Medium,
          framework: context.framework,
          impact: 0,
          tags: ['wcag-aa', 'dragging', 'keyboard', 'alternative'],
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

import type { Rule, RuleContext, RuleResult } from '@tpt-accessfix/shared';
import { WCAGLevel, WCAGPrinciple, WCAGGuideline, ViolationCategory, ConfidenceLevel } from '@tpt-accessfix/shared';

export class NonTextContrastRule implements Rule {
  id = 'non-text-contrast';
  name = 'Non-text elements must have sufficient contrast';
  description = 'UI components and graphical objects must have a contrast ratio of at least 3:1 against adjacent colors';
  wcagCriteria = ['1.4.11'];
  level = WCAGLevel.AA;
  category = ViolationCategory.Color;

  evaluate(context: RuleContext): RuleResult {
    const violations: RuleResult['violations'] = [];

    // Check for border and outline styles with insufficient contrast
    const borderRegex = /border(?:-(?:top|right|bottom|left))?\s*:\s*(\d+px?\s+)?(?:solid|dashed|dotted)\s+(#[0-9a-fA-F]{3,8}|rgb[a]?\([^)]+\))/gi;
    let match: RegExpExecArray | null;

    while ((match = borderRegex.exec(context.content)) !== null) {
      const line = this.getLine(context.content, match.index);

      // Simple heuristic: very light or very dark borders on white/light backgrounds
      const borderColor = this.extractColor(match[2]);
      if (borderColor && this.isLowContrast(borderColor)) {
        violations.push({
          wcagCriteria: this.wcagCriteria,
          level: this.level,
          principle: WCAGPrinciple.Perceivable,
          guideline: WCAGGuideline.NonTextContrast,
          category: this.category,
          description: 'Non-text element may have insufficient contrast',
          helpText: 'Ensure UI components and graphical objects have a contrast ratio of at least 3:1 against adjacent colors.',
          helpUrl: 'https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html',
          source: {
            file: context.file,
            line: this.getLineNumber(context.content, match.index),
            column: this.getColumnNumber(context.content, match.index),
          },
          snippet: line.trim(),
          severity: 'moderate',
          confidence: ConfidenceLevel.Low,
          framework: context.framework,
          impact: 0,
          tags: ['wcag-aa', 'color', 'contrast', 'non-text'],
        });
      }
    }

    // Check for focus indicators with low contrast
    const focusRegex = /:focus\s*\{[^}]*outline\s*:\s*[^;]+(?:solid|dashed|dotted)\s+(#[0-9a-fA-F]{3,8})/gi;
    while ((match = focusRegex.exec(context.content)) !== null) {
      const line = this.getLine(context.content, match.index);
      const focusColor = this.extractColor(match[1]);

      if (focusColor && this.isLowContrast(focusColor)) {
        violations.push({
          wcagCriteria: this.wcagCriteria,
          level: this.level,
          principle: WCAGPrinciple.Perceivable,
          guideline: WCAGGuideline.NonTextContrast,
          category: this.category,
          description: 'Focus indicator may have insufficient contrast',
          helpText: 'Focus indicators must have a contrast ratio of at least 3:1 against adjacent colors.',
          helpUrl: 'https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html',
          source: {
            file: context.file,
            line: this.getLineNumber(context.content, match.index),
            column: this.getColumnNumber(context.content, match.index),
          },
          snippet: line.trim(),
          severity: 'serious',
          confidence: ConfidenceLevel.Medium,
          framework: context.framework,
          impact: 0,
          tags: ['wcag-aa', 'color', 'contrast', 'focus'],
        });
      }
    }

    return {
      violations,
      passed: violations.length === 0,
    };
  }

  private extractColor(colorStr: string): string | null {
    const hexMatch = colorStr.match(/#([0-9a-fA-F]{3,8})/);
    return hexMatch ? hexMatch[0] : null;
  }

  private isLowContrast(color: string): boolean {
    const hex = color.replace('#', '');
    if (hex.length < 6) return false;

    const r = parseInt(hex.slice(0, 2), 16);
    const g = parseInt(hex.slice(2, 4), 16);
    const b = parseInt(hex.slice(4, 6), 16);

    // Very light colors (close to white)
    if (r > 220 && g > 220 && b > 220) return true;

    // Very dark colors (close to black)
    if (r < 35 && g < 35 && b < 35) return true;

    return false;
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

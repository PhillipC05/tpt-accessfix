import type { Rule, RuleContext, RuleResult } from '@tpt-accessfix/shared';
import { WCAGLevel, WCAGPrinciple, WCAGGuideline, ViolationCategory, ConfidenceLevel } from '@tpt-accessfix/shared';

const MIN_TARGET_SIZE = 24;

export class TargetSizeRule implements Rule {
  id = 'target-size';
  name = 'Interactive targets must be large enough';
  description = 'Pointer inputs must have a target size of at least 24x24 CSS pixels';
  wcagCriteria = ['2.5.8'];
  level = WCAGLevel.AA;
  category = ViolationCategory.Keyboard;

  evaluate(context: RuleContext): RuleResult {
    const violations: RuleResult['violations'] = [];

    // Check for inline styles with small width/height on interactive elements
    const interactiveRegex = /<(?:button|a|input|select|textarea|div|span)([^>]*)>/gi;
    let match: RegExpExecArray | null;

    while ((match = interactiveRegex.exec(context.content)) !== null) {
      const tag = match[0];
      const attrs = match[1];

      const isInteractive = /onClick|onKeyDown|role\s*=\s*["']button["']/i.test(tag) ||
        /<(?:button|a|input|select|textarea)/i.test(tag);

      if (!isInteractive) continue;

      const widthMatch = attrs.match(/width\s*:\s*(\d+)/i);
      const heightMatch = attrs.match(/height\s*:\s*(\d+)/i);

      if (widthMatch && heightMatch) {
        const width = parseInt(widthMatch[1]);
        const height = parseInt(heightMatch[1]);

        if (width < MIN_TARGET_SIZE || height < MIN_TARGET_SIZE) {
          violations.push({
            wcagCriteria: this.wcagCriteria,
            level: this.level,
            principle: WCAGPrinciple.Operable,
            guideline: WCAGGuideline.TargetSize,
            category: this.category,
            description: `Target size too small: ${width}x${height}px (minimum ${MIN_TARGET_SIZE}x${MIN_TARGET_SIZE}px)`,
            helpText: `Increase the target size to at least ${MIN_TARGET_SIZE}x${MIN_TARGET_SIZE}px, or ensure sufficient spacing around the target.`,
            helpUrl: 'https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html',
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
            tags: ['wcag-aa', 'target-size', 'interactive'],
          });
        }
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

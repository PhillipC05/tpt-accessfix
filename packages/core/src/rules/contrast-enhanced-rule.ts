import type { Rule, RuleContext, RuleResult } from '@tpt-accessfix/shared';
import { WCAGLevel, WCAGPrinciple, WCAGGuideline, ViolationCategory, ConfidenceLevel } from '@tpt-accessfix/shared';

interface RGB {
  r: number;
  g: number;
  b: number;
}

export class ContrastEnhancedRule implements Rule {
  id = 'contrast-enhanced';
  name = 'Text must have enhanced color contrast';
  description = 'Text and background colors must have sufficient contrast ratio for AAA compliance (7:1 for normal text, 4.5:1 for large text)';
  wcagCriteria = ['1.4.6'];
  level = WCAGLevel.AAA;
  category = ViolationCategory.Color;

  evaluate(context: RuleContext): RuleResult {
    const violations: RuleResult['violations'] = [];

    const colorRegex = /color\s*:\s*(#[0-9a-fA-F]{3,8}|rgb[a]?\([^)]+\))/gi;
    const bgRegex = /background(?:-color)?\s*:\s*(#[0-9a-fA-F]{3,8}|rgb[a]?\([^)]+\))/gi;

    const colorMatches = [...context.content.matchAll(colorRegex)];

    for (let i = 0; i < Math.min(colorMatches.length, 10); i++) {
      const colorMatch = colorMatches[i];
      const lineStart = context.content.lastIndexOf('\n', colorMatch.index) + 1;
      const lineEnd = context.content.indexOf('\n', colorMatch.index);
      const line = context.content.slice(lineStart, lineEnd !== -1 ? lineEnd : undefined);

      const lineBg = line.match(bgRegex);
      if (!lineBg) continue;

      const fgColor = this.parseColor(colorMatch[1]);
      const bgColor = this.parseColor(lineBg[0].match(/(#[0-9a-fA-F]{3,8}|rgb[a]?\([^)]+\))/i)?.[1] || '#ffffff');

      if (!fgColor || !bgColor) continue;

      const ratio = this.getContrastRatio(fgColor, bgColor);
      const isLargeText = this.isLargeText(line);

      if (!this.meetsAAARequirements(ratio, isLargeText)) {
        const suggestedColors = this.suggestAccessibleColors(fgColor, bgColor, isLargeText);

        violations.push({
          wcagCriteria: this.wcagCriteria,
          level: this.level,
          principle: WCAGPrinciple.Perceivable,
          guideline: WCAGGuideline.ContrastEnhanced,
          category: this.category,
          description: `Insufficient color contrast ratio for AAA: ${ratio.toFixed(2)}:1`,
          helpText: `Current contrast ratio is ${ratio.toFixed(2)}:1, but AAA requires ${isLargeText ? '4.5:1' : '7:1'}.`,
          helpUrl: 'https://www.w3.org/WAI/WCAG22/Understanding/contrast-enhanced.html',
          source: {
            file: context.file,
            line: this.getLineNumber(context.content, colorMatch.index),
            column: this.getColumnNumber(context.content, colorMatch.index),
          },
          snippet: line.trim(),
          severity: 'moderate',
          confidence: ConfidenceLevel.Medium,
          framework: context.framework,
          impact: 0,
          tags: ['wcag-aaa', 'color', 'contrast'],
          context: { suggestedColors },
        });
      }
    }

    return {
      violations,
      passed: violations.length === 0,
    };
  }

  private parseColor(color: string): RGB | null {
    const hexMatch = color.match(/^#([0-9a-fA-F]{3,8})$/);
    if (hexMatch) {
      let hex = hexMatch[1];
      if (hex.length === 3) {
        hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2];
      }
      return {
        r: parseInt(hex.slice(0, 2), 16),
        g: parseInt(hex.slice(2, 4), 16),
        b: parseInt(hex.slice(4, 6), 16),
      };
    }

    const rgbMatch = color.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i);
    if (rgbMatch) {
      return {
        r: parseInt(rgbMatch[1]),
        g: parseInt(rgbMatch[2]),
        b: parseInt(rgbMatch[3]),
      };
    }

    return null;
  }

  private getRelativeLuminance({ r, g, b }: RGB): number {
    const [rs, gs, bs] = [r, g, b].map(c => {
      const s = c / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
  }

  private getContrastRatio(fg: RGB, bg: RGB): number {
    const l1 = this.getRelativeLuminance(fg);
    const l2 = this.getRelativeLuminance(bg);
    const lighter = Math.max(l1, l2);
    const darker = Math.min(l1, l2);
    return (lighter + 0.05) / (darker + 0.05);
  }

  private isLargeText(line: string): boolean {
    const fontSizeMatch = line.match(/font-size\s*:\s*(\d+)/i);
    if (fontSizeMatch) {
      const size = parseInt(fontSizeMatch[1]);
      return size >= 18;
    }
    const fontWeightMatch = line.match(/font-weight\s*:\s*(bold|[5-9]\d{2})/i);
    if (fontWeightMatch) return true;
    return false;
  }

  private meetsAAARequirements(ratio: number, largeText: boolean): boolean {
    return largeText ? ratio >= 4.5 : ratio >= 7;
  }

  private suggestAccessibleColors(fg: RGB, bg: RGB, largeText: boolean): { foreground: string; background: string } {
    const MIN_RATIO = largeText ? 4.5 : 7;

    if (this.getContrastRatio({ r: 0, g: 0, b: 0 }, bg) >= MIN_RATIO) {
      return { foreground: '#000000', background: this.toHex(bg) };
    }

    if (this.getContrastRatio({ r: 255, g: 255, b: 255 }, bg) >= MIN_RATIO) {
      return { foreground: '#ffffff', background: this.toHex(bg) };
    }

    return {
      foreground: this.toHex(fg),
      background: bg.r > 128 ? '#ffffff' : '#000000',
    };
  }

  private toHex({ r, g, b }: RGB): string {
    return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
  }

  private getLineNumber(content: string, index: number): number {
    return content.slice(0, index).split('\n').length;
  }

  private getColumnNumber(content: string, index: number): number {
    const lastNewline = content.lastIndexOf('\n', index);
    return index - lastNewline;
  }
}

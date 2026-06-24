import type { Codemod, CodemodResult, AccessibilityViolation } from '@tpt-accessfix/shared';
import { ConfidenceLevel } from '@tpt-accessfix/shared';

export class ContrastCodemod implements Codemod {
  id = 'codemod-contrast';
  name = 'Fix color contrast issues';
  description = 'Updates color values to meet WCAG AA contrast requirements';
  ruleIds = ['color-contrast'];
  confidence = ConfidenceLevel.Medium;
  risk = 'caution' as const;

  apply(file: string, content: string, violation: AccessibilityViolation): CodemodResult {
    try {
      const suggestedColors = violation.context?.suggestedColors as {
        foreground: string;
        background: string;
      } | undefined;

      if (!suggestedColors) {
        return { success: true, modified: false };
      }

      const snippet = violation.snippet;
      if (!snippet) {
        return { success: true, modified: false };
      }

      let resultContent = content;

      // Replace color values in the snippet
      const colorRegex = /color\s*:\s*#[0-9a-fA-F]{3,6}/gi;
      const bgRegex = /background(?:-color)?\s*:\s*#[0-9a-fA-F]{3,6}/gi;

      if (colorRegex.test(snippet)) {
        const newSnippet = snippet.replace(colorRegex, `color: ${suggestedColors.foreground}`);
        if (resultContent.includes(snippet)) {
          resultContent = resultContent.replace(snippet, newSnippet);
        }
      }

      if (bgRegex.test(snippet)) {
        const newSnippet = resultContent.includes(snippet)
          ? snippet.replace(bgRegex, `background-color: ${suggestedColors.background}`)
          : snippet;
        if (resultContent.includes(snippet)) {
          resultContent = resultContent.replace(snippet, newSnippet);
        }
      }

      const modified = resultContent !== content;

      return {
        success: true,
        modified,
        content: modified ? resultContent : undefined,
        patches: modified ? [{
          type: 'replace',
          nodeType: 'CSSDeclaration',
          path: file,
          startOffset: 0,
          endOffset: 0,
          newContent: `color: ${suggestedColors.foreground}; background-color: ${suggestedColors.background}`,
        }] : undefined,
      };
    } catch (error) {
      return {
        success: false,
        modified: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }
}

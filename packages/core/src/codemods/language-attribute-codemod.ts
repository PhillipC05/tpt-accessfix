import type { Codemod, CodemodResult, AccessibilityViolation } from '@tpt-accessfix/shared';
import { ConfidenceLevel } from '@tpt-accessfix/shared';

export class LanguageAttributeCodemod implements Codemod {
  id = 'codemod-language-attribute';
  name = 'Add lang attribute to HTML';
  description = 'Adds lang attribute to the html element';
  ruleIds = ['language-attribute'];
  confidence = ConfidenceLevel.High;
  risk = 'safe' as const;

  apply(file: string, content: string, violation: AccessibilityViolation): CodemodResult {
    try {
      const lang = (violation.context?.language as string) || 'en';

      const htmlMatch = content.match(/<html\b([^>]*)>/i);
      if (!htmlMatch) {
        return { success: true, modified: false };
      }

      const htmlTag = htmlMatch[0];
      const attrs = htmlMatch[1];

      // Check if lang already exists
      if (/lang\s*=/i.test(attrs)) {
        return { success: true, modified: false };
      }

      // Add lang attribute
      const newHtmlTag = htmlTag.replace(/^<html/i, `<html lang="${lang}"`);
      const resultContent = content.replace(htmlTag, newHtmlTag);

      return {
        success: true,
        modified: true,
        content: resultContent,
        patches: [{
          type: 'insert',
          nodeType: 'html',
          path: file,
          startOffset: 0,
          endOffset: 0,
          newContent: `lang="${lang}"`,
        }],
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
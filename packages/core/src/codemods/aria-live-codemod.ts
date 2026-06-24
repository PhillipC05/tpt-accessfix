import type { Codemod, CodemodResult, AccessibilityViolation } from '@tpt-accessfix/shared';
import { ConfidenceLevel } from '@tpt-accessfix/shared';

export class AriaLiveCodemod implements Codemod {
  id = 'codemod-aria-live';
  name = 'Add aria-live regions for dynamic content';
  description = 'Adds aria-live attributes to containers with dynamic content updates';
  ruleIds = ['aria-roles'];
  confidence = ConfidenceLevel.Medium;
  risk = 'caution' as const;

  apply(file: string, content: string, violation: AccessibilityViolation): CodemodResult {
    try {
      const snippet = violation.snippet;
      if (!snippet) {
        return { success: true, modified: false };
      }

      // Look for elements that might contain dynamic content
      const dynamicPatterns = [
        /className\s*=\s*["'][^"']*(?:status|alert|notification|message|error|success|loading)[^"']*["']/i,
        /id\s*=\s*["'][^"']*(?:status|alert|notification|message|error|success|loading)[^"']*["']/i,
      ];

      let resultContent = content;
      let modified = false;

      for (const pattern of dynamicPatterns) {
        if (pattern.test(snippet) && !/aria-live\s*=/.test(snippet)) {
          // Add aria-live="polite" to the element
          const openTagMatch = snippet.match(/^<(\w+)([^>]*)>/i);
          if (openTagMatch) {
            const tag = openTagMatch[0];
            const newTag = tag.replace(/>$/, ' aria-live="polite">');
            resultContent = resultContent.replace(tag, newTag);
            modified = true;
            break;
          }
        }
      }

      return {
        success: true,
        modified,
        content: modified ? resultContent : undefined,
        patches: modified ? [{
          type: 'insert',
          nodeType: 'HTMLAttribute',
          path: file,
          startOffset: 0,
          endOffset: 0,
          newContent: 'aria-live="polite"',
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

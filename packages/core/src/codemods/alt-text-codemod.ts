import type { Codemod, CodemodResult, AccessibilityViolation } from '@tpt-accessfix/shared';
import { ConfidenceLevel } from '@tpt-accessfix/shared';

export class AltTextCodemod implements Codemod {
  id = 'codemod-alt-text';
  name = 'Add alt text to images';
  description = 'Automatically adds alt attributes to img tags based on context';
  ruleIds = ['alt-text'];
  confidence = ConfidenceLevel.High;
  risk = 'safe' as const;

  apply(file: string, content: string, violation: AccessibilityViolation): CodemodResult {
    try {
      const nearbyText = violation.context?.nearbyText as string | undefined;
      const altValue = nearbyText || '';

      // Find the img tag and add alt
      const imgRegex = /<img\s([^>]*)>/gi;
      let match;
      let modified = false;
      let resultContent = content;

      while ((match = imgRegex.exec(resultContent)) !== null) {
        const imgTag = match[0];
        const attrs = match[1];

        // Skip if alt already exists
        if (/alt\s*=/i.test(attrs)) continue;

        const newImgTag = imgTag.replace(/^<img\s/i, `<img alt="${altValue}" `);
        resultContent = resultContent.replace(imgTag, newImgTag);
        modified = true;
        break; // Only fix one at a time per violation
      }

      return {
        success: true,
        modified,
        content: modified ? resultContent : undefined,
        patches: modified ? [{
          type: 'replace',
          nodeType: 'img',
          path: file,
          startOffset: 0,
          endOffset: 0,
          newContent: `alt="${altValue}"`,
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
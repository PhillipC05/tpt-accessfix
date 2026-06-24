import type { Codemod, CodemodResult, AccessibilityViolation } from '@tpt-accessfix/shared';
import { ConfidenceLevel } from '@tpt-accessfix/shared';

export class SkipLinkCodemod implements Codemod {
  id = 'codemod-skip-link';
  name = 'Add skip navigation link';
  description = 'Inserts a skip navigation link before the main content';
  ruleIds = ['skip-navigation'];
  confidence = ConfidenceLevel.High;
  risk = 'safe' as const;

  apply(file: string, content: string, _violation: AccessibilityViolation): CodemodResult {
    try {
      const skipLink = '<a href="#main-content" class="skip-link">Skip to main content</a>';
      const skipLinkStyle = `
<style>
.skip-link {
  position: absolute;
  left: -9999px;
  z-index: 999;
  padding: 1em;
  background: #000;
  color: #fff;
  text-decoration: none;
}
.skip-link:focus {
  left: 50%;
  transform: translateX(-50%);
}
</style>`;

      // Find the body tag and insert skip link
      const bodyMatch = content.match(/<body[^>]*>/i);
      if (bodyMatch) {
        const insertPoint = content.indexOf(bodyMatch[0]) + bodyMatch[0].length;
        const resultContent = content.slice(0, insertPoint) +
          '\n' + skipLinkStyle + '\n' + skipLink + '\n' +
          content.slice(insertPoint);

        return {
          success: true,
          modified: true,
          content: resultContent,
          patches: [{
            type: 'insert',
            nodeType: 'a',
            path: file,
            startOffset: insertPoint,
            endOffset: insertPoint,
            newContent: skipLink,
          }],
        };
      }

      // If no body tag, try finding <main> or role="main"
      const mainMatch = content.match(/<(?:main|div[^>]*role\s*=\s*["']main["'])[^>]*>/i);
      if (mainMatch) {
        const insertPoint = content.indexOf(mainMatch[0]);
        const resultContent = content.slice(0, insertPoint) +
          skipLink + '\n' +
          content.slice(insertPoint);

        return {
          success: true,
          modified: true,
          content: resultContent,
          patches: [{
            type: 'insert',
            nodeType: 'a',
            path: file,
            startOffset: insertPoint,
            endOffset: insertPoint,
            newContent: skipLink,
          }],
        };
      }

      return { success: true, modified: false };
    } catch (error) {
      return {
        success: false,
        modified: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }
}

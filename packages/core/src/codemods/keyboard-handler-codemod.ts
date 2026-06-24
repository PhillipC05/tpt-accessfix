import type { Codemod, CodemodResult, AccessibilityViolation } from '@tpt-accessfix/shared';
import { ConfidenceLevel } from '@tpt-accessfix/shared';

export class KeyboardHandlerCodemod implements Codemod {
  id = 'codemod-keyboard-handler';
  name = 'Add keyboard event handlers';
  description = 'Adds onKeyDown handlers to elements with onClick handlers';
  ruleIds = ['keyboard-support'];
  confidence = ConfidenceLevel.Medium;
  risk = 'caution' as const;

  apply(file: string, content: string, violation: AccessibilityViolation): CodemodResult {
    try {
      const snippet = violation.snippet;
      if (!snippet) {
        return { success: true, modified: false };
      }

      // Find onClick handler
      const onClickMatch = snippet.match(/onClick\s*=\s*\{([^}]+)\}/);
      if (!onClickMatch) {
        return { success: true, modified: false };
      }

      const handler = onClickMatch[1].trim();
      const keyHandler = `onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { ${handler}; } }}`;

      // Replace the snippet in the content
      if (content.includes(snippet)) {
        const newSnippet = snippet.replace(
          /onClick\s*=\s*\{([^}]+)\}/,
          `onClick={${handler}} ${keyHandler}`,
        );
        const resultContent = content.replace(snippet, newSnippet);

        return {
          success: true,
          modified: true,
          content: resultContent,
          patches: [{
            type: 'insert',
            nodeType: 'JSXAttribute',
            path: file,
            startOffset: 0,
            endOffset: 0,
            newContent: keyHandler,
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
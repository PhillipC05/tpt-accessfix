import type { Codemod, CodemodResult, AccessibilityViolation } from '@tpt-accessfix/shared';
import { ConfidenceLevel } from '@tpt-accessfix/shared';

export class HeadingCodemod implements Codemod {
  id = 'codemod-heading';
  name = 'Fix heading hierarchy';
  description = 'Corrects skipped heading levels to maintain proper hierarchy';
  ruleIds = ['heading-hierarchy'];
  confidence = ConfidenceLevel.High;
  risk = 'safe' as const;

  apply(file: string, content: string, violation: AccessibilityViolation): CodemodResult {
    try {
      const snippet = violation.snippet;
      if (!snippet) {
        return { success: true, modified: false };
      }

      // Extract the current heading level from the violation
      const headingMatch = snippet.match(/<h(\d)/i);
      if (!headingMatch) {
        return { success: true, modified: false };
      }

      const currentLevel = parseInt(headingMatch[1]);

      // Find the expected level from the description
      // Description format: "Skipped heading level: h1 to h3"
      const expectedMatch = violation.description.match(/h(\d)\s+to\s+h(\d)/i);
      if (!expectedMatch) {
        return { success: true, modified: false };
      }

      const previousLevel = parseInt(expectedMatch[1]);
      // Expected level is one more than the previous level
      const expectedLevel = Math.min(previousLevel + 1, 6);

      // Replace the heading tag
      const newSnippet = snippet
        .replace(new RegExp(`<h${currentLevel}`, 'i'), `<h${expectedLevel}`)
        .replace(new RegExp(`</h${currentLevel}>`, 'i'), `</h${expectedLevel}>`);

      if (content.includes(snippet)) {
        const resultContent = content.replace(snippet, newSnippet);
        return {
          success: true,
          modified: true,
          content: resultContent,
          patches: [{
            type: 'replace',
            nodeType: `h${currentLevel}`,
            path: file,
            startOffset: 0,
            endOffset: 0,
            newContent: `<h${expectedLevel}>`,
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

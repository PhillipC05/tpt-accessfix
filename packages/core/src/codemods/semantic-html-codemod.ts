import type { Codemod, CodemodResult, AccessibilityViolation } from '@tpt-accessfix/shared';
import { ConfidenceLevel } from '@tpt-accessfix/shared';

export class SemanticHtmlCodemod implements Codemod {
  id = 'codemod-semantic-html';
  name = 'Replace div with semantic HTML';
  description = 'Replaces non-semantic div elements with appropriate semantic HTML5 elements';
  ruleIds = ['semantic-html'];
  confidence = ConfidenceLevel.High;
  risk = 'safe' as const;

  apply(file: string, content: string, violation: AccessibilityViolation): CodemodResult {
    try {
      const suggestedTag = violation.context?.suggestedTag as string;
      if (!suggestedTag) {
        return { success: true, modified: false };
      }

      const violatingDiv = violation.snippet;
      if (!violatingDiv) {
        return { success: true, modified: false };
      }

      const openingTag = violatingDiv.match(/<div([^>]*)>/i);
      if (!openingTag) {
        return { success: true, modified: false };
      }

      const attrs = openingTag[1];
      const newOpening = `<${suggestedTag}${attrs}>`;

      let resultContent = content;
      // Replace the div with the semantic tag
      resultContent = resultContent.replace(violatingDiv, newOpening);

      // Find matching closing div (simple heuristic)
      const openCount = (resultContent.match(new RegExp(`<${suggestedTag}[^>]*>`, 'g')) || []).length;
      const closeCount = (resultContent.match(/<\/div>/g) || []).length;

      if (openCount > 0 && closeCount > 0) {
        const lastOpeningIndex = resultContent.lastIndexOf(newOpening);
        const afterOpening = resultContent.slice(lastOpeningIndex);
        const closeMatch = afterOpening.match(/<\/div>/);
        if (closeMatch) {
          const closeIndex = lastOpeningIndex + closeMatch.index!;
          resultContent =
            resultContent.slice(0, closeIndex) +
            `</${suggestedTag}>` +
            resultContent.slice(closeIndex + 6);
        }
      }

      return {
        success: true,
        modified: true,
        content: resultContent,
        patches: [{
          type: 'replace',
          nodeType: 'div',
          path: file,
          startOffset: 0,
          endOffset: 0,
          newContent: `<${suggestedTag}>`,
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
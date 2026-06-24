import type { Codemod, CodemodResult, AccessibilityViolation } from '@tpt-accessfix/shared';
import { ConfidenceLevel } from '@tpt-accessfix/shared';

export class FormLabelCodemod implements Codemod {
  id = 'codemod-form-label';
  name = 'Add form labels';
  description = 'Adds label elements to form inputs missing labels';
  ruleIds = ['form-labels'];
  confidence = ConfidenceLevel.High;
  risk = 'safe' as const;

  apply(file: string, content: string, violation: AccessibilityViolation): CodemodResult {
    try {
      const fieldName = (violation.context?.fieldName as string) || 'input';
      const inputTag = violation.snippet;

      if (!inputTag) {
        return { success: true, modified: false };
      }

      // Check if input already has an id, if not add one
      const idMatch = inputTag.match(/id\s*=\s*["']([^"']*)["']/i);
      const inputId = idMatch ? idMatch[1] : fieldName.toLowerCase().replace(/\s+/g, '-');

      let resultContent = content;
      let modified = false;

      if (!idMatch) {
        // Add id to the input
        const newInput = inputTag.replace(/^<input/i, `<input id="${inputId}"`);
        resultContent = resultContent.replace(inputTag, newInput);
        modified = true;
      }

      // Check if there's already a label for this input
      const labelCheck = new RegExp(`<label[^>]*for\\s*=\\s*["']${inputId}["']`, 'i');
      if (!labelCheck.test(resultContent)) {
        // Add label before the input
        const label = `<label htmlFor="${inputId}">${fieldName}</label>\n`;
        const inputIndex = resultContent.indexOf(resultContent.includes(inputId) ? `id="${inputId}"` : inputTag);

        if (inputIndex !== -1) {
          // Find the start of the line containing this input
          const lineStart = resultContent.lastIndexOf('\n', inputIndex);
          resultContent =
            resultContent.slice(0, lineStart + 1) +
            label +
            resultContent.slice(lineStart + 1);
          modified = true;
        }
      }

      return {
        success: true,
        modified,
        content: modified ? resultContent : undefined,
        patches: modified ? [{
          type: 'insert',
          nodeType: 'label',
          path: file,
          startOffset: 0,
          endOffset: 0,
          newContent: `<label htmlFor="${inputId}">${fieldName}</label>`,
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
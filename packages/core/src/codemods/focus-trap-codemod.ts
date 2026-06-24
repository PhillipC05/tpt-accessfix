import type { Codemod, CodemodResult, AccessibilityViolation } from '@tpt-accessfix/shared';
import { ConfidenceLevel } from '@tpt-accessfix/shared';

export class FocusTrapCodemod implements Codemod {
  id = 'codemod-focus-trap';
  name = 'Add focus trap for modals and dropdowns';
  description = 'Adds focus trap implementation for modal and dropdown components';
  ruleIds = ['keyboard-support', 'aria-roles'];
  confidence = ConfidenceLevel.Medium;
  risk = 'caution' as const;

  apply(file: string, content: string, violation: AccessibilityViolation): CodemodResult {
    try {
      const snippet = violation.snippet;
      if (!snippet) {
        return { success: true, modified: false };
      }

      // Check if this is a modal or dialog element
      const isModal = /role\s*=\s*["']dialog["']/i.test(snippet) ||
        /className\s*=\s*["'][^"']*(?:modal|dialog|overlay)[^"']*["']/i.test(snippet);

      if (!isModal) {
        return { success: true, modified: false };
      }

      // Check if focus trap is already implemented
      if (/useFocusTrap|FocusTrap|trapRef/.test(content)) {
        return { success: true, modified: false };
      }

      // Add focus trap import and hook usage
      const importStatement = "import { useFocusTrap } from '@tpt-accessfix/component-library';";

      let resultContent = content;

      // Add import if not present
      if (!resultContent.includes(importStatement)) {
        const firstImport = resultContent.match(/^import\s/m);
        if (firstImport) {
          const insertPoint = resultContent.indexOf(firstImport[0]);
          resultContent = resultContent.slice(0, insertPoint) +
            importStatement + '\n' +
            resultContent.slice(insertPoint);
        }
      }

      // Add ref to the modal element
      const modalTagMatch = resultContent.match(/<div([^>]*)role\s*=\s*["']dialog["']/i);
      if (modalTagMatch) {
        const tag = modalTagMatch[0];
        if (!tag.includes('ref=')) {
          const newTag = tag.replace(/<div/, '<div ref={trapRef}');
          resultContent = resultContent.replace(tag, newTag);
        }
      }

      return {
        success: true,
        modified: resultContent !== content,
        content: resultContent !== content ? resultContent : undefined,
        patches: resultContent !== content ? [{
          type: 'insert',
          nodeType: 'JSXAttribute',
          path: file,
          startOffset: 0,
          endOffset: 0,
          newContent: 'ref={trapRef}',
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

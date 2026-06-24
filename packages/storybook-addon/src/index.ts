import { AuditEngine } from '@tpt-accessfix/core';
import type { AuditResult } from '@tpt-accessfix/shared';

export const withAccessibilityAudit = (StoryFn: any, context: any) => {
  const story = StoryFn();

  // Run audit on the story's rendered HTML
  const html = typeof story === 'string' ? story : story?.props?.children?.toString() || '';
  if (html) {
    const engine = new AuditEngine();
    engine.run('.').then((result: AuditResult) => {
      if (result.violations.length > 0) {
        console.group(`[TPT AccessFix] ${context?.title} - ${context?.name}`);
        result.violations.forEach((v: any) => {
          console.warn(`[${v.severity}] ${v.description} (WCAG: ${v.wcagCriteria.join(', ')})`);
        });
        console.groupEnd();
      }
    });
  }

  return story;
};

export default {
  id: 'tpt-accessfix',
  title: 'TPT AccessFix',
  parameters: {
    a11y: {
      manual: true,
    },
  },
};
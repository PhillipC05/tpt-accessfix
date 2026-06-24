/// <reference types="chrome" />

let activeAudits = new Map<string, any>();

chrome.runtime.onInstalled.addListener(() => {
  console.log('TPT AccessFix extension installed');
});

chrome.runtime.onMessage.addListener((message: { type: string; tabId?: number; violationId?: string }, _sender: chrome.runtime.MessageSender, sendResponse: (response: unknown) => void) => {
  switch (message.type) {
    case 'RUN_AUDIT':
      handleAudit(message.tabId, sendResponse);
      return true;
    case 'APPLY_FIX':
      handleApplyFix(message.tabId, message.violationId, sendResponse);
      return true;
    case 'GET_RESULTS':
      sendResponse({ results: Array.from(activeAudits.entries()) });
      return true;
  }
});

async function handleAudit(tabId: number, sendResponse: (response: any) => void) {
  try {
    const results = await chrome.scripting.executeScript({
      target: { tabId },
      func: runAccessibilityAudit,
    });

    const violations = results[0]?.result || [];
    activeAudits.set(String(tabId), violations);
    sendResponse({ success: true, violations });
  } catch (error) {
    sendResponse({ success: false, error: String(error) });
  }
}

async function handleApplyFix(tabId: number, violationId: string, sendResponse: (response: any) => void) {
  try {
    await chrome.scripting.executeScript({
      target: { tabId },
      func: applyAccessibilityFix,
      args: [violationId],
    });
    sendResponse({ success: true });
  } catch (error) {
    sendResponse({ success: false, error: String(error) });
  }
}

function runAccessibilityAudit() {
  const violations: any[] = [];

  // Check images
  document.querySelectorAll('img:not([alt])').forEach(img => {
    violations.push({
      ruleId: 'alt-text',
      description: 'Image missing alt text',
      severity: 'critical',
      selector: getCssSelector(img),
      tag: img.outerHTML.slice(0, 100),
      confidence: 'high',
    });
  });

  // Check form labels
  document.querySelectorAll('input:not([type="hidden"]):not([type="submit"]):not([aria-label]):not([aria-labelledby])').forEach(input => {
    const id = input.getAttribute('id');
    if (!id || !document.querySelector(`label[for="${id}"]`)) {
      violations.push({
        ruleId: 'form-labels',
        description: 'Form input missing label',
        severity: 'critical',
        selector: getCssSelector(input),
        tag: input.outerHTML.slice(0, 100),
        confidence: 'high',
      });
    }
  });

  // Check heading hierarchy
  let lastLevel = 0;
  document.querySelectorAll('h1,h2,h3,h4,h5,h6').forEach(heading => {
    const level = parseInt(heading.tagName[1]);
    if (level > lastLevel + 1 && lastLevel > 0) {
      violations.push({
        ruleId: 'heading-hierarchy',
        description: `Skipped heading level from h${lastLevel} to h${level}`,
        severity: 'moderate',
        selector: getCssSelector(heading),
        tag: heading.outerHTML.slice(0, 100),
        confidence: 'high',
      });
    }
    lastLevel = level;
  });

  // Check lang attribute
  if (!document.documentElement.getAttribute('lang') && !document.documentElement.getAttribute('xml:lang')) {
    violations.push({
      ruleId: 'language-attribute',
      description: 'HTML element missing lang attribute',
      severity: 'critical',
      selector: 'html',
      tag: '<html>',
      confidence: 'high',
    });
  }

  // Check ARIA roles
  document.querySelectorAll('[onclick]:not([role])').forEach(el => {
    if (['div', 'span', 'p', 'a'].includes(el.tagName.toLowerCase())) {
      violations.push({
        ruleId: 'aria-roles',
        description: 'Interactive element missing ARIA role',
        severity: 'serious',
        selector: getCssSelector(el),
        tag: el.outerHTML.slice(0, 100),
        confidence: 'medium',
        context: { suggestedRole: 'button' },
      });
    }
  });

  return violations;
}

function applyAccessibilityFix(violationId: string) {
  // Placeholder for runtime fix application
  console.log('Applying fix for:', violationId);
}

function getCssSelector(element: Element): string {
  if (element.id) return `#${element.id}`;
  const path: string[] = [];
  let current: Element | null = element;
  while (current && current !== document.body) {
    let selector = current.tagName.toLowerCase();
    if (current.id) {
      path.unshift(`#${current.id}`);
      break;
    }
    const parent = current.parentElement;
    if (parent) {
      const siblings = Array.from(parent.children).filter(
        s => s.tagName === current!.tagName,
      );
      if (siblings.length > 1) {
        selector += `:nth-child(${Array.from(parent.children).indexOf(current) + 1})`;
      }
    }
    path.unshift(selector);
    current = current.parentElement;
  }
  return path.join(' > ');
}
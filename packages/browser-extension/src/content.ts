// Content script for TPT AccessFix Browser Extension
// Runs in the context of web pages

interface Violation {
  ruleId: string;
  description: string;
  severity: string;
  selector: string;
  tag: string;
  confidence: string;
  context?: Record<string, any>;
}

// Listen for messages from the popup or background script
chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.type === 'SCAN_PAGE') {
    const violations = scanPage();
    sendResponse({ violations });
  }
  return true;
});

function scanPage(): Violation[] {
  const violations: Violation[] = [];

  // Check images without alt text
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

  // Check form inputs without labels
  document.querySelectorAll('input:not([type="hidden"]):not([type="submit"]):not([type="button"]):not([type="reset"]):not([aria-label]):not([aria-labelledby])').forEach(input => {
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
  if (!document.documentElement.getAttribute('lang')) {
    violations.push({
      ruleId: 'language-attribute',
      description: 'HTML element missing lang attribute',
      severity: 'critical',
      selector: 'html',
      tag: '<html>',
      confidence: 'high',
    });
  }

  // Check ARIA roles on clickable elements
  document.querySelectorAll('[onclick]:not([role])').forEach(el => {
    const tagName = el.tagName.toLowerCase();
    if (['div', 'span', 'p', 'a'].includes(tagName)) {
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

  // Check color contrast (basic check)
  const elements = document.querySelectorAll('*');
  elements.forEach(el => {
    const style = window.getComputedStyle(el);
    const color = style.color;
    const bgColor = style.backgroundColor;

    if (color && bgColor && bgColor !== 'rgba(0, 0, 0, 0)') {
      const contrast = getContrastRatio(color, bgColor);
      if (contrast < 4.5) {
        violations.push({
          ruleId: 'color-contrast',
          description: `Insufficient color contrast ratio: ${contrast.toFixed(2)}:1`,
          severity: 'serious',
          selector: getCssSelector(el),
          tag: el.tagName.toLowerCase(),
          confidence: 'medium',
        });
      }
    }
  });

  // Check skip navigation
  const hasMain = document.querySelector('main, [role="main"]');
  const hasSkipLink = document.querySelector('a[href="#main"], a[href="#content"], .skip-link, .skip-nav');
  if (hasMain && !hasSkipLink) {
    violations.push({
      ruleId: 'skip-navigation',
      description: 'Missing skip navigation link',
      severity: 'serious',
      selector: 'body',
      tag: '<body>',
      confidence: 'high',
    });
  }

  return violations;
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

function getContrastRatio(color1: string, color2: string): number {
  const rgb1 = parseColor(color1);
  const rgb2 = parseColor(color2);

  if (!rgb1 || !rgb2) return 7;

  const l1 = getRelativeLuminance(rgb1);
  const l2 = getRelativeLuminance(rgb2);

  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);

  return (lighter + 0.05) / (darker + 0.05);
}

function parseColor(color: string): { r: number; g: number; b: number } | null {
  const match = color.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/);
  if (match) {
    return {
      r: parseInt(match[1]),
      g: parseInt(match[2]),
      b: parseInt(match[3]),
    };
  }
  return null;
}

function getRelativeLuminance({ r, g, b }: { r: number; g: number; b: number }): number {
  const [rs, gs, bs] = [r, g, b].map(c => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

// Highlight element on hover
let highlightedElement: Element | null = null;

document.addEventListener('mouseover', (e) => {
  if (highlightedElement) {
    (highlightedElement as HTMLElement).style.outline = '';
  }
  const target = e.target as HTMLElement;
  if (target && target !== document.body && target !== document.documentElement) {
    target.style.outline = '2px solid #ff6b6b';
    highlightedElement = target;
  }
});

document.addEventListener('mouseout', () => {
  if (highlightedElement) {
    (highlightedElement as HTMLElement).style.outline = '';
    highlightedElement = null;
  }
});

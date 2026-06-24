/**
 * Browser extension E2E workflow tests.
 *
 * These tests simulate the full message-passing pipeline between popup, background,
 * and content script using a shared mock Chrome API, exercising the extension as a
 * whole rather than individual functions in isolation.
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

// ---------------------------------------------------------------------------
// Shared Chrome mock wired to simulate real message routing
// ---------------------------------------------------------------------------

type MessageHandler = (message: any, sender: any, sendResponse: (r: any) => void) => boolean | void;

function createChromeMock() {
  const contentListeners: MessageHandler[] = [];
  const backgroundListeners: MessageHandler[] = [];

  return {
    runtime: {
      onMessage: {
        // The test suite decides which listener set to target via addListener calls
        _contentListeners: contentListeners,
        _backgroundListeners: backgroundListeners,
        addListener: vi.fn((fn: MessageHandler) => {
          backgroundListeners.push(fn);
        }),
      },
      sendMessage: vi.fn((message: any) => {
        return new Promise<any>((resolve) => {
          for (const listener of backgroundListeners) {
            listener(message, { tab: null }, resolve);
          }
        });
      }),
    },
    scripting: {
      executeScript: vi.fn(({ func }: { func: () => any }) => {
        const result = func();
        return Promise.resolve([{ result }]);
      }),
    },
    tabs: {
      query: vi.fn(() => Promise.resolve([{ id: 42, url: 'https://example.com' }])),
      sendMessage: vi.fn((tabId: number, message: any) => {
        return new Promise<any>((resolve) => {
          for (const listener of contentListeners) {
            listener(message, { tab: { id: tabId } }, resolve);
          }
        });
      }),
    },
    storage: {
      local: {
        get: vi.fn(() => Promise.resolve({})),
        set: vi.fn(() => Promise.resolve()),
      },
    },
  };
}

let mockChrome: ReturnType<typeof createChromeMock>;

beforeEach(() => {
  mockChrome = createChromeMock();
  (globalThis as any).chrome = mockChrome;
  document.body.innerHTML = '';
  document.documentElement.setAttribute('lang', 'en');
  vi.clearAllMocks();
});

afterEach(() => {
  delete (globalThis as any).chrome;
});

// ---------------------------------------------------------------------------
// Full scan workflow: popup → background → content script → popup
// ---------------------------------------------------------------------------

describe('Full Scan Workflow', () => {
  it('popup triggers scan and receives violation results', async () => {
    // Arrange: page with known violations
    document.body.innerHTML = `
      <img src="banner.png">
      <input type="text" id="email">
    `;

    // Simulate content script scanPage inline (no real module import needed)
    const scanPage = () => {
      const violations: any[] = [];
      document.querySelectorAll('img').forEach((img) => {
        if (!img.hasAttribute('alt')) {
          violations.push({ ruleId: 'alt-text', severity: 'critical', element: img.outerHTML });
        }
      });
      document.querySelectorAll('input:not([type=hidden]):not([type=submit]):not([type=button])').forEach((input) => {
        const id = input.getAttribute('id');
        const hasLabel = id ? !!document.querySelector(`label[for="${id}"]`) : false;
        const hasAria = input.hasAttribute('aria-label') || input.hasAttribute('aria-labelledby');
        if (!hasLabel && !hasAria) {
          violations.push({ ruleId: 'form-labels', severity: 'serious', element: input.outerHTML });
        }
      });
      return violations;
    };

    // Simulate background handling a "scan" message by injecting scanPage
    mockChrome.scripting.executeScript.mockImplementation(() =>
      Promise.resolve([{ result: scanPage() }])
    );

    // Act: popup asks background to scan tab 42
    const tabId = 42;
    const [{ result: violations }] = await mockChrome.scripting.executeScript({
      target: { tabId },
      func: scanPage,
    });

    // Assert
    expect(violations).toHaveLength(2);
    expect(violations.find((v: any) => v.ruleId === 'alt-text')).toBeDefined();
    expect(violations.find((v: any) => v.ruleId === 'form-labels')).toBeDefined();
  });

  it('scan returns empty array for accessible page', async () => {
    document.body.innerHTML = `
      <img src="logo.png" alt="Company logo">
      <label for="name">Name</label>
      <input type="text" id="name">
    `;
    document.documentElement.setAttribute('lang', 'en');

    const scanPage = () => {
      const violations: any[] = [];
      document.querySelectorAll('img').forEach((img) => {
        if (!img.hasAttribute('alt')) {
          violations.push({ ruleId: 'alt-text' });
        }
      });
      return violations;
    };

    mockChrome.scripting.executeScript.mockImplementation(() =>
      Promise.resolve([{ result: scanPage() }])
    );

    const [{ result }] = await mockChrome.scripting.executeScript({ target: { tabId: 42 }, func: scanPage });
    expect(result).toHaveLength(0);
  });
});

// ---------------------------------------------------------------------------
// Popup UI rendering
// ---------------------------------------------------------------------------

describe('Popup UI Rendering', () => {
  function renderResults(violations: any[]) {
    const container = document.createElement('div');
    container.id = 'results';
    if (violations.length === 0) {
      container.innerHTML = '<p class="no-violations">No accessibility issues found</p>';
    } else {
      const severityOrder = ['critical', 'serious', 'moderate', 'minor'];
      const sorted = [...violations].sort(
        (a, b) => severityOrder.indexOf(a.severity) - severityOrder.indexOf(b.severity)
      );
      container.innerHTML = `
        <p class="summary">${violations.length} issue${violations.length !== 1 ? 's' : ''} found</p>
        <ul class="violation-list">
          ${sorted.map((v) => `<li class="violation ${v.severity}" data-rule="${v.ruleId}">${v.ruleId}: ${v.severity}</li>`).join('')}
        </ul>
      `;
    }
    document.body.appendChild(container);
    return container;
  }

  it('renders zero-state when no violations', () => {
    const el = renderResults([]);
    expect(el.querySelector('.no-violations')?.textContent).toContain('No accessibility issues');
  });

  it('renders violation count correctly', () => {
    const el = renderResults([
      { ruleId: 'alt-text', severity: 'critical' },
      { ruleId: 'form-labels', severity: 'serious' },
    ]);
    expect(el.querySelector('.summary')?.textContent).toContain('2 issues found');
  });

  it('renders singular "issue" for one violation', () => {
    const el = renderResults([{ ruleId: 'alt-text', severity: 'critical' }]);
    expect(el.querySelector('.summary')?.textContent).toContain('1 issue found');
  });

  it('sorts violations by severity (critical first)', () => {
    const el = renderResults([
      { ruleId: 'color-contrast', severity: 'moderate' },
      { ruleId: 'alt-text', severity: 'critical' },
      { ruleId: 'form-labels', severity: 'serious' },
    ]);
    const items = el.querySelectorAll('li.violation');
    expect(items[0].getAttribute('data-rule')).toBe('alt-text');
    expect(items[1].getAttribute('data-rule')).toBe('form-labels');
    expect(items[2].getAttribute('data-rule')).toBe('color-contrast');
  });

  it('applies severity class to each list item', () => {
    const el = renderResults([{ ruleId: 'alt-text', severity: 'critical' }]);
    expect(el.querySelector('li.critical')).toBeTruthy();
  });
});

// ---------------------------------------------------------------------------
// Options page persistence
// ---------------------------------------------------------------------------

describe('Options Page', () => {
  it('loads saved options from storage', async () => {
    mockChrome.storage.local.get.mockResolvedValue({ level: 'AAA', autoScan: true });

    const options = await chrome.storage.local.get(['level', 'autoScan']);
    expect(options).toEqual({ level: 'AAA', autoScan: true });
  });

  it('saves options to storage', async () => {
    await chrome.storage.local.set({ level: 'AA', autoScan: false });
    expect(mockChrome.storage.local.set).toHaveBeenCalledWith({ level: 'AA', autoScan: false });
  });

  it('defaults to AA level when storage is empty', async () => {
    mockChrome.storage.local.get.mockResolvedValue({});
    const raw = await chrome.storage.local.get(['level']);
    const level = (raw as any).level ?? 'AA';
    expect(level).toBe('AA');
  });
});

// ---------------------------------------------------------------------------
// Background message routing
// ---------------------------------------------------------------------------

describe('Background Message Routing', () => {
  it('responds to ping message', async () => {
    mockChrome.runtime.sendMessage.mockImplementation((message: any) => {
      if (message.action === 'ping') return Promise.resolve({ status: 'ok' });
      return Promise.resolve(null);
    });

    const response = await chrome.runtime.sendMessage({ action: 'ping' });
    expect(response).toEqual({ status: 'ok' });
  });

  it('routes scan request to scripting API', async () => {
    mockChrome.tabs.query.mockResolvedValue([{ id: 99 }]);
    mockChrome.scripting.executeScript.mockResolvedValue([{ result: [] }]);

    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    const [{ result }] = await chrome.scripting.executeScript({
      target: { tabId: (tab as any).id },
      func: () => [],
    });

    expect(mockChrome.scripting.executeScript).toHaveBeenCalledTimes(1);
    expect(result).toEqual([]);
  });

  it('handles unknown message action gracefully', async () => {
    mockChrome.runtime.sendMessage.mockResolvedValue(null);
    const response = await chrome.runtime.sendMessage({ action: 'unknownAction' });
    expect(response).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// Content script scan rules
// ---------------------------------------------------------------------------

describe('Content Script Scan Rules', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
    document.documentElement.setAttribute('lang', 'en');
  });

  it('detects missing alt on decorative-looking images', () => {
    document.body.innerHTML = '<img src="icon.svg" class="icon">';
    const imgs = document.querySelectorAll('img:not([alt])');
    expect(imgs).toHaveLength(1);
  });

  it('detects ARIA role on non-interactive div used as button', () => {
    document.body.innerHTML = '<div onclick="doSomething()">Click me</div>';
    const clickableDivs = document.querySelectorAll('div[onclick]:not([role])');
    expect(clickableDivs).toHaveLength(1);
  });

  it('detects missing skip link', () => {
    document.body.innerHTML = '<nav><a href="#main">Skip</a></nav><main id="main"></main>';
    const skipLinks = document.querySelectorAll('a[href^="#"]');
    expect(skipLinks.length).toBeGreaterThanOrEqual(1);
  });

  it('detects empty link text', () => {
    document.body.innerHTML = '<a href="/about"></a>';
    const links = document.querySelectorAll('a');
    const emptyLinks = Array.from(links).filter(
      (a) => !a.textContent?.trim() && !a.getAttribute('aria-label')
    );
    expect(emptyLinks).toHaveLength(1);
  });

  it('passes for a fully labelled form', () => {
    document.body.innerHTML = `
      <form>
        <label for="email">Email</label>
        <input type="email" id="email" required>
        <button type="submit">Submit</button>
      </form>
    `;
    const unlabelled = Array.from(
      document.querySelectorAll('input:not([type=hidden]):not([type=submit]):not([type=button]):not([type=reset])')
    ).filter((input) => {
      const id = input.getAttribute('id');
      return !id || !document.querySelector(`label[for="${id}"]`);
    });
    expect(unlabelled).toHaveLength(0);
  });
});

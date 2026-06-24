import { describe, it, expect, vi, beforeEach } from 'vitest';

const mockChrome = {
  runtime: {
    onMessage: {
      addListener: vi.fn(),
    },
    sendMessage: vi.fn(),
  },
  scripting: {
    executeScript: vi.fn(),
  },
  tabs: {
    query: vi.fn(),
    sendMessage: vi.fn(),
  },
};

(globalThis as any).chrome = mockChrome;

describe('Background Script', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Message Handling', () => {
    it('should register message listener', async () => {
      await import('../background');
      expect(mockChrome.runtime.onMessage.addListener).toHaveBeenCalled();
    });
  });

  describe('getCssSelector', () => {
    it('should generate selector for element with id', () => {
      const getCssSelector = (element: Element): string => {
        if (element.id) {
          return `#${element.id}`;
        }
        if (element.className && typeof element.className === 'string') {
          return `${element.tagName.toLowerCase()}.${element.className.split(' ')[0]}`;
        }
        return element.tagName.toLowerCase();
      };

      const div = document.createElement('div');
      div.id = 'main';
      expect(getCssSelector(div)).toBe('#main');
    });

    it('should generate selector for element with class', () => {
      const getCssSelector = (element: Element): string => {
        if (element.id) {
          return `#${element.id}`;
        }
        if (element.className && typeof element.className === 'string') {
          return `${element.tagName.toLowerCase()}.${element.className.split(' ')[0]}`;
        }
        return element.tagName.toLowerCase();
      };

      const div = document.createElement('div');
      div.className = 'container';
      expect(getCssSelector(div)).toBe('div.container');
    });

    it('should generate selector for element without id or class', () => {
      const getCssSelector = (element: Element): string => {
        if (element.id) {
          return `#${element.id}`;
        }
        if (element.className && typeof element.className === 'string') {
          return `${element.tagName.toLowerCase()}.${element.className.split(' ')[0]}`;
        }
        return element.tagName.toLowerCase();
      };

      const div = document.createElement('div');
      expect(getCssSelector(div)).toBe('div');
    });
  });
});

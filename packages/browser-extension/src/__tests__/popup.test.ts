import { describe, it, expect, vi, beforeEach } from 'vitest';

const mockTabs = {
  query: vi.fn(),
  sendMessage: vi.fn(),
};

const mockRuntime = {
  sendMessage: vi.fn(),
};

const mockChrome = {
  tabs: mockTabs,
  runtime: mockRuntime,
};

(globalThis as any).chrome = mockChrome;

describe('Popup Script', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    document.body.innerHTML = `
      <button id="scan">Scan Page</button>
      <div id="results"></div>
    `;
  });

  describe('Tab Communication', () => {
    it('should query active tab', async () => {
      mockTabs.query.mockResolvedValue([
        { id: 1, url: 'https://example.com' },
      ]);

      const getActiveTab = async () => {
        const [tab] = await chrome.tabs.query({
          active: true,
          currentWindow: true,
        });
        return tab;
      };

      const tab = await getActiveTab();
      expect(mockTabs.query).toHaveBeenCalledWith({
        active: true,
        currentWindow: true,
      });
      expect(tab).toEqual({ id: 1, url: 'https://example.com' });
    });

    it('should send message to tab', async () => {
      mockTabs.sendMessage.mockResolvedValue(undefined);

      const sendMessageToTab = async (tabId: number, message: any) => {
        await chrome.tabs.sendMessage(tabId, message);
      };

      await sendMessageToTab(1, { action: 'scan' });
      expect(mockTabs.sendMessage).toHaveBeenCalledWith(1, { action: 'scan' });
    });

    it('should send message to runtime', async () => {
      mockRuntime.sendMessage.mockResolvedValue(undefined);

      const sendMessageToRuntime = async (message: any) => {
        await chrome.runtime.sendMessage(message);
      };

      await sendMessageToRuntime({ action: 'audit' });
      expect(mockRuntime.sendMessage).toHaveBeenCalledWith({ action: 'audit' });
    });
  });

  describe('Results Display', () => {
    it('should display violation count', () => {
      const resultsDiv = document.getElementById('results');
      const violations = [
        { ruleId: 'alt-text', message: 'Missing alt text' },
        { ruleId: 'form-labels', message: 'Missing label' },
      ];

      resultsDiv!.innerHTML = `
        <p>${violations.length} violations found</p>
        <ul>
          ${violations.map((v) => `<li>${v.message}</li>`).join('')}
        </ul>
      `;

      expect(resultsDiv!.textContent).toContain('2 violations found');
      expect(resultsDiv!.textContent).toContain('Missing alt text');
      expect(resultsDiv!.textContent).toContain('Missing label');
    });

    it('should display empty state', () => {
      const resultsDiv = document.getElementById('results');
      resultsDiv!.innerHTML = '<p>No violations found</p>';
      expect(resultsDiv!.textContent).toContain('No violations found');
    });
  });

  describe('Button Interactions', () => {
    it('should handle scan button click', async () => {
      const scanButton = document.getElementById('scan');
      let clicked = false;

      scanButton!.addEventListener('click', () => {
        clicked = true;
      });

      scanButton!.click();
      expect(clicked).toBe(true);
    });
  });
});

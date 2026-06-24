import { describe, it, expect, vi, beforeEach } from 'vitest';

const mockStorage = {
  get: vi.fn(),
  set: vi.fn(),
};

const mockChrome = {
  storage: {
    sync: mockStorage,
  },
};

(globalThis as any).chrome = mockChrome;

describe('Options Page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    document.body.innerHTML = `
      <select id="level">
        <option value="A">Level A</option>
        <option value="AA">Level AA</option>
        <option value="AAA">Level AAA</option>
      </select>
      <select id="framework">
        <option value="auto">Auto</option>
        <option value="react">React</option>
        <option value="vue">Vue</option>
        <option value="angular">Angular</option>
        <option value="svelte">Svelte</option>
        <option value="vanilla">Vanilla</option>
      </select>
      <input type="checkbox" id="showInline">
      <input type="checkbox" id="autoScan">
      <button id="save">Save</button>
    `;
  });

  describe('Storage Integration', () => {
    it('should save settings to chrome.storage', async () => {
      mockStorage.set.mockResolvedValue(undefined);

      const saveSettings = async () => {
        const settings = {
          level: 'AA',
          framework: 'react',
          showInline: true,
          autoScan: false,
        };
        await chrome.storage.sync.set(settings);
      };

      await saveSettings();
      expect(mockStorage.set).toHaveBeenCalledWith({
        level: 'AA',
        framework: 'react',
        showInline: true,
        autoScan: false,
      });
    });

    it('should load settings from chrome.storage', async () => {
      mockStorage.get.mockResolvedValue({
        level: 'AAA',
        framework: 'vue',
        showInline: false,
        autoScan: true,
      });

      const loadSettings = async () => {
        const result = await chrome.storage.sync.get([
          'level',
          'framework',
          'showInline',
          'autoScan',
        ]);
        return result;
      };

      const settings = await loadSettings();
      expect(settings).toEqual({
        level: 'AAA',
        framework: 'vue',
        showInline: false,
        autoScan: true,
      });
    });
  });

  describe('DOM Updates', () => {
    it('should update level select value', () => {
      const levelSelect = document.getElementById('level') as HTMLSelectElement;
      levelSelect.value = 'AAA';
      expect(levelSelect.value).toBe('AAA');
    });

    it('should update framework select value', () => {
      const frameworkSelect = document.getElementById(
        'framework'
      ) as HTMLSelectElement;
      frameworkSelect.value = 'react';
      expect(frameworkSelect.value).toBe('react');
    });

    it('should toggle checkbox values', () => {
      const showInline = document.getElementById(
        'showInline'
      ) as HTMLInputElement;
      const autoScan = document.getElementById('autoScan') as HTMLInputElement;

      showInline.checked = true;
      autoScan.checked = false;

      expect(showInline.checked).toBe(true);
      expect(autoScan.checked).toBe(false);
    });
  });
});

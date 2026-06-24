import { describe, it, expect, beforeEach } from 'vitest';

describe('Content Script - Accessibility Checks', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  describe('getContrastRatio', () => {
    it('should return ratio for black and white', () => {
      const { getContrastRatio } = require('../content');
      const ratio = getContrastRatio('#000000', '#ffffff');
      expect(ratio).toBeCloseTo(21, 0);
    });

    it('should return 1 for identical colors', () => {
      const { getContrastRatio } = require('../content');
      const ratio = getContrastRatio('#ff0000', '#ff0000');
      expect(ratio).toBeCloseTo(1, 0);
    });
  });

  describe('parseColor', () => {
    it('should parse hex colors', () => {
      const { parseColor } = require('../content');
      const color = parseColor('#ff0000');
      expect(color).toEqual({ r: 255, g: 0, b: 0 });
    });

    it('should parse rgb() colors', () => {
      const { parseColor } = require('../content');
      const color = parseColor('rgb(255, 0, 0)');
      expect(color).toEqual({ r: 255, g: 0, b: 0 });
    });

    it('should parse short hex colors', () => {
      const { parseColor } = require('../content');
      const color = parseColor('#f00');
      expect(color).toEqual({ r: 255, g: 0, b: 0 });
    });
  });

  describe('getRelativeLuminance', () => {
    it('should calculate luminance for white', () => {
      const { getRelativeLuminance } = require('../content');
      const luminance = getRelativeLuminance({ r: 255, g: 255, b: 255 });
      expect(luminance).toBeCloseTo(1, 1);
    });

    it('should calculate luminance for black', () => {
      const { getRelativeLuminance } = require('../content');
      const luminance = getRelativeLuminance({ r: 0, g: 0, b: 0 });
      expect(luminance).toBeCloseTo(0, 1);
    });
  });

  describe('getCssSelector', () => {
    it('should generate selector for element with id', () => {
      const { getCssSelector } = require('../content');
      const div = document.createElement('div');
      div.id = 'main';
      const selector = getCssSelector(div);
      expect(selector).toBe('#main');
    });

    it('should generate selector for element with class', () => {
      const { getCssSelector } = require('../content');
      const div = document.createElement('div');
      div.className = 'container';
      const selector = getCssSelector(div);
      expect(selector).toContain('div');
      expect(selector).toContain('.container');
    });

    it('should generate nth-child selector for elements without id/class', () => {
      const { getCssSelector } = require('../content');
      const parent = document.createElement('div');
      const child1 = document.createElement('span');
      const child2 = document.createElement('span');
      parent.appendChild(child1);
      parent.appendChild(child2);
      const selector = getCssSelector(child2);
      expect(selector).toContain(':nth-child');
    });
  });

  describe('scanPage - Alt Text Check', () => {
    it('should detect images without alt text', () => {
      document.body.innerHTML = '<img src="test.png">';
      const { scanPage } = require('../content');
      const violations = scanPage();
      const altViolation = violations.find(
        (v: any) => v.ruleId === 'alt-text'
      );
      expect(altViolation).toBeDefined();
    });

    it('should not flag images with alt text', () => {
      document.body.innerHTML = '<img src="test.png" alt="Test image">';
      const { scanPage } = require('../content');
      const violations = scanPage();
      const altViolation = violations.find(
        (v: any) => v.ruleId === 'alt-text'
      );
      expect(altViolation).toBeUndefined();
    });
  });

  describe('scanPage - Form Labels', () => {
    it('should detect inputs without labels', () => {
      document.body.innerHTML = '<input type="text">';
      const { scanPage } = require('../content');
      const violations = scanPage();
      const labelViolation = violations.find(
        (v: any) => v.ruleId === 'form-labels'
      );
      expect(labelViolation).toBeDefined();
    });

    it('should not flag inputs with labels', () => {
      document.body.innerHTML = `
        <label for="name">Name</label>
        <input type="text" id="name">
      `;
      const { scanPage } = require('../content');
      const violations = scanPage();
      const labelViolation = violations.find(
        (v: any) => v.ruleId === 'form-labels'
      );
      expect(labelViolation).toBeUndefined();
    });
  });

  describe('scanPage - Heading Hierarchy', () => {
    it('should detect skipped heading levels', () => {
      document.body.innerHTML = `
        <h1>Main Title</h1>
        <h3>Skipped Level</h3>
      `;
      const { scanPage } = require('../content');
      const violations = scanPage();
      const headingViolation = violations.find(
        (v: any) => v.ruleId === 'heading-hierarchy'
      );
      expect(headingViolation).toBeDefined();
    });

    it('should not flag proper heading hierarchy', () => {
      document.body.innerHTML = `
        <h1>Main Title</h1>
        <h2>Section</h2>
        <h3>Subsection</h3>
      `;
      const { scanPage } = require('../content');
      const violations = scanPage();
      const headingViolation = violations.find(
        (v: any) => v.ruleId === 'heading-hierarchy'
      );
      expect(headingViolation).toBeUndefined();
    });
  });

  describe('scanPage - Language Attribute', () => {
    it('should detect missing lang attribute', () => {
      document.documentElement.removeAttribute('lang');
      const { scanPage } = require('../content');
      const violations = scanPage();
      const langViolation = violations.find(
        (v: any) => v.ruleId === 'language-attribute'
      );
      expect(langViolation).toBeDefined();
    });

    it('should not flag document with lang attribute', () => {
      document.documentElement.setAttribute('lang', 'en');
      const { scanPage } = require('../content');
      const violations = scanPage();
      const langViolation = violations.find(
        (v: any) => v.ruleId === 'language-attribute'
      );
      expect(langViolation).toBeUndefined();
    });
  });
});

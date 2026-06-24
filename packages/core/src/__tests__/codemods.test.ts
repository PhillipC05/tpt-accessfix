import { describe, it, expect } from 'vitest';
import { AltTextCodemod } from '../codemods/alt-text-codemod.js';
import { FormLabelCodemod } from '../codemods/form-label-codemod.js';
import { SemanticHtmlCodemod } from '../codemods/semantic-html-codemod.js';
import { KeyboardHandlerCodemod } from '../codemods/keyboard-handler-codemod.js';
import { LanguageAttributeCodemod } from '../codemods/language-attribute-codemod.js';
import { SkipLinkCodemod } from '../codemods/skip-link-codemod.js';
import { HeadingCodemod } from '../codemods/heading-codemod.js';
import { ContrastCodemod } from '../codemods/contrast-codemod.js';
import type { AccessibilityViolation } from '@tpt-accessfix/shared';
import { ConfidenceLevel, FrameworkType, WCAGLevel, WCAGPrinciple, WCAGGuideline, ViolationCategory } from '@tpt-accessfix/shared';

function createViolation(overrides: Partial<AccessibilityViolation> = {}): AccessibilityViolation {
  return {
    id: 'test-violation',
    ruleId: 'test-rule',
    wcagCriteria: ['1.1.1'],
    level: WCAGLevel.A,
    principle: WCAGPrinciple.Perceivable,
    guideline: WCAGGuideline.NonTextContent,
    category: ViolationCategory.Images,
    description: 'Test violation',
    helpText: 'Test help text',
    helpUrl: 'https://example.com',
    source: { file: 'test.tsx', line: 1, column: 1 },
    snippet: '<img src="test.png">',
    severity: 'critical',
    confidence: ConfidenceLevel.High,
    framework: FrameworkType.React,
    impact: 100,
    tags: ['test'],
    ...overrides,
  };
}

describe('Codemods', () => {
  describe('AltTextCodemod', () => {
    it('should add alt attribute to images', () => {
      const codemod = new AltTextCodemod();
      const content = '<img src="logo.png">';
      const violation = createViolation({ snippet: '<img src="logo.png">', context: { nearbyText: 'Logo' } });

      const result = codemod.apply('test.tsx', content, violation);

      expect(result.success).toBe(true);
      expect(result.modified).toBe(true);
      expect(result.content).toContain('alt="Logo"');
    });

    it('should not modify images with existing alt', () => {
      const codemod = new AltTextCodemod();
      const content = '<img src="logo.png" alt="Logo">';
      const violation = createViolation({ snippet: '<img src="logo.png" alt="Logo">' });

      const result = codemod.apply('test.tsx', content, violation);

      expect(result.success).toBe(true);
      expect(result.modified).toBe(false);
    });
  });

  describe('FormLabelCodemod', () => {
    it('should add label to form inputs', () => {
      const codemod = new FormLabelCodemod();
      const content = '<input type="text" name="email">';
      const violation = createViolation({
        snippet: '<input type="text" name="email">',
        context: { fieldName: 'email' },
      });

      const result = codemod.apply('test.tsx', content, violation);

      expect(result.success).toBe(true);
      expect(result.modified).toBe(true);
      expect(result.content).toContain('<label');
      expect(result.content).toContain('htmlFor');
    });
  });

  describe('SemanticHtmlCodemod', () => {
    it('should replace div with semantic element', () => {
      const codemod = new SemanticHtmlCodemod();
      const content = '<div class="header">Content</div>';
      const violation = createViolation({
        snippet: '<div class="header">',
        context: { suggestedTag: 'header' },
      });

      const result = codemod.apply('test.tsx', content, violation);

      expect(result.success).toBe(true);
      expect(result.modified).toBe(true);
      expect(result.content).toContain('<header');
    });
  });

  describe('KeyboardHandlerCodemod', () => {
    it('should add keyboard handler to click handler', () => {
      const codemod = new KeyboardHandlerCodemod();
      const content = '<div onClick={handleClick}>Click me</div>';
      const violation = createViolation({
        snippet: '<div onClick={handleClick}>Click me</div>',
      });

      const result = codemod.apply('test.tsx', content, violation);

      expect(result.success).toBe(true);
      expect(result.modified).toBe(true);
      expect(result.content).toContain('onKeyDown');
    });
  });

  describe('LanguageAttributeCodemod', () => {
    it('should add lang attribute to html tag', () => {
      const codemod = new LanguageAttributeCodemod();
      const content = '<html><head></head><body></body></html>';
      const violation = createViolation({
        snippet: '<html>',
        context: { language: 'en' },
      });

      const result = codemod.apply('test.tsx', content, violation);

      expect(result.success).toBe(true);
      expect(result.modified).toBe(true);
      expect(result.content).toContain('lang="en"');
    });

    it('should not modify html with existing lang', () => {
      const codemod = new LanguageAttributeCodemod();
      const content = '<html lang="en"><head></head><body></body></html>';
      const violation = createViolation({ snippet: '<html lang="en">' });

      const result = codemod.apply('test.tsx', content, violation);

      expect(result.success).toBe(true);
      expect(result.modified).toBe(false);
    });
  });

  describe('SkipLinkCodemod', () => {
    it('should add skip link after body tag', () => {
      const codemod = new SkipLinkCodemod();
      const content = '<html><body><div>Content</div></body></html>';
      const violation = createViolation();

      const result = codemod.apply('test.tsx', content, violation);

      expect(result.success).toBe(true);
      expect(result.modified).toBe(true);
      expect(result.content).toContain('Skip to main content');
      expect(result.content).toContain('skip-link');
    });
  });

  describe('HeadingCodemod', () => {
    it('should fix heading level', () => {
      const codemod = new HeadingCodemod();
      const content = '<h1>Title</h1>\n<h3>Section Title</h3>';
      const violation = createViolation({
        snippet: '<h3>Section Title</h3>',
        description: 'Skipped heading level: h1 to h3',
      });

      const result = codemod.apply('test.tsx', content, violation);

      expect(result.success).toBe(true);
      expect(result.modified).toBe(true);
      expect(result.content).toContain('<h2>');
      expect(result.content).toContain('</h2>');
    });
  });

  describe('ContrastCodemod', () => {
    it('should update color values', () => {
      const codemod = new ContrastCodemod();
      const content = 'color: #999999; background-color: #ffffff;';
      const violation = createViolation({
        snippet: 'color: #999999; background-color: #ffffff;',
        context: { suggestedColors: { foreground: '#000000', background: '#ffffff' } },
      });

      const result = codemod.apply('test.tsx', content, violation);

      expect(result.success).toBe(true);
      expect(result.modified).toBe(true);
      expect(result.content).toContain('#000000');
    });
  });
});

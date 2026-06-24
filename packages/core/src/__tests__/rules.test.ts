import { describe, it, expect } from 'vitest';
import { AltTextRule } from '../rules/alt-text-rule.js';
import { AriaRoleRule } from '../rules/aria-role-rule.js';
import { KeyboardSupportRule } from '../rules/keyboard-support-rule.js';
import { ColorContrastRule } from '../rules/color-contrast-rule.js';
import { FocusIndicatorRule } from '../rules/focus-indicator-rule.js';
import { FormLabelRule } from '../rules/form-label-rule.js';
import { SemanticHtmlRule } from '../rules/semantic-html-rule.js';
import { HeadingHierarchyRule } from '../rules/heading-hierarchy-rule.js';
import { LanguageAttributeRule } from '../rules/language-attribute-rule.js';
import { SkipNavigationRule } from '../rules/skip-navigation-rule.js';
import { TargetSizeRule } from '../rules/target-size-rule.js';
import { DraggingMovementsRule } from '../rules/dragging-movements-rule.js';
import type { RuleContext } from '@tpt-accessfix/shared';
import { FrameworkType } from '@tpt-accessfix/shared';

function createContext(content: string, file = 'test.tsx'): RuleContext {
  return {
    file,
    content,
    ast: {},
    framework: FrameworkType.React,
  };
}

describe('WCAG Rules', () => {
  describe('AltTextRule', () => {
    it('should detect images without alt text', async () => {
      const rule = new AltTextRule();
      const context = createContext('<img src="logo.png">');

      const result = await rule.evaluate(context);

      expect(result.passed).toBe(false);
      expect(result.violations.length).toBeGreaterThan(0);
      expect(result.violations[0].description).toContain('alt text');
    });

    it('should pass images with alt text', async () => {
      const rule = new AltTextRule();
      const context = createContext('<img src="logo.png" alt="Logo">');

      const result = await rule.evaluate(context);

      expect(result.passed).toBe(true);
      expect(result.violations.length).toBe(0);
    });

    it('should pass decorative images', async () => {
      const rule = new AltTextRule();
      const context = createContext('<img src="decorative.png" role="presentation">');

      const result = await rule.evaluate(context);

      expect(result.passed).toBe(true);
    });
  });

  describe('AriaRoleRule', () => {
    it('should detect clickable divs without role', async () => {
      const rule = new AriaRoleRule();
      const context = createContext('<div onClick={handleClick}>Click me</div>');

      const result = await rule.evaluate(context);

      expect(result.passed).toBe(false);
      expect(result.violations.length).toBeGreaterThan(0);
    });

    it('should pass divs with role and tabIndex', async () => {
      const rule = new AriaRoleRule();
      const context = createContext('<div role="button" tabIndex={0} onClick={handleClick}>Click me</div>');

      const result = await rule.evaluate(context);

      expect(result.passed).toBe(true);
    });
  });

  describe('KeyboardSupportRule', () => {
    it('should detect onClick without keyboard handler', async () => {
      const rule = new KeyboardSupportRule();
      const context = createContext('<div onClick={handleClick}>Click me</div>');

      const result = await rule.evaluate(context);

      expect(result.passed).toBe(false);
      expect(result.violations.length).toBeGreaterThan(0);
    });

    it('should pass elements with keyboard handler', async () => {
      const rule = new KeyboardSupportRule();
      const context = createContext('<div onClick={handleClick} onKeyDown={handleKeyDown}>Click me</div>');

      const result = await rule.evaluate(context);

      expect(result.passed).toBe(true);
    });
  });

  describe('FormLabelRule', () => {
    it('should detect inputs without labels', async () => {
      const rule = new FormLabelRule();
      const context = createContext('<input type="text">');

      const result = await rule.evaluate(context);

      expect(result.passed).toBe(false);
      expect(result.violations.length).toBeGreaterThan(0);
    });

    it('should pass inputs with aria-label', async () => {
      const rule = new FormLabelRule();
      const context = createContext('<input type="text" aria-label="Email">');

      const result = await rule.evaluate(context);

      expect(result.passed).toBe(true);
    });

    it('should skip hidden inputs', async () => {
      const rule = new FormLabelRule();
      const context = createContext('<input type="hidden">');

      const result = await rule.evaluate(context);

      expect(result.passed).toBe(true);
    });
  });

  describe('SemanticHtmlRule', () => {
    it('should detect divs with semantic class names', async () => {
      const rule = new SemanticHtmlRule();
      const context = createContext('<div class="header">Content</div>');

      const result = await rule.evaluate(context);

      expect(result.passed).toBe(false);
      expect(result.violations.length).toBeGreaterThan(0);
    });

    it('should pass semantic elements', async () => {
      const rule = new SemanticHtmlRule();
      const context = createContext('<header>Content</header>');

      const result = await rule.evaluate(context);

      expect(result.passed).toBe(true);
    });
  });

  describe('HeadingHierarchyRule', () => {
    it('should detect skipped heading levels', async () => {
      const rule = new HeadingHierarchyRule();
      const context = createContext('<h1>Title</h1><h3>Subtitle</h3>');

      const result = await rule.evaluate(context);

      expect(result.passed).toBe(false);
      expect(result.violations.length).toBeGreaterThan(0);
    });

    it('should detect multiple h1 elements', async () => {
      const rule = new HeadingHierarchyRule();
      const context = createContext('<h1>Title 1</h1><h1>Title 2</h1>');

      const result = await rule.evaluate(context);

      expect(result.passed).toBe(false);
    });

    it('should pass proper heading hierarchy', async () => {
      const rule = new HeadingHierarchyRule();
      const context = createContext('<h1>Title</h1><h2>Subtitle</h2><h3>Section</h3>');

      const result = await rule.evaluate(context);

      expect(result.passed).toBe(true);
    });
  });

  describe('LanguageAttributeRule', () => {
    it('should detect html without lang attribute', async () => {
      const rule = new LanguageAttributeRule();
      const context = createContext('<html><head></head><body></body></html>');

      const result = await rule.evaluate(context);

      expect(result.passed).toBe(false);
      expect(result.violations.length).toBeGreaterThan(0);
    });

    it('should pass html with lang attribute', async () => {
      const rule = new LanguageAttributeRule();
      const context = createContext('<html lang="en"><head></head><body></body></html>');

      const result = await rule.evaluate(context);

      expect(result.passed).toBe(true);
    });
  });

  describe('SkipNavigationRule', () => {
    it('should detect missing skip link', async () => {
      const rule = new SkipNavigationRule();
      const context = createContext('<html><body><main>Content</main></body></html>');

      const result = await rule.evaluate(context);

      expect(result.passed).toBe(false);
      expect(result.violations.length).toBeGreaterThan(0);
    });

    it('should pass with skip link', async () => {
      const rule = new SkipNavigationRule();
      const context = createContext('<html><body><a href="#main">Skip to main</a><main>Content</main></body></html>');

      const result = await rule.evaluate(context);

      expect(result.passed).toBe(true);
    });
  });

  describe('FocusIndicatorRule', () => {
    it('should detect outline:none without replacement', async () => {
      const rule = new FocusIndicatorRule();
      const context = createContext('.button { outline: none; }');

      const result = await rule.evaluate(context);

      expect(result.passed).toBe(false);
      expect(result.violations.length).toBeGreaterThan(0);
    });

    it('should pass with focus-visible styles', async () => {
      const rule = new FocusIndicatorRule();
      const context = createContext('.button:focus-visible { outline: 2px solid blue; }');

      const result = await rule.evaluate(context);

      expect(result.passed).toBe(true);
    });
  });

  describe('ColorContrastRule', () => {
    it('should detect low contrast colors', async () => {
      const rule = new ColorContrastRule();
      const context = createContext('color: #999999; background-color: #ffffff;');

      const result = await rule.evaluate(context);

      expect(result.passed).toBe(false);
      expect(result.violations.length).toBeGreaterThan(0);
    });
  });

  describe('TargetSizeRule', () => {
    it('should detect small target sizes', async () => {
      const rule = new TargetSizeRule();
      const context = createContext('<button style="width: 16px; height: 16px;">Click</button>');

      const result = await rule.evaluate(context);

      expect(result.passed).toBe(false);
      expect(result.violations.length).toBeGreaterThan(0);
    });

    it('should pass adequate target sizes', async () => {
      const rule = new TargetSizeRule();
      const context = createContext('<button style="width: 44px; height: 44px;">Click</button>');

      const result = await rule.evaluate(context);

      expect(result.passed).toBe(true);
    });
  });

  describe('DraggingMovementsRule', () => {
    it('should detect drag without click alternative', async () => {
      const rule = new DraggingMovementsRule();
      const context = createContext('<div onDrag={handleDrag}>Drag me</div>');

      const result = await rule.evaluate(context);

      expect(result.passed).toBe(false);
      expect(result.violations.length).toBeGreaterThan(0);
    });

    it('should pass drag with click alternative', async () => {
      const rule = new DraggingMovementsRule();
      const context = createContext('<div onDrag={handleDrag} onClick={handleClick}>Drag me</div>');

      const result = await rule.evaluate(context);

      expect(result.passed).toBe(true);
    });
  });
});

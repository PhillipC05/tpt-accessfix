import type { RuleEngine } from './rule-engine.js';
import { AltTextRule } from './alt-text-rule.js';
import { AriaRoleRule } from './aria-role-rule.js';
import { KeyboardSupportRule } from './keyboard-support-rule.js';
import { ColorContrastRule } from './color-contrast-rule.js';
import { FocusIndicatorRule } from './focus-indicator-rule.js';
import { FormLabelRule } from './form-label-rule.js';
import { SemanticHtmlRule } from './semantic-html-rule.js';
import { HeadingHierarchyRule } from './heading-hierarchy-rule.js';
import { LanguageAttributeRule } from './language-attribute-rule.js';
import { SkipNavigationRule } from './skip-navigation-rule.js';
import { TargetSizeRule } from './target-size-rule.js';
import { FocusAppearanceRule } from './focus-appearance-rule.js';
import { DraggingMovementsRule } from './dragging-movements-rule.js';
import { ContrastEnhancedRule } from './contrast-enhanced-rule.js';
import { NonTextContrastRule } from './non-text-contrast-rule.js';
import { TextSpacingRule } from './text-spacing-rule.js';

export function registerBuiltinRules(engine: RuleEngine): void {
  engine.register(new AltTextRule());
  engine.register(new AriaRoleRule());
  engine.register(new KeyboardSupportRule());
  engine.register(new ColorContrastRule());
  engine.register(new FocusIndicatorRule());
  engine.register(new FormLabelRule());
  engine.register(new SemanticHtmlRule());
  engine.register(new HeadingHierarchyRule());
  engine.register(new LanguageAttributeRule());
  engine.register(new SkipNavigationRule());
  engine.register(new TargetSizeRule());
  engine.register(new FocusAppearanceRule());
  engine.register(new DraggingMovementsRule());
  engine.register(new ContrastEnhancedRule());
  engine.register(new NonTextContrastRule());
  engine.register(new TextSpacingRule());
}
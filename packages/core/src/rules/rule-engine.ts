import type { AuditConfig, AccessibilityViolation, Rule, RuleContext, RuleConfig } from '@tpt-accessfix/shared';
import { FrameworkType, WCAGLevel } from '@tpt-accessfix/shared';
import { registerBuiltinRules } from './builtin-rules.js';

export class RuleEngine {
  private rules: Map<string, Rule> = new Map();
  private config: AuditConfig;

  constructor(config: AuditConfig) {
    this.config = config;
    registerBuiltinRules(this);
  }

  register(rule: Rule): void {
    this.rules.set(rule.id, rule);
  }

  unregister(ruleId: string): boolean {
    return this.rules.delete(ruleId);
  }

  getRule(id: string): Rule | undefined {
    return this.rules.get(id);
  }

  getAllRules(): Rule[] {
    return Array.from(this.rules.values());
  }

  getEnabledRules(): Rule[] {
    return this.getAllRules().filter(rule => {
      const ruleConfig = this.config.rules?.[rule.id];
      if (ruleConfig && !ruleConfig.enabled) {
        return false;
      }
      return true;
    });
  }

  getRulesByLevel(level: WCAGLevel): Rule[] {
    return this.getEnabledRules().filter(rule => rule.level === level);
  }

  getRulesByCategory(category: string): Rule[] {
    return this.getEnabledRules().filter(rule => rule.category === category);
  }

  configureRule(ruleId: string, config: RuleConfig): void {
    if (!this.config.rules) {
      this.config.rules = {};
    }
    this.config.rules[ruleId] = config;
  }

  getRuleConfig(ruleId: string): RuleConfig | undefined {
    return this.config.rules?.[ruleId];
  }

  async loadCustomRules(rulePaths: string[]): Promise<void> {
    for (const rulePath of rulePaths) {
      try {
        const ruleModule = await import(rulePath);
        const rule = ruleModule.default || ruleModule;
        if (this.isValidRule(rule)) {
          this.register(rule);
        }
      } catch (error) {
        console.error(`Failed to load custom rule from ${rulePath}:`, error);
      }
    }
  }

  private isValidRule(rule: unknown): rule is Rule {
    return (
      typeof rule === 'object' &&
      rule !== null &&
      'id' in rule &&
      'name' in rule &&
      'evaluate' in rule &&
      typeof (rule as Rule).evaluate === 'function'
    );
  }

  async evaluate(file: string, content: string): Promise<AccessibilityViolation[]> {
    const violations: AccessibilityViolation[] = [];
    const framework = this.config.framework || FrameworkType.Unknown;

    const context: RuleContext = {
      file,
      content,
      ast: {},
      framework,
      options: this.config.rules,
    };

    for (const [, rule] of this.rules) {
      const ruleConfig = this.config.rules?.[rule.id];
      if (ruleConfig && !ruleConfig.enabled) {
        continue;
      }

      try {
        const result = await rule.evaluate(context);
        if (!result.passed && result.violations.length > 0) {
          for (const v of result.violations) {
            violations.push({
              id: `${rule.id}-${v.source.file}-${v.source.line}-${v.source.column}`,
              ruleId: rule.id,
              ...v,
            });
          }
        }
      } catch (error) {
        console.error(`Error evaluating rule ${rule.id}:`, error);
      }
    }

    return violations;
  }
}
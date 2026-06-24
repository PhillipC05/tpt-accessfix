import type { Rule } from '../types.js';

const rules = new Map<string, Rule>();

export function registerRule(rule: Rule): void {
  rules.set(rule.id, rule);
}

export function getRule(id: string): Rule | undefined {
  return rules.get(id);
}

export function getAllRules(): Rule[] {
  return Array.from(rules.values());
}

export function getRulesByCategory(category: string): Rule[] {
  return getAllRules().filter(r => r.category === category);
}

export function getRulesByLevel(level: string): Rule[] {
  return getAllRules().filter(r => r.level === level);
}
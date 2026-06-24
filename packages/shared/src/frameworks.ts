import { FrameworkType } from './enums.js';

export interface FrameworkDetector {
  name: FrameworkType;
  detect(files: string[], content: string): number;
  getConfigPatterns(): string[];
  getFilePatterns(): string[];
}

export interface FrameworkRuleOverride {
  ruleId: string;
  enabled: boolean;
  options?: Record<string, unknown>;
}

export interface FrameworkConfig {
  framework: FrameworkType;
  ruleOverrides: FrameworkRuleOverride[];
  filePatterns: string[];
  excludePatterns: string[];
}

export const frameworkDetectors: FrameworkDetector[] = [
  {
    name: FrameworkType.React,
    detect: (files, content) => {
      let score = 0;
      if (files.some(f => f.endsWith('.tsx') || f.endsWith('.jsx'))) score += 0.4;
      if (content.includes('react') || content.includes('React')) score += 0.3;
      if (files.includes('package.json') && content.includes('"react"')) score += 0.3;
      return Math.min(score, 1);
    },
    getConfigPatterns: () => ['tsconfig.json', 'vite.config.ts', 'next.config.js'],
    getFilePatterns: () => ['**/*.tsx', '**/*.jsx', '**/*.ts', '**/*.js'],
  },
  {
    name: FrameworkType.Vue,
    detect: (files, content) => {
      let score = 0;
      if (files.some(f => f.endsWith('.vue'))) score += 0.5;
      if (content.includes('vue') || content.includes('Vue')) score += 0.3;
      if (files.includes('package.json') && content.includes('"vue"')) score += 0.2;
      return Math.min(score, 1);
    },
    getConfigPatterns: () => ['vue.config.js', 'nuxt.config.ts'],
    getFilePatterns: () => ['**/*.vue', '**/*.ts', '**/*.js'],
  },
  {
    name: FrameworkType.Angular,
    detect: (files, content) => {
      let score = 0;
      if (files.some(f => f.endsWith('.component.ts'))) score += 0.4;
      if (files.some(f => f.endsWith('.html'))) score += 0.2;
      if (content.includes('@angular') || content.includes('NgModule')) score += 0.4;
      return Math.min(score, 1);
    },
    getConfigPatterns: () => ['angular.json', 'tsconfig.json'],
    getFilePatterns: () => ['**/*.component.ts', '**/*.component.html', '**/*.ts'],
  },
  {
    name: FrameworkType.Svelte,
    detect: (files, content) => {
      let score = 0;
      if (files.some(f => f.endsWith('.svelte'))) score += 0.5;
      if (content.includes('svelte') || content.includes('Svelte')) score += 0.3;
      if (files.includes('package.json') && content.includes('"svelte"')) score += 0.2;
      return Math.min(score, 1);
    },
    getConfigPatterns: () => ['svelte.config.js', 'vite.config.ts'],
    getFilePatterns: () => ['**/*.svelte', '**/*.ts', '**/*.js'],
  },
  {
    name: FrameworkType.Vanilla,
    detect: (files, _content) => {
      if (files.some(f => f.endsWith('.html'))) return 0.6;
      return 0.3;
    },
    getConfigPatterns: () => [],
    getFilePatterns: () => ['**/*.html', '**/*.css', '**/*.js'],
  },
];

export function detectFramework(files: string[], content: string): FrameworkType {
  let bestMatch: FrameworkType = FrameworkType.Unknown;
  let bestScore = 0;

  for (const detector of frameworkDetectors) {
    const score = detector.detect(files, content);
    if (score > bestScore) {
      bestScore = score;
      bestMatch = detector.name;
    }
  }

  return bestMatch;
}

export function getFrameworkSpecificRules(framework: FrameworkType): string[] {
  const frameworkRules: Record<FrameworkType, string[]> = {
    [FrameworkType.React]: [
      'jsx-a11y/alt-text',
      'jsx-a11y/click-events-have-key-events',
      'jsx-a11y/no-static-element-interactions',
      'jsx-a11y/role-has-required-aria-props',
      'jsx-a11y/label-has-associated-control',
    ],
    [FrameworkType.Vue]: [
      'vue-a11y/alt-text',
      'vue-a11y/click-events-have-key-events',
      'vue-a11y/form-label',
      'vue-a11y/role-has-required-aria-props',
    ],
    [FrameworkType.Angular]: [
      'angular-a11y/alt-text',
      'angular-a11y/role-has-required-aria-props',
      'angular-a11y/label-has-associated-control',
      'angular-a11y/focus-indicator',
    ],
    [FrameworkType.Svelte]: [
      'svelte-a11y/alt-text',
      'svelte-a11y/click-events-have-key-events',
      'svelte-a11y/no-static-element-interactions',
      'svelte-a11y/label-has-associated-control',
    ],
    [FrameworkType.Vanilla]: [
      'html-a11y/alt-text',
      'html-a11y/label-has-associated-control',
      'html-a11y/lang-attribute',
    ],
    [FrameworkType.Unknown]: [],
  };

  return frameworkRules[framework] || [];
}

export function getFrameworkConfig(framework: FrameworkType): FrameworkConfig {
  const configs: Record<FrameworkType, FrameworkConfig> = {
    [FrameworkType.React]: {
      framework,
      ruleOverrides: [
        { ruleId: 'alt-text', enabled: true, options: { checkJsxImages: true } },
        { ruleId: 'aria-roles', enabled: true, options: { checkJsxElements: true } },
        { ruleId: 'keyboard-support', enabled: true, options: { checkSyntheticEvents: true } },
        { ruleId: 'form-labels', enabled: true, options: { checkHtmlForAttribute: true } },
      ],
      filePatterns: ['**/*.tsx', '**/*.jsx', '**/*.ts', '**/*.js'],
      excludePatterns: ['**/*.test.tsx', '**/*.spec.tsx', '**/*.stories.tsx'],
    },
    [FrameworkType.Vue]: {
      framework,
      ruleOverrides: [
        { ruleId: 'alt-text', enabled: true, options: { checkVueTemplate: true } },
        { ruleId: 'aria-roles', enabled: true, options: { checkVueBindings: true } },
        { ruleId: 'form-labels', enabled: true, options: { checkVueModel: true } },
      ],
      filePatterns: ['**/*.vue', '**/*.ts', '**/*.js'],
      excludePatterns: ['**/*.test.ts', '**/*.spec.ts'],
    },
    [FrameworkType.Angular]: {
      framework,
      ruleOverrides: [
        { ruleId: 'alt-text', enabled: true, options: { checkAngularBinding: true } },
        { ruleId: 'aria-roles', enabled: true, options: { checkAngularTemplate: true } },
        { ruleId: 'form-labels', enabled: true, options: { checkFormControlName: true } },
      ],
      filePatterns: ['**/*.component.ts', '**/*.component.html', '**/*.ts'],
      excludePatterns: ['**/*.spec.ts', '**/*.test.ts'],
    },
    [FrameworkType.Svelte]: {
      framework,
      ruleOverrides: [
        { ruleId: 'alt-text', enabled: true, options: { checkSvelteSyntax: true } },
        { ruleId: 'aria-roles', enabled: true, options: { checkSvelteElements: true } },
        { ruleId: 'form-labels', enabled: true, options: { checkSvelteBinding: true } },
      ],
      filePatterns: ['**/*.svelte', '**/*.ts', '**/*.js'],
      excludePatterns: ['**/*.test.ts', '**/*.spec.ts'],
    },
    [FrameworkType.Vanilla]: {
      framework,
      ruleOverrides: [
        { ruleId: 'alt-text', enabled: true },
        { ruleId: 'aria-roles', enabled: true },
        { ruleId: 'form-labels', enabled: true },
        { ruleId: 'language-attribute', enabled: true },
      ],
      filePatterns: ['**/*.html', '**/*.css', '**/*.js'],
      excludePatterns: ['**/node_modules/**', '**/dist/**'],
    },
    [FrameworkType.Unknown]: {
      framework,
      ruleOverrides: [],
      filePatterns: ['**/*.html', '**/*.ts', '**/*.tsx', '**/*.js', '**/*.jsx', '**/*.vue', '**/*.svelte'],
      excludePatterns: ['**/node_modules/**', '**/dist/**'],
    },
  };

  return configs[framework] || configs[FrameworkType.Unknown];
}

export function getFrameworkFilePatterns(framework: FrameworkType): string[] {
  const detector = frameworkDetectors.find(d => d.name === framework);
  return detector?.getFilePatterns() || ['**/*.{ts,tsx,js,jsx,html,css}'];
}

export function getFrameworkConfigPatterns(framework: FrameworkType): string[] {
  const detector = frameworkDetectors.find(d => d.name === framework);
  return detector?.getConfigPatterns() || [];
}
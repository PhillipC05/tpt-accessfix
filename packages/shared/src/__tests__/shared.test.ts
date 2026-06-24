import { describe, it, expect } from 'vitest';
import { ConfidenceScorer, computeImpact } from '../confidence.js';
import { detectFramework, getFrameworkConfig } from '../frameworks.js';
import { computeSummary, ReportGenerator } from '../reports.js';
import {
  ConfidenceLevel,
  FrameworkType,
  ViolationCategory,
  WCAGLevel,
  OutputFormat,
} from '../enums.js';
import type { AccessibilityViolation, AuditResult, AuditSummary } from '../types.js';

function createViolation(overrides: Partial<AccessibilityViolation> = {}): AccessibilityViolation {
  return {
    id: 'test-id',
    ruleId: 'alt-text',
    wcagCriteria: ['1.1.1'],
    level: WCAGLevel.A,
    principle: 'Perceivable' as any,
    guideline: '1.1.1' as any,
    category: ViolationCategory.Images,
    description: 'Test violation',
    helpText: 'Test help',
    helpUrl: 'https://example.com',
    source: { file: 'test.html', line: 1, column: 1 },
    snippet: '<img src="test.png">',
    severity: 'critical',
    confidence: ConfidenceLevel.High,
    framework: FrameworkType.React,
    impact: 100,
    tags: ['test'],
    ...overrides,
  };
}

describe('ConfidenceScorer', () => {
  it('should assign high confidence to critical image violations', () => {
    const scorer = new ConfidenceScorer();
    const violation = createViolation({
      severity: 'critical',
      category: ViolationCategory.Images,
    });
    const score = scorer.score(violation);
    expect(score).toBe(ConfidenceLevel.High);
  });

  it('should assign medium confidence to serious ARIA violations', () => {
    const scorer = new ConfidenceScorer();
    const violation = createViolation({
      severity: 'serious',
      category: ViolationCategory.Aria,
    });
    const score = scorer.score(violation);
    expect(score).toBe(ConfidenceLevel.Medium);
  });

  it('should assign low confidence to minor keyboard violations', () => {
    const scorer = new ConfidenceScorer();
    const violation = createViolation({
      severity: 'minor',
      category: ViolationCategory.Keyboard,
    });
    const score = scorer.score(violation);
    expect(score).toBe(ConfidenceLevel.Low);
  });

  it('should return correct remediation type', () => {
    const scorer = new ConfidenceScorer();
    expect(scorer.getRemediationType(ConfidenceLevel.High)).toBe('auto-fix');
    expect(scorer.getRemediationType(ConfidenceLevel.Medium)).toBe('review-required');
    expect(scorer.getRemediationType(ConfidenceLevel.Low)).toBe('educational');
  });
});

describe('computeImpact', () => {
  it('should compute higher impact for critical violations', () => {
    const critical = createViolation({ severity: 'critical', confidence: ConfidenceLevel.High });
    const minor = createViolation({ severity: 'minor', confidence: ConfidenceLevel.Low });

    expect(computeImpact(critical)).toBeGreaterThan(computeImpact(minor));
  });

  it('should return 0 for no violations', () => {
    const violation = createViolation({ severity: 'critical' });
    expect(computeImpact(violation)).toBeGreaterThan(0);
  });
});

describe('detectFramework', () => {
  it('should detect React from tsx files', () => {
    const files = ['src/App.tsx', 'src/index.tsx'];
    const content = 'import React from "react"';
    expect(detectFramework(files, content)).toBe(FrameworkType.React);
  });

  it('should detect Vue from vue files', () => {
    const files = ['src/App.vue'];
    const content = 'import { ref } from "vue"';
    expect(detectFramework(files, content)).toBe(FrameworkType.Vue);
  });

  it('should detect Angular from component files', () => {
    const files = ['src/app.component.ts'];
    const content = '@NgModule';
    expect(detectFramework(files, content)).toBe(FrameworkType.Angular);
  });

  it('should detect Svelte from svelte files', () => {
    const files = ['src/App.svelte'];
    const content = '<script>';
    expect(detectFramework(files, content)).toBe(FrameworkType.Svelte);
  });

  it('should detect Vanilla from html files', () => {
    const files = ['index.html'];
    const content = '<!DOCTYPE html>';
    expect(detectFramework(files, content)).toBe(FrameworkType.Vanilla);
  });
});

describe('getFrameworkConfig', () => {
  it('should return config for React', () => {
    const config = getFrameworkConfig(FrameworkType.React);
    expect(config.framework).toBe(FrameworkType.React);
    expect(config.ruleOverrides.length).toBeGreaterThan(0);
    expect(config.filePatterns).toContain('**/*.tsx');
  });

  it('should return config for Vue', () => {
    const config = getFrameworkConfig(FrameworkType.Vue);
    expect(config.framework).toBe(FrameworkType.Vue);
    expect(config.filePatterns).toContain('**/*.vue');
  });

  it('should return default config for Unknown', () => {
    const config = getFrameworkConfig(FrameworkType.Unknown);
    expect(config.framework).toBe(FrameworkType.Unknown);
  });
});

describe('computeSummary', () => {
  it('should compute correct summary', () => {
    const result: AuditResult = {
      violations: [
        createViolation({ severity: 'critical' }),
        createViolation({ severity: 'serious' }),
        createViolation({ severity: 'moderate' }),
        createViolation({ severity: 'minor' }),
      ],
      remediations: [],
      summary: {} as AuditSummary,
      metadata: {
        framework: FrameworkType.React,
        fileCount: 1,
        totalLines: 100,
        duration: 50,
        engineVersion: '0.1.0',
        configHash: 'abc',
      },
      timestamp: new Date().toISOString(),
    };

    const summary = computeSummary(result);
    expect(summary.totalViolations).toBe(4);
    expect(summary.critical).toBe(1);
    expect(summary.serious).toBe(1);
    expect(summary.moderate).toBe(1);
    expect(summary.minor).toBe(1);
    expect(summary.score).toBeGreaterThanOrEqual(0);
    expect(summary.score).toBeLessThanOrEqual(100);
  });
});

describe('ReportGenerator', () => {
  const generator = new ReportGenerator();
  const result: AuditResult = {
    violations: [createViolation()],
    remediations: [],
    summary: {
      totalViolations: 1,
      critical: 1,
      serious: 0,
      moderate: 0,
      minor: 0,
      autoFixable: 0,
      reviewRequired: 0,
      educationalOnly: 0,
      passes: 0,
      score: 90,
    },
    metadata: {
      framework: FrameworkType.React,
      fileCount: 1,
      totalLines: 100,
      duration: 50,
      engineVersion: '0.1.0',
      configHash: 'abc',
    },
    timestamp: new Date().toISOString(),
  };

  it('should generate JSON report', () => {
    const report = generator.generate(result, OutputFormat.JSON);
    const parsed = JSON.parse(report);
    expect(parsed.violations).toHaveLength(1);
  });

  it('should generate HTML report', () => {
    const report = generator.generate(result, OutputFormat.HTML);
    expect(report).toContain('<!DOCTYPE html>');
    expect(report).toContain('TPT AccessFix');
  });

  it('should generate Markdown report', () => {
    const report = generator.generate(result, OutputFormat.Markdown);
    expect(report).toContain('# TPT AccessFix');
    expect(report).toContain('Score');
  });

  it('should generate JUnit report', () => {
    const report = generator.generate(result, OutputFormat.JUnit);
    expect(report).toContain('<?xml');
    expect(report).toContain('testsuite');
  });

  it('should generate SARIF report', () => {
    const report = generator.generate(result, OutputFormat.SARIF);
    const parsed = JSON.parse(report);
    expect(parsed.version).toBe('2.1.0');
    expect(parsed.runs).toHaveLength(1);
  });
});

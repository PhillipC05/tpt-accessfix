import { ConfidenceLevel, ViolationCategory } from './enums.js';
import type { AccessibilityViolation, Codemod } from './types.js';

export interface CodemodConfidenceResult {
  confidence: ConfidenceLevel;
  risk: 'safe' | 'caution' | 'danger';
  reason: string;
}

export class ConfidenceScorer {
  private static readonly HIGH_CONFIDENCE_CATEGORIES = new Set([
    ViolationCategory.Images,
    ViolationCategory.Language,
    ViolationCategory.Forms,
  ]);

  private static readonly MEDIUM_CONFIDENCE_CATEGORIES = new Set([
    ViolationCategory.Aria,
    ViolationCategory.Structure,
    ViolationCategory.SemanticHtml,
    ViolationCategory.Focus,
  ]);

  private static readonly LOW_CONFIDENCE_CATEGORIES = new Set([
    ViolationCategory.Keyboard,
    ViolationCategory.Color,
    ViolationCategory.Navigation,
    ViolationCategory.Timing,
  ]);

  score(violation: Omit<AccessibilityViolation, 'id' | 'ruleId'>): ConfidenceLevel {
    const severity = violation.severity;

    if (severity === 'critical') {
      if (this.isHighConfidenceCategory(violation.category)) {
        return ConfidenceLevel.High;
      }
      return ConfidenceLevel.Medium;
    }

    if (this.isHighConfidenceCategory(violation.category)) {
      return ConfidenceLevel.High;
    }

    if (this.isMediumConfidenceCategory(violation.category)) {
      return ConfidenceLevel.Medium;
    }

    if (this.isLowConfidenceCategory(violation.category)) {
      return ConfidenceLevel.Low;
    }

    if (severity === 'serious' || severity === 'moderate') {
      return ConfidenceLevel.Medium;
    }

    return ConfidenceLevel.Low;
  }

  scoreCodemod(
    codemod: Codemod,
    violation: AccessibilityViolation
  ): CodemodConfidenceResult {
    const baseConfidence = this.score(violation);

    if (codemod.confidence === ConfidenceLevel.High && baseConfidence === ConfidenceLevel.High) {
      return {
        confidence: ConfidenceLevel.High,
        risk: 'safe',
        reason: 'High confidence codemod for high confidence violation',
      };
    }

    if (codemod.confidence === ConfidenceLevel.High && baseConfidence !== ConfidenceLevel.High) {
      return {
        confidence: ConfidenceLevel.Medium,
        risk: 'caution',
        reason: 'High confidence codemod but violation requires review',
      };
    }

    if (codemod.risk === 'danger') {
      return {
        confidence: ConfidenceLevel.Low,
        risk: 'danger',
        reason: 'Codemod has high risk - manual review required',
      };
    }

    if (codemod.risk === 'caution') {
      return {
        confidence: ConfidenceLevel.Medium,
        risk: 'caution',
        reason: 'Codemod requires caution - review recommended',
      };
    }

    return {
      confidence: baseConfidence,
      risk: codemod.risk,
      reason: 'Standard confidence scoring',
    };
  }

  getRemediationType(confidence: ConfidenceLevel): 'auto-fix' | 'review-required' | 'educational' {
    switch (confidence) {
      case ConfidenceLevel.High:
        return 'auto-fix';
      case ConfidenceLevel.Medium:
        return 'review-required';
      case ConfidenceLevel.Low:
        return 'educational';
    }
  }

  private isHighConfidenceCategory(category: ViolationCategory): boolean {
    return ConfidenceScorer.HIGH_CONFIDENCE_CATEGORIES.has(category);
  }

  private isMediumConfidenceCategory(category: ViolationCategory): boolean {
    return ConfidenceScorer.MEDIUM_CONFIDENCE_CATEGORIES.has(category);
  }

  private isLowConfidenceCategory(category: ViolationCategory): boolean {
    return ConfidenceScorer.LOW_CONFIDENCE_CATEGORIES.has(category);
  }
}

export function computeImpact(violation: Omit<AccessibilityViolation, 'id' | 'ruleId'>): number {
  const severityWeights: Record<string, number> = {
    critical: 100,
    serious: 75,
    moderate: 50,
    minor: 25,
  };

  const confidenceWeights: Record<string, number> = {
    [ConfidenceLevel.High]: 1.0,
    [ConfidenceLevel.Medium]: 0.8,
    [ConfidenceLevel.Low]: 0.5,
  };

  const baseScore = severityWeights[violation.severity] || 50;
  const confidenceMultiplier = confidenceWeights[violation.confidence] || 0.8;

  return Math.round(baseScore * confidenceMultiplier);
}
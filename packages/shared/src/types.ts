import type { WCAGLevel, WCAGPrinciple, WCAGGuideline, ConfidenceLevel, FrameworkType, ViolationCategory } from './enums.js';
import type { OutputFormat } from './enums.js';

export interface SourceLocation {
  file: string;
  line: number;
  column: number;
  endLine?: number;
  endColumn?: number;
}

export interface AccessibilityViolation {
  id: string;
  ruleId: string;
  wcagCriteria: string[];
  level: WCAGLevel;
  principle: WCAGPrinciple;
  guideline: WCAGGuideline;
  category: ViolationCategory;
  description: string;
  helpText: string;
  helpUrl: string;
  source: SourceLocation;
  snippet: string;
  severity: 'critical' | 'serious' | 'moderate' | 'minor';
  confidence: ConfidenceLevel;
  framework: FrameworkType;
  impact: number; // computed severity score 0-100
  tags: string[];
  context?: Record<string, unknown>;
}

export interface Remediation {
  violationId: string;
  confidence: ConfidenceLevel;
  description: string;
  before: string;
  after: string;
  astPatch?: ASTPatch[];
  explanation: string;
  risk: 'safe' | 'caution' | 'danger';
  wcagReference: string;
}

export interface ASTPatch {
  type: 'replace' | 'insert' | 'remove' | 'wrap';
  nodeType: string;
  path: string;
  startOffset: number;
  endOffset: number;
  newContent: string;
}

export interface AuditResult {
  violations: AccessibilityViolation[];
  remediations: Remediation[];
  summary: AuditSummary;
  metadata: AuditMetadata;
  timestamp: string;
}

export interface AuditSummary {
  totalViolations: number;
  critical: number;
  serious: number;
  moderate: number;
  minor: number;
  autoFixable: number;
  reviewRequired: number;
  educationalOnly: number;
  passes: number;
  score: number; // 0-100 accessibility score
}

export interface AuditMetadata {
  framework: FrameworkType;
  fileCount: number;
  totalLines: number;
  duration: number;
  engineVersion: string;
  configHash: string;
}

export interface AuditConfig {
  framework?: FrameworkType;
  level?: WCAGLevel;
  rules?: Record<string, RuleConfig>;
  ignorePaths?: string[];
  maxDepth?: number;
  output?: OutputFormat;
  watch?: boolean;
  interactive?: boolean;
}

export interface RuleConfig {
  enabled: boolean;
  severity?: 'critical' | 'serious' | 'moderate' | 'minor';
  options?: Record<string, unknown>;
}

export interface Rule {
  id: string;
  name: string;
  description: string;
  wcagCriteria: string[];
  level: WCAGLevel;
  category: ViolationCategory;
  evaluate(node: RuleContext): RuleResult | Promise<RuleResult>;
}

export interface RuleContext {
  file: string;
  content: string;
  ast: unknown;
  framework: FrameworkType;
  options?: Record<string, unknown>;
}

export interface RuleResult {
  violations: Omit<AccessibilityViolation, 'id' | 'ruleId'>[];
  passed: boolean;
}

export interface Codemod {
  id: string;
  name: string;
  description: string;
  ruleIds: string[];
  confidence: ConfidenceLevel;
  risk: 'safe' | 'caution' | 'danger';
  apply(file: string, content: string, violation: AccessibilityViolation): CodemodResult;
}

export interface CodemodResult {
  success: boolean;
  modified: boolean;
  content?: string;
  patches?: ASTPatch[];
  error?: string;
  warnings?: string[];
}

export interface AccessibilityTreeNode {
  role: string;
  name: string;
  properties: Record<string, string>;
  children: AccessibilityTreeNode[];
  domNode?: {
    tagName: string;
    attributes: Record<string, string>;
    selector: string;
  };
}

export interface ComponentAnalysis {
  framework: FrameworkType;
  componentName: string;
  props: Record<string, unknown>;
  children: ComponentAnalysis[];
  accessibilityNode: AccessibilityTreeNode | null;
  sourceRange: {
    start: number;
    end: number;
  };
}
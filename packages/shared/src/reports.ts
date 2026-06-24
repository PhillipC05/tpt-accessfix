import type { AuditResult, AuditSummary, ScoreSnapshot, TrendData, IndustryBenchmark, BenchmarkComparison, ComplianceReport, ComplianceRequirement } from './types.js';
import { OutputFormat, WCAGLevel } from './enums.js';

export class ReportGenerator {
  generate(result: AuditResult, format: OutputFormat): string {
    switch (format) {
      case OutputFormat.JSON:
        return this.generateJSON(result);
      case OutputFormat.HTML:
        return this.generateHTML(result);
      case OutputFormat.JUnit:
        return this.generateJUnit(result);
      case OutputFormat.SARIF:
        return this.generateSARIF(result);
      case OutputFormat.Markdown:
        return this.generateMarkdown(result);
    }
  }

  private generateJSON(result: AuditResult): string {
    return JSON.stringify(result, null, 2);
  }

  private generateHTML(result: AuditResult): string {
    const { summary, violations } = result;
    const violationRows = violations.map((v, i) => `
      <tr class="${v.severity}">
        <td>${i + 1}</td>
        <td>${v.ruleId}</td>
        <td>${v.wcagCriteria.join(', ')}</td>
        <td><span class="badge badge-${v.severity}">${v.severity}</span></td>
        <td>${v.description}</td>
        <td><span class="badge badge-${v.confidence}">${v.confidence}</span></td>
        <td><code>${v.source.file}:${v.source.line}</code></td>
      </tr>
    `).join('\n');

    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>TPT AccessFix - Accessibility Report</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #f5f5f5; color: #333; padding: 2rem; }
    .container { max-width: 1200px; margin: 0 auto; }
    h1 { font-size: 1.8rem; margin-bottom: 0.5rem; }
    .score { font-size: 3rem; font-weight: bold; color: ${summary.score >= 90 ? '#22c55e' : summary.score >= 70 ? '#eab308' : '#ef4444'}; }
    .summary-cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 1rem; margin: 1.5rem 0; }
    .card { background: white; padding: 1rem; border-radius: 8px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }
    .card h3 { font-size: 0.875rem; color: #666; margin-bottom: 0.25rem; }
    .card .value { font-size: 1.5rem; font-weight: bold; }
    table { width: 100%; border-collapse: collapse; background: white; border-radius: 8px; overflow: hidden; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }
    th, td { padding: 0.75rem 1rem; text-align: left; border-bottom: 1px solid #eee; }
    th { background: #f8f8f8; font-weight: 600; font-size: 0.875rem; }
    .badge { display: inline-block; padding: 0.25rem 0.5rem; border-radius: 4px; font-size: 0.75rem; font-weight: 600; }
    .badge-critical { background: #fef2f2; color: #dc2626; }
    .badge-serious { background: #fff7ed; color: #ea580c; }
    .badge-moderate { background: #fefce8; color: #ca8a04; }
    .badge-minor { background: #f0f9ff; color: #0284c7; }
    .badge-high { background: #f0fdf4; color: #16a34a; }
    .badge-medium { background: #fefce8; color: #ca8a04; }
    .badge-low { background: #fef2f2; color: #dc2626; }
    .critical td { background: #fef2f2; }
    .serious td { background: #fff7ed; }
    .moderate td { background: #fefce8; }
    .minor td { background: #f0f9ff; }
    .metadata { color: #666; font-size: 0.875rem; margin-bottom: 1rem; }
  </style>
</head>
<body>
  <div class="container">
    <h1>TPT AccessFix Report</h1>
    <div class="metadata">
      Generated: ${result.timestamp} | Framework: ${result.metadata.framework} | Files: ${result.metadata.fileCount} | Duration: ${result.metadata.duration}ms
    </div>
    <div class="score">${summary.score}/100</div>
    <div class="summary-cards">
      <div class="card"><h3>Total Violations</h3><div class="value">${summary.totalViolations}</div></div>
      <div class="card"><h3>Critical</h3><div class="value" style="color:#dc2626">${summary.critical}</div></div>
      <div class="card"><h3>Serious</h3><div class="value" style="color:#ea580c">${summary.serious}</div></div>
      <div class="card"><h3>Moderate</h3><div class="value" style="color:#ca8a04">${summary.moderate}</div></div>
      <div class="card"><h3>Minor</h3><div class="value" style="color:#0284c7">${summary.minor}</div></div>
      <div class="card"><h3>Auto-Fixable</h3><div class="value" style="color:#16a34a">${summary.autoFixable}</div></div>
      <div class="card"><h3>Review Required</h3><div class="value" style="color:#ca8a04">${summary.reviewRequired}</div></div>
      <div class="card"><h3>Educational</h3><div class="value" style="color:#6366f1">${summary.educationalOnly}</div></div>
    </div>
    <h2>Violations</h2>
    <table>
      <thead>
        <tr>
          <th>#</th>
          <th>Rule</th>
          <th>WCAG</th>
          <th>Severity</th>
          <th>Description</th>
          <th>Confidence</th>
          <th>Location</th>
        </tr>
      </thead>
      <tbody>
        ${violationRows}
      </tbody>
    </table>
  </div>
</body>
</html>`;
  }

  private generateJUnit(result: AuditResult): string {
    const testCases = result.violations.map(v => `
    <testcase name="${v.ruleId}" classname="${v.source.file}" time="0">
      <failure message="${v.description}" type="${v.severity}">
        <![CDATA[${v.helpText}
Location: ${v.source.file}:${v.source.line}
WCAG: ${v.wcagCriteria.join(', ')}
Snippet: ${v.snippet}]]>
      </failure>
    </testcase>`).join('\n');

    return `<?xml version="1.0" encoding="UTF-8"?>
<testsuite name="tpt-accessfix" tests="${result.violations.length}" failures="${result.violations.length}" errors="0" time="${result.metadata.duration / 1000}">
  <properties>
    <property name="framework" value="${result.metadata.framework}"/>
    <property name="score" value="${result.summary.score}"/>
    <property name="timestamp" value="${result.timestamp}"/>
  </properties>
  ${testCases}
</testsuite>`;
  }

  private generateSARIF(result: AuditResult): string {
    const results = result.violations.map(v => ({
      ruleId: v.ruleId,
      level: v.severity === 'critical' ? 'error' : v.severity === 'serious' ? 'warning' : 'note',
      message: {
        text: `${v.description}\n${v.helpText}\nWCAG: ${v.wcagCriteria.join(', ')}`,
      },
      locations: [{
        physicalLocation: {
          artifactLocation: { uri: v.source.file },
          region: {
            startLine: v.source.line,
            startColumn: v.source.column,
            endLine: v.source.endLine,
            endColumn: v.source.endColumn,
          },
        },
      }],
    }));

    return JSON.stringify({
      $schema: 'https://raw.githubusercontent.com/oasis-tcs/sarif-spec/master/Schemata/sarif-schema-2.1.0.json',
      version: '2.1.0',
      runs: [{
        tool: {
          driver: {
            name: 'TPT AccessFix',
            version: result.metadata.engineVersion,
            informationUri: 'https://github.com/tpt-accessfix/tpt-accessfix',
          },
        },
        results,
        properties: {
          score: result.summary.score,
          framework: result.metadata.framework,
        },
      }],
    }, null, 2);
  }

  private generateMarkdown(result: AuditResult): string {
    const { summary, violations, metadata } = result;

    const severityEmoji: Record<string, string> = {
      critical: '🔴',
      serious: '🟠',
      moderate: '🟡',
      minor: '🔵',
    };

    const violationList = violations.map(v =>
      `| ${severityEmoji[v.severity]} ${v.ruleId} | ${v.wcagCriteria.join(', ')} | ${v.severity} | ${v.confidence} | ${v.description} | \`${v.source.file}:${v.source.line}\` |`
    ).join('\n');

    return `# TPT AccessFix Accessibility Report

**Generated:** ${result.timestamp}
**Framework:** ${metadata.framework}
**Files Scanned:** ${metadata.fileCount}
**Duration:** ${metadata.duration}ms

## Score: ${summary.score}/100

## Summary

| Metric | Count |
|--------|-------|
| Total Violations | ${summary.totalViolations} |
| 🔴 Critical | ${summary.critical} |
| 🟠 Serious | ${summary.serious} |
| 🟡 Moderate | ${summary.moderate} |
| 🔵 Minor | ${summary.minor} |
| ✅ Auto-Fixable | ${summary.autoFixable} |
| 👁️ Review Required | ${summary.reviewRequired} |
| 📚 Educational | ${summary.educationalOnly} |

## Violations

| Rule | WCAG | Severity | Confidence | Description | Location |
|------|------|----------|------------|-------------|----------|
${violationList}

## Remediation

${result.remediations.map(r => `### ${r.description}
- **Confidence:** ${r.confidence}
- **Risk:** ${r.risk}
- **Explanation:** ${r.explanation}
- **WCAG Reference:** [${r.wcagReference}](${r.wcagReference})

\`\`\`diff
- ${r.before}
+ ${r.after}
\`\`\`
`).join('\n')}
`;
  }
}

export function computeSummary(result: AuditResult): AuditSummary {
  const violations = result.violations;
  return {
    totalViolations: violations.length,
    critical: violations.filter(v => v.severity === 'critical').length,
    serious: violations.filter(v => v.severity === 'serious').length,
    moderate: violations.filter(v => v.severity === 'moderate').length,
    minor: violations.filter(v => v.severity === 'minor').length,
    autoFixable: violations.filter(v => v.confidence === 'high').length,
    reviewRequired: violations.filter(v => v.confidence === 'medium').length,
    educationalOnly: violations.filter(v => v.confidence === 'low').length,
    passes: 0,
    score: computeScore(violations),
  };
}

function computeScore(violations: { severity: string; impact: number }[]): number {
  if (violations.length === 0) return 100;

  const totalImpact = violations.reduce((sum, v) => sum + v.impact, 0);
  const maxPossibleImpact = violations.length * 100;
  const rawScore = 100 - (totalImpact / maxPossibleImpact) * 100;

  return Math.max(0, Math.round(rawScore));
}

export function createSnapshot(result: AuditResult): ScoreSnapshot {
  return {
    timestamp: result.timestamp,
    score: result.summary.score,
    violations: result.summary.totalViolations,
    critical: result.summary.critical,
    serious: result.summary.serious,
    moderate: result.summary.moderate,
    minor: result.summary.minor,
    framework: result.metadata.framework,
    fileCount: result.metadata.fileCount,
  };
}

export function computeTrend(snapshots: ScoreSnapshot[]): TrendData {
  if (snapshots.length === 0) {
    return {
      snapshots: [],
      startDate: '',
      endDate: '',
      overallChange: 0,
      averageScore: 0,
      bestScore: 0,
      worstScore: 0,
    };
  }

  const sorted = [...snapshots].sort(
    (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
  );

  const scores = sorted.map((s) => s.score);
  const overallChange = scores.length > 1 ? scores[scores.length - 1] - scores[0] : 0;

  return {
    snapshots: sorted,
    startDate: sorted[0].timestamp,
    endDate: sorted[sorted.length - 1].timestamp,
    overallChange,
    averageScore: Math.round(scores.reduce((a, b) => a + b, 0) / scores.length),
    bestScore: Math.max(...scores),
    worstScore: Math.min(...scores),
  };
}

export function compareBenchmark(
  projectScore: number,
  benchmark: IndustryBenchmark
): BenchmarkComparison {
  const percentile = calculatePercentile(projectScore, benchmark);
  const rank = determineRank(projectScore, benchmark);

  return {
    projectScore,
    industryAverage: benchmark.averageScore,
    percentile,
    rank,
    gapToTop: Math.max(0, benchmark.topPercentile - projectScore),
    gapToAverage: benchmark.averageScore - projectScore,
  };
}

function calculatePercentile(score: number, benchmark: IndustryBenchmark): number {
  if (score >= benchmark.topPercentile) return 100;
  if (score <= benchmark.bottomPercentile) return 0;

  const range = benchmark.topPercentile - benchmark.bottomPercentile;
  const position = score - benchmark.bottomPercentile;
  return Math.round((position / range) * 100);
}

function determineRank(
  score: number,
  benchmark: IndustryBenchmark
): 'top' | 'above-average' | 'average' | 'below-average' | 'bottom' {
  if (score >= benchmark.topPercentile) return 'top';
  if (score >= benchmark.averageScore) return 'above-average';
  if (score >= benchmark.averageScore - 10) return 'average';
  if (score >= benchmark.bottomPercentile) return 'below-average';
  return 'bottom';
}

const WCAG_REQUIREMENTS: Record<WCAGLevel, ComplianceRequirement[]> = {
  [WCAGLevel.A]: [
    {
      criterion: '1.1.1',
      description: 'Non-text Content',
      level: WCAGLevel.A,
      status: 'fail',
      evidence: '',
      recommendations: ['Add alt text to all images', 'Use aria-label for icons'],
    },
    {
      criterion: '1.3.1',
      description: 'Info and Relationships',
      level: WCAGLevel.A,
      status: 'fail',
      evidence: '',
      recommendations: ['Use semantic HTML elements', 'Add ARIA landmarks'],
    },
    {
      criterion: '2.1.1',
      description: 'Keyboard',
      level: WCAGLevel.A,
      status: 'fail',
      evidence: '',
      recommendations: ['Ensure all interactive elements are keyboard accessible'],
    },
    {
      criterion: '2.4.1',
      description: 'Bypass Blocks',
      level: WCAGLevel.A,
      status: 'fail',
      evidence: '',
      recommendations: ['Add skip navigation link'],
    },
    {
      criterion: '2.4.2',
      description: 'Page Titled',
      level: WCAGLevel.A,
      status: 'fail',
      evidence: '',
      recommendations: ['Add descriptive page title'],
    },
    {
      criterion: '3.1.1',
      description: 'Language of Page',
      level: WCAGLevel.A,
      status: 'fail',
      evidence: '',
      recommendations: ['Add lang attribute to html element'],
    },
    {
      criterion: '4.1.2',
      description: 'Name, Role, Value',
      level: WCAGLevel.A,
      status: 'fail',
      evidence: '',
      recommendations: ['Add ARIA roles to custom elements'],
    },
  ],
  [WCAGLevel.AA]: [
    {
      criterion: '1.4.3',
      description: 'Contrast (Minimum)',
      level: WCAGLevel.AA,
      status: 'fail',
      evidence: '',
      recommendations: ['Ensure 4.5:1 contrast ratio for normal text'],
    },
    {
      criterion: '1.4.11',
      description: 'Non-text Contrast',
      level: WCAGLevel.AA,
      status: 'fail',
      evidence: '',
      recommendations: ['Ensure 3:1 contrast for UI components'],
    },
    {
      criterion: '2.4.7',
      description: 'Focus Visible',
      level: WCAGLevel.AA,
      status: 'fail',
      evidence: '',
      recommendations: ['Add visible focus indicators'],
    },
    {
      criterion: '2.5.8',
      description: 'Target Size',
      level: WCAGLevel.AA,
      status: 'fail',
      evidence: '',
      recommendations: ['Ensure interactive targets are at least 24x24 CSS pixels'],
    },
  ],
  [WCAGLevel.AAA]: [
    {
      criterion: '1.4.6',
      description: 'Contrast (Enhanced)',
      level: WCAGLevel.AAA,
      status: 'fail',
      evidence: '',
      recommendations: ['Ensure 7:1 contrast ratio for normal text'],
    },
    {
      criterion: '1.4.12',
      description: 'Text Spacing',
      level: WCAGLevel.AAA,
      status: 'fail',
      evidence: '',
      recommendations: ['Support text spacing adjustments'],
    },
    {
      criterion: '2.4.13',
      description: 'Focus Appearance',
      level: WCAGLevel.AAA,
      status: 'fail',
      evidence: '',
      recommendations: ['Ensure focus indicators are prominent'],
    },
  ],
};

export function generateComplianceReport(
  result: AuditResult,
  projectName: string,
  wcagLevel: WCAGLevel
): ComplianceReport {
  const requirements = WCAG_REQUIREMENTS[wcagLevel].map((req) => ({
    ...req,
    status: evaluateRequirementStatus(req.criterion, result),
    evidence: generateEvidence(req.criterion, result),
  }));

  const passedCount = requirements.filter((r) => r.status === 'pass').length;
  const complianceScore = Math.round((passedCount / requirements.length) * 100);
  const overallStatus =
    complianceScore >= 100
      ? 'compliant'
      : complianceScore >= 70
        ? 'partially-compliant'
        : 'non-compliant';

  return {
    projectName,
    generatedAt: new Date().toISOString(),
    framework: result.metadata.framework,
    wcagLevel,
    overallStatus,
    complianceScore,
    summary: result.summary,
    violations: result.violations,
    requirements,
    legalDisclaimer:
      'This report is generated by automated accessibility testing tools. While comprehensive, automated testing cannot catch all accessibility issues. Manual testing with assistive technologies is recommended for complete WCAG compliance verification.',
  };
}

function evaluateRequirementStatus(
  criterion: string,
  result: AuditResult
): 'pass' | 'fail' | 'partial' | 'not-applicable' {
  const relatedViolations = result.violations.filter(
    (v) => v.wcagCriteria.includes(criterion)
  );

  if (relatedViolations.length === 0) return 'pass';

  const hasCritical = relatedViolations.some((v) => v.severity === 'critical');
  if (hasCritical) return 'fail';

  const hasSerious = relatedViolations.some((v) => v.severity === 'serious');
  if (hasSerious) return 'partial';

  return 'fail';
}

function generateEvidence(criterion: string, result: AuditResult): string {
  const relatedViolations = result.violations.filter(
    (v) => v.wcagCriteria.includes(criterion)
  );

  if (relatedViolations.length === 0) {
    return `No violations found for WCAG ${criterion}`;
  }

  return relatedViolations
    .map(
      (v) =>
        `${v.severity.toUpperCase()}: ${v.description} at ${v.source.file}:${v.source.line}`
    )
    .join('\n');
}

export function generateTrendReport(trend: TrendData): string {
  const changeDirection = trend.overallChange >= 0 ? 'improved' : 'declined';
  const changeSymbol = trend.overallChange >= 0 ? '+' : '';

  return `# Accessibility Trend Analysis

## Overview
- **Period:** ${trend.startDate} to ${trend.endDate}
- **Overall Change:** ${changeSymbol}${trend.overallChange} points (${changeDirection})
- **Average Score:** ${trend.averageScore}/100
- **Best Score:** ${trend.bestScore}/100
- **Worst Score:** ${trend.worstScore}/100

## Score History

| Date | Score | Violations | Trend |
|------|-------|------------|-------|
${trend.snapshots
  .map(
    (s) =>
      `| ${s.timestamp} | ${s.score}/100 | ${s.violations} | ${s.score >= trend.averageScore ? '▲' : '▼'} |`
  )
  .join('\n')}

## Recommendations

${generateTrendRecommendations(trend)}
`;
}

function generateTrendRecommendations(trend: TrendData): string {
  const recommendations: string[] = [];

  if (trend.overallChange < -10) {
    recommendations.push('- **Critical:** Accessibility score has declined significantly. Immediate review recommended.');
  } else if (trend.overallChange < 0) {
    recommendations.push('- **Warning:** Score is trending downward. Monitor and address regressions.');
  } else if (trend.overallChange > 10) {
    recommendations.push('- **Excellent:** Significant improvement in accessibility score. Keep up the good work!');
  } else {
    recommendations.push('- **Info:** Score is relatively stable. Continue monitoring for improvements.');
  }

  if (trend.worstScore < 60) {
    recommendations.push('- **Alert:** At least one scan scored below 60. Review critical issues.');
  }

  return recommendations.join('\n');
}

export function generateBenchmarkReport(comparison: BenchmarkComparison, industry: string): string {
  const rankDescription: Record<string, string> = {
    top: 'Top tier - exceeding industry standards',
    'above-average': 'Above average - performing well',
    average: 'Average - meeting industry standards',
    'below-average': 'Below average - needs improvement',
    bottom: 'Bottom tier - significant issues',
  };

  return `# Industry Benchmark Comparison

## Project Performance
- **Your Score:** ${comparison.projectScore}/100
- **Industry Average (${industry}):** ${comparison.industryAverage}/100
- **Your Percentile:** ${comparison.percentile}th percentile
- **Ranking:** ${rankDescription[comparison.rank]}

## Gap Analysis
- **Gap to Industry Average:** ${comparison.gapToAverage > 0 ? `+${comparison.gapToAverage}` : comparison.gapToAverage} points
- **Gap to Top Performers:** ${comparison.gapToTop} points

## Recommendations

${generateBenchmarkRecommendations(comparison)}
`;
}

function generateBenchmarkRecommendations(comparison: BenchmarkComparison): string {
  const recommendations: string[] = [];

  if (comparison.rank === 'top') {
    recommendations.push('- **Maintain Excellence:** Your project is a leader in accessibility. Continue best practices.');
  } else if (comparison.rank === 'above-average') {
    recommendations.push('- **Strong Performance:** You are above industry average. Focus on reaching top tier.');
  } else if (comparison.rank === 'average') {
    recommendations.push('- **Room for Improvement:** You are at industry average. Implement best practices to exceed it.');
  } else if (comparison.rank === 'below-average') {
    recommendations.push('- **Needs Attention:** Your score is below average. Prioritize accessibility improvements.');
  } else {
    recommendations.push('- **Urgent Action Required:** Your score is significantly below industry standards. Immediate remediation needed.');
  }

  if (comparison.gapToAverage > 10) {
    recommendations.push('- **Priority:** Address the gap to industry average by focusing on high-impact violations.');
  }

  return recommendations.join('\n');
}
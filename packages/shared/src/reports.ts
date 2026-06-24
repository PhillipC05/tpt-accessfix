import type { AuditResult, AuditSummary } from './types.js';
import { OutputFormat } from './enums.js';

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
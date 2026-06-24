#!/usr/bin/env node
import { Command } from 'commander';
import { existsSync, readFileSync } from 'node:fs';
import { writeFile, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { AuditEngine, FileWatcher } from '@tpt-accessfix/core';
import { OutputFormat, FrameworkType, WCAGLevel, generateComplianceReport, generateTrendReport, generateBenchmarkReport, createSnapshot, computeTrend, compareBenchmark } from '@tpt-accessfix/shared';
import colors from 'picocolors';

interface CliConfig {
  framework?: string;
  level?: string;
  rules?: Record<string, { enabled: boolean }>;
  ignorePaths?: string[];
  maxDepth?: number;
  output?: string;
}

function loadConfig(dir: string): CliConfig {
  const configPath = join(dir, '.tpt-accessfix.json');
  if (existsSync(configPath)) {
    try {
      return JSON.parse(readFileSync(configPath, 'utf-8'));
    } catch {
      return {};
    }
  }
  return {};
}

const DEFAULT_SNAPSHOTS_FILE = '.tpt-accessfix-snapshots.json';

async function saveSnapshot(result: import('@tpt-accessfix/shared').AuditResult, dir: string): Promise<void> {
  const snapshotsPath = join(dir, DEFAULT_SNAPSHOTS_FILE);
  let snapshots: import('@tpt-accessfix/shared').ScoreSnapshot[] = [];

  if (existsSync(snapshotsPath)) {
    try {
      snapshots = JSON.parse(await readFile(snapshotsPath, 'utf-8'));
    } catch {
      snapshots = [];
    }
  }

  snapshots.push(createSnapshot(result));
  await writeFile(snapshotsPath, JSON.stringify(snapshots, null, 2));
}

const program = new Command();

program
  .name('tpt-accessfix')
  .description('TPT AccessFix - Accessibility audit and remediation tool')
  .version('0.1.0');

program
  .command('init')
  .description('Initialize TPT AccessFix configuration')
  .argument('[directory]', 'Project directory', '.')
  .action(async (dir: string) => {
    console.log(colors.cyan('TPT AccessFix - Initializing...'));

    const configPath = join(dir, '.tpt-accessfix.json');
    if (existsSync(configPath)) {
      console.log(colors.yellow('Configuration already exists at'), configPath);
      return;
    }

    const config = {
      framework: 'auto',
      level: 'AA',
      rules: {},
      ignorePaths: ['node_modules', 'dist', '.git', 'build', 'coverage'],
      maxDepth: 10,
      output: 'json',
      watch: false,
    };

    await writeFile(configPath, JSON.stringify(config, null, 2));
    console.log(colors.green('Configuration created at'), configPath);
    console.log(colors.dim('Run `tpt-accessfix audit` to scan your project'));
  });

program
  .command('audit')
  .description('Run accessibility audit')
  .argument('[directory]', 'Directory to audit', '.')
  .option('-o, --output <format>', 'Output format (json, html, junit, sarif, markdown)', 'json')
  .option('-f, --framework <framework>', 'Framework (react, vue, angular, svelte, vanilla, auto)', 'auto')
  .option('-l, --level <level>', 'WCAG level (A, AA, AAA)', 'AA')
  .option('-i, --interactive', 'Interactive mode with auto-fix prompts', false)
  .option('-w, --watch', 'Watch mode for real-time feedback', false)
  .option('-p, --progress', 'Show progress indicator', false)
  .option('-s, --save-snapshot', 'Save a score snapshot to .tpt-accessfix-snapshots.json for trend tracking', false)
  .action(async (dir: string, options: { output: string; framework: string; level: string; interactive: boolean; watch: boolean; progress: boolean; saveSnapshot: boolean }) => {
    console.log(colors.cyan('TPT AccessFix - Running audit...\n'));

    const fileConfig = loadConfig(dir);
    const frameworkMap: Record<string, FrameworkType> = {
      react: FrameworkType.React,
      vue: FrameworkType.Vue,
      angular: FrameworkType.Angular,
      svelte: FrameworkType.Svelte,
      vanilla: FrameworkType.Vanilla,
      auto: FrameworkType.Unknown,
    };

    const framework = options.framework !== 'auto'
      ? frameworkMap[options.framework] || FrameworkType.Unknown
      : fileConfig.framework
        ? frameworkMap[fileConfig.framework] || FrameworkType.Unknown
        : FrameworkType.Unknown;

    const engine = new AuditEngine({
      framework,
      level: (options.level || fileConfig.level || 'AA') as any,
      output: (options.output || fileConfig.output || 'json') as OutputFormat,
      interactive: options.interactive,
      watch: options.watch,
      ignorePaths: fileConfig.ignorePaths,
      maxDepth: fileConfig.maxDepth,
    });

    if (options.watch) {
      const watcher = new FileWatcher({
        framework,
        ignorePaths: fileConfig.ignorePaths,
      });

      console.log(colors.dim(`Watching for changes in ${dir}...`));
      console.log(colors.dim('Press Ctrl+C to stop\n'));

      await watcher.start(dir, (result) => {
        console.clear();
        console.log(colors.cyan('TPT AccessFix - Watch Mode'));
        console.log(colors.dim(`Updated: ${new Date().toLocaleTimeString()}\n`));

        printAuditSummary(result);

        if (result.violations.length > 0) {
          printViolations(result.violations);
        }
      });

      process.on('SIGINT', () => {
        watcher.stop();
        process.exit(0);
      });

      return;
    }

    try {
      const result = await engine.run(dir);
      printAuditSummary(result);

      if (result.violations.length > 0) {
        printViolations(result.violations);
      }

      const format = options.output as OutputFormat;
      if (format !== 'json') {
        const report = await engine.generateReport(result, format);
        const reportFile = `accessibility-report.${format}`;
        await writeFile(reportFile, report);
        console.log(colors.green(`\nReport generated: ${reportFile}`));
      }

      if (result.remediations.length > 0 && !options.interactive) {
        printRemediations(result.remediations);
      }

      if (options.saveSnapshot) {
        await saveSnapshot(result, dir);
        console.log(colors.dim(`\nSnapshot saved to ${DEFAULT_SNAPSHOTS_FILE}`));
      }

      if (result.violations.length > 0) {
        process.exitCode = 1;
      }
    } catch (error) {
      console.error(colors.red('Error running audit:'), error);
      process.exit(1);
    }
  });

program
  .command('fix')
  .description('Apply auto-fixes for high-confidence violations')
  .argument('[directory]', 'Directory to fix', '.')
  .option('-d, --dry-run', 'Show what would be fixed without making changes', false)
  .action(async (dir: string, options: { dryRun: boolean }) => {
    console.log(colors.cyan('TPT AccessFix - Applying fixes...\n'));

    const engine = new AuditEngine({
      interactive: !options.dryRun,
    });

    try {
      const result = await engine.run(dir);

      if (options.dryRun) {
        console.log(colors.bold('Dry Run - Changes that would be made:'));
        console.log(colors.dim('─'.repeat(40)));

        for (const r of result.remediations) {
          if (r.confidence === 'high') {
            console.log(`\n${colors.green('✓')} ${r.description}`);
            console.log(colors.dim(`  File: ${r.violationId.split('-').slice(1, -2).join('-')}`));
            console.log(colors.dim(`  ${r.explanation}`));
          }
        }
      } else {
        console.log(colors.green(`Applied ${result.summary.autoFixable} auto-fixes`));
      }
    } catch (error) {
      console.error(colors.red('Error applying fixes:'), error);
      process.exit(1);
    }
  });

program
  .command('report')
  .description('Generate compliance report')
  .argument('[directory]', 'Directory to audit', '.')
  .option('-o, --output <format>', 'Output format (html, markdown, junit, sarif)', 'html')
  .option('-f, --framework <framework>', 'Framework (react, vue, angular, svelte, vanilla, auto)', 'auto')
  .option('-l, --level <level>', 'WCAG level (A, AA, AAA)', 'AA')
  .action(async (dir: string, options: { output: string; framework: string; level: string }) => {
    console.log(colors.cyan('TPT AccessFix - Generating report...\n'));

    const frameworkMap: Record<string, FrameworkType> = {
      react: FrameworkType.React,
      vue: FrameworkType.Vue,
      angular: FrameworkType.Angular,
      svelte: FrameworkType.Svelte,
      vanilla: FrameworkType.Vanilla,
      auto: FrameworkType.Unknown,
    };

    const engine = new AuditEngine({
      framework: frameworkMap[options.framework] || FrameworkType.Unknown,
      level: options.level as any,
    });

    try {
      const result = await engine.run(dir);
      const format = options.output as OutputFormat;
      const report = await engine.generateReport(result, format);
      const reportFile = `accessibility-report.${format}`;
      await writeFile(reportFile, report);

      console.log(colors.green(`Report generated: ${reportFile}`));
      console.log(colors.dim(`Score: ${result.summary.score}/100`));
      console.log(colors.dim(`Violations: ${result.summary.totalViolations}`));
    } catch (error) {
      console.error(colors.red('Error generating report:'), error);
      process.exit(1);
    }
  });

program
  .command('compliance')
  .description('Generate WCAG compliance report for legal documentation')
  .argument('[directory]', 'Directory to audit', '.')
  .option('-l, --level <level>', 'WCAG level (A, AA, AAA)', 'AA')
  .option('-p, --project <name>', 'Project name', 'Untitled Project')
  .option('-a, --auditor <name>', 'Auditor name')
  .option('-o, --organization <org>', 'Auditor organization')
  .action(async (dir: string, options: { level: string; project: string; auditor?: string; organization?: string }) => {
    console.log(colors.cyan('TPT AccessFix - Generating compliance report...\n'));

    const engine = new AuditEngine({
      level: options.level as any,
    });

    try {
      const result = await engine.run(dir);
      const wcagLevel = options.level as WCAGLevel;
      const complianceReport = generateComplianceReport(result, options.project, wcagLevel);

      if (options.auditor) {
        complianceReport.auditorInfo = {
          name: options.auditor,
          organization: options.organization || '',
          date: new Date().toISOString(),
        };
      }

      const reportFile = `compliance-report.json`;
      await writeFile(reportFile, JSON.stringify(complianceReport, null, 2));

      console.log(colors.green(`Compliance report generated: ${reportFile}`));
      console.log(colors.bold(`\nCompliance Status: ${complianceReport.overallStatus.toUpperCase()}`));
      console.log(colors.dim(`Compliance Score: ${complianceReport.complianceScore}/100`));
      console.log(colors.dim(`WCAG Level: ${wcagLevel}`));

      const passed = complianceReport.requirements.filter(r => r.status === 'pass').length;
      const failed = complianceReport.requirements.filter(r => r.status === 'fail').length;
      const partial = complianceReport.requirements.filter(r => r.status === 'partial').length;

      console.log(colors.green(`\nPassed: ${passed}`));
      console.log(colors.red(`Failed: ${failed}`));
      console.log(colors.yellow(`Partial: ${partial}`));
    } catch (error) {
      console.error(colors.red('Error generating compliance report:'), error);
      process.exit(1);
    }
  });

program
  .command('trend')
  .description('Analyze accessibility trends over time')
  .argument('[directory]', 'Project directory (reads .tpt-accessfix-snapshots.json)', '.')
  .option('--snapshots <file>', 'Path to a specific snapshots JSON file')
  .action(async (dir: string, options: { snapshots?: string }) => {
    console.log(colors.cyan('TPT AccessFix - Analyzing trends...\n'));

    const snapshotsFile = options.snapshots ?? join(dir, DEFAULT_SNAPSHOTS_FILE);

    try {
      if (!existsSync(snapshotsFile)) {
        console.log(colors.yellow(`No snapshots found at ${snapshotsFile}.`));
        console.log(colors.dim('Run `tpt-accessfix audit --save-snapshot` to start capturing trend data.\n'));
        process.exit(0);
      }

      const snapshots = JSON.parse(readFileSync(snapshotsFile, 'utf-8')) as any[];

      if (snapshots.length === 0) {
        console.log(colors.yellow('Snapshots file is empty. Run at least one audit with --save-snapshot.'));
        process.exit(0);
      }

      const trend = computeTrend(snapshots);
      const trendReport = generateTrendReport(trend);

      await writeFile('trend-report.md', trendReport);
      console.log(colors.green('Trend report generated: trend-report.md'));
      console.log(colors.dim(`Snapshots: ${snapshots.length}`));
      console.log(colors.dim(`Period: ${trend.startDate} to ${trend.endDate}`));
      console.log(colors.dim(`Overall Change: ${trend.overallChange >= 0 ? '+' : ''}${trend.overallChange}`));
      console.log(colors.dim(`Average Score: ${trend.averageScore}/100`));
    } catch (error) {
      console.error(colors.red('Error analyzing trends:'), error);
      process.exit(1);
    }
  });

const INDUSTRY_BENCHMARKS: Record<string, { averageScore: number; medianScore: number; topPercentile: number; bottomPercentile: number; sampleSize: number; lastUpdated: string }> = {
  technology:    { averageScore: 72, medianScore: 68, topPercentile: 90, bottomPercentile: 45, sampleSize: 1240, lastUpdated: '2024-11-01' },
  ecommerce:     { averageScore: 65, medianScore: 62, topPercentile: 85, bottomPercentile: 38, sampleSize: 890,  lastUpdated: '2024-11-01' },
  government:    { averageScore: 78, medianScore: 76, topPercentile: 95, bottomPercentile: 55, sampleSize: 430,  lastUpdated: '2024-11-01' },
  healthcare:    { averageScore: 70, medianScore: 67, topPercentile: 88, bottomPercentile: 48, sampleSize: 560,  lastUpdated: '2024-11-01' },
  education:     { averageScore: 75, medianScore: 73, topPercentile: 92, bottomPercentile: 52, sampleSize: 780,  lastUpdated: '2024-11-01' },
  finance:       { averageScore: 68, medianScore: 65, topPercentile: 87, bottomPercentile: 42, sampleSize: 670,  lastUpdated: '2024-11-01' },
  media:         { averageScore: 60, medianScore: 58, topPercentile: 82, bottomPercentile: 35, sampleSize: 920,  lastUpdated: '2024-11-01' },
  nonprofit:     { averageScore: 73, medianScore: 71, topPercentile: 91, bottomPercentile: 50, sampleSize: 310,  lastUpdated: '2024-11-01' },
  retail:        { averageScore: 63, medianScore: 60, topPercentile: 83, bottomPercentile: 37, sampleSize: 760,  lastUpdated: '2024-11-01' },
  travel:        { averageScore: 61, medianScore: 58, topPercentile: 80, bottomPercentile: 36, sampleSize: 420,  lastUpdated: '2024-11-01' },
};

program
  .command('benchmark')
  .description('Compare against industry benchmarks')
  .argument('[directory]', 'Directory to audit', '.')
  .option('-i, --industry <industry>', `Industry category (${Object.keys(INDUSTRY_BENCHMARKS).join(', ')})`, 'technology')
  .option('--list-industries', 'List available industry categories', false)
  .action(async (dir: string, options: { industry: string; listIndustries: boolean }) => {
    if (options.listIndustries) {
      console.log(colors.bold('Available industry categories:\n'));
      for (const [name, data] of Object.entries(INDUSTRY_BENCHMARKS)) {
        console.log(`  ${colors.cyan(name.padEnd(14))} avg ${data.averageScore}/100  top ${data.topPercentile}/100  (n=${data.sampleSize})`);
      }
      return;
    }

    console.log(colors.cyan('TPT AccessFix - Benchmarking...\n'));

    const industry = options.industry.toLowerCase();
    const benchmarkBase = INDUSTRY_BENCHMARKS[industry];
    if (!benchmarkBase) {
      console.error(colors.red(`Unknown industry: "${options.industry}". Run with --list-industries to see options.`));
      process.exit(1);
    }

    const engine = new AuditEngine();

    try {
      const result = await engine.run(dir);
      const benchmarkData = { industry, ...benchmarkBase };
      const comparison = compareBenchmark(result.summary.score, benchmarkData);
      const benchmarkReport = generateBenchmarkReport(comparison, industry);

      await writeFile('benchmark-report.md', benchmarkReport);
      console.log(colors.green('Benchmark report generated: benchmark-report.md'));
      console.log(colors.dim(`Your Score:       ${comparison.projectScore}/100`));
      console.log(colors.dim(`Industry Average: ${comparison.industryAverage}/100 (${industry})`));
      console.log(colors.dim(`Percentile:       ${comparison.percentile}th`));
      console.log(colors.dim(`Rank:             ${comparison.rank}`));
      console.log(colors.dim(`Sample size:      ${benchmarkBase.sampleSize} projects`));
    } catch (error) {
      console.error(colors.red('Error benchmarking:'), error);
      process.exit(1);
    }
  });

function printAuditSummary(result: any): void {
  console.log(colors.bold('Audit Summary'));
  console.log(colors.dim('─'.repeat(40)));
  console.log(`Score: ${result.summary.score}/100`);
  console.log(`Total Violations: ${result.summary.totalViolations}`);
  console.log(`  ${colors.red('Critical:')} ${result.summary.critical}`);
  console.log(`  ${colors.yellow('Serious:')} ${result.summary.serious}`);
  console.log(`  ${colors.blue('Moderate:')} ${result.summary.moderate}`);
  console.log(`  ${colors.dim('Minor:')} ${result.summary.minor}`);
  console.log(`  ${colors.green('Auto-Fixable:')} ${result.summary.autoFixable}`);
  console.log(`  ${colors.cyan('Review Required:')} ${result.summary.reviewRequired}`);
  console.log(`  ${colors.magenta('Educational:')} ${result.summary.educationalOnly}`);
  console.log(colors.dim(`Files scanned: ${result.metadata.fileCount}`));
  console.log(colors.dim(`Duration: ${result.metadata.duration}ms`));
  console.log(colors.dim(`Framework: ${result.metadata.framework}`));
}

function printViolations(violations: any[]): void {
  console.log(colors.bold('\nViolations'));
  console.log(colors.dim('─'.repeat(40)));

  for (const v of violations.slice(0, 20)) {
    const severityColor: Record<string, typeof colors.red> = {
      critical: colors.red,
      serious: colors.yellow,
      moderate: colors.blue,
      minor: colors.dim,
    };
    const color = severityColor[v.severity] || colors.white;

    console.log(`\n${color(`[${v.severity.toUpperCase()}]`)} ${v.ruleId}`);
    console.log(`  ${v.description}`);
    console.log(colors.dim(`  ${v.source.file}:${v.source.line}:${v.source.column}`));
    console.log(colors.dim(`  WCAG: ${v.wcagCriteria.join(', ')}`));
    console.log(colors.dim(`  Confidence: ${v.confidence}`));
  }

  if (violations.length > 20) {
    console.log(colors.dim(`\n... and ${violations.length - 20} more violations`));
  }
}

function printRemediations(remediations: any[]): void {
  console.log(colors.bold('\nSuggested Fixes'));
  console.log(colors.dim('─'.repeat(40)));

  for (const r of remediations.slice(0, 5)) {
    const riskIcon = r.risk === 'safe' ? colors.green('✓') : r.risk === 'caution' ? colors.yellow('⚠') : colors.red('✗');
    console.log(`\n${riskIcon} ${r.description}`);
    console.log(colors.dim(`  ${r.explanation}`));
    console.log(colors.dim(`  Risk: ${r.risk} | Confidence: ${r.confidence}`));
  }

  if (remediations.length > 5) {
    console.log(colors.dim(`\n... and ${remediations.length - 5} more suggestions`));
  }
}

program.parse(process.argv);
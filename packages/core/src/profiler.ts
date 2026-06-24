/**
 * TPT AccessFix - Codemod Performance Profiler
 * Profiles and optimizes codemod application performance.
 */

import { performance } from 'perf_hooks';
import * as fs from 'fs';
import * as path from 'path';

interface ProfileResult {
  codemod: string;
  iterations: number;
  totalTime: number;
  avgTime: number;
  opsPerSecond: number;
  memoryUsage: number;
}

interface ProfileReport {
  timestamp: string;
  results: ProfileResult[];
  recommendations: string[];
}

class CodemodProfiler {
  private iterations: number;
  private warmupIterations: number;

  constructor(iterations = 1000, warmupIterations = 100) {
    this.iterations = iterations;
    this.warmupIterations = warmupIterations;
  }

  async profileCodemod(
    name: string,
    fn: (input: string) => string,
    testInput: string
  ): Promise<ProfileResult> {
    // Warmup
    for (let i = 0; i < this.warmupIterations; i++) {
      fn(testInput);
    }

    // Profile
    const startMemory = process.memoryUsage().heapUsed;
    const startTime = performance.now();

    for (let i = 0; i < this.iterations; i++) {
      fn(testInput);
    }

    const endTime = performance.now();
    const endMemory = process.memoryUsage().heapUsed;

    const totalTime = endTime - startTime;
    const avgTime = totalTime / this.iterations;
    const opsPerSecond = (this.iterations / totalTime) * 1000;
    const memoryUsage = endMemory - startMemory;

    return {
      codemod: name,
      iterations: this.iterations,
      totalTime,
      avgTime,
      opsPerSecond,
      memoryUsage,
    };
  }

  async profileAllCodemods(): Promise<ProfileReport> {
    const testInputs = {
      altText: '<img src="test.jpg">',
      formLabel: '<input type="text">',
      semanticHtml: '<div class="header">Content</div>',
      headingHierarchy: '<h1>Title</h1><h3>Skip</h3>',
      keyboardSupport: '<div onClick={handleClick}>Click</div>',
      languageAttribute: '<html><head></head></html>',
      skipNavigation: '<main>Content</main>',
      focusIndicator: 'button { outline: none; }',
      ariaLive: '<div id="status"></div>',
      contrastColor: 'color: #999; background: white;',
    };

    const codemods = [
      {
        name: 'alt-text',
        fn: (input: string) => input.replace(/<img([^>]*)>/g, '<img$1 alt="">'),
        test: testInputs.altText,
      },
      {
        name: 'form-label',
        fn: (input: string) => input.replace(/<input([^>]*)>/g, '<label for="field"><input$1 id="field"></label>'),
        test: testInputs.formLabel,
      },
      {
        name: 'semantic-html',
        fn: (input: string) => input.replace(/<div class="header">/g, '<header>'),
        test: testInputs.semanticHtml,
      },
      {
        name: 'heading-hierarchy',
        fn: (input: string) => input.replace(/<h3>/g, '<h2>'),
        test: testInputs.headingHierarchy,
      },
      {
        name: 'keyboard-support',
        fn: (input: string) => input.replace(/onClick/g, 'onClick onKeyDown={handleKeyDown}'),
        test: testInputs.keyboardSupport,
      },
      {
        name: 'language-attribute',
        fn: (input: string) => input.replace(/<html>/g, '<html lang="en">'),
        test: testInputs.languageAttribute,
      },
      {
        name: 'skip-navigation',
        fn: (input: string) => '<a href="#main" class="skip-link">Skip to main</a>' + input,
        test: testInputs.skipNavigation,
      },
      {
        name: 'focus-indicator',
        fn: (input: string) => input.replace(/outline:\s*none/g, 'outline: 2px solid #005fcc'),
        test: testInputs.focusIndicator,
      },
      {
        name: 'aria-live',
        fn: (input: string) => input.replace(/<div id="status">/g, '<div id="status" aria-live="polite">'),
        test: testInputs.ariaLive,
      },
      {
        name: 'contrast-color',
        fn: (input: string) => input.replace(/color:\s*#999/g, 'color: #595959'),
        test: testInputs.contrastColor,
      },
    ];

    const results: ProfileResult[] = [];

    for (const codemod of codemods) {
      const result = await this.profileCodemod(codemod.name, codemod.fn, codemod.test);
      results.push(result);
    }

    // Sort by performance (ops/second descending)
    results.sort((a, b) => b.opsPerSecond - a.opsPerSecond);

    const recommendations = this.generateRecommendations(results);

    return {
      timestamp: new Date().toISOString(),
      results,
      recommendations,
    };
  }

  private generateRecommendations(results: ProfileResult[]): string[] {
    const recommendations: string[] = [];
    const avgOpsPerSecond = results.reduce((sum, r) => sum + r.opsPerSecond, 0) / results.length;

    // Check for slow codemods
    const slowCodemods = results.filter(r => r.opsPerSecond < avgOpsPerSecond * 0.5);
    if (slowCodemods.length > 0) {
      recommendations.push(
        `Optimize slow codemods: ${slowCodemods.map(r => r.codemod).join(', ')}`
      );
    }

    // Check for memory-heavy codemods
    const highMemory = results.filter(r => r.memoryUsage > 1024 * 1024); // > 1MB
    if (highMemory.length > 0) {
      recommendations.push(
        `Reduce memory usage for: ${highMemory.map(r => r.codemod).join(', ')}`
      );
    }

    // Check for regex compilation overhead
    recommendations.push(
      'Cache compiled regex patterns to avoid recompilation on each invocation'
    );

    // Check for string concatenation patterns
    recommendations.push(
      'Use template literals or array.join() for string building instead of concatenation'
    );

    return recommendations;
  }

  async saveReport(report: ProfileReport, outputPath: string): Promise<void> {
    const jsonReport = JSON.stringify(report, null, 2);
    fs.writeFileSync(outputPath, jsonReport);

    // Also generate human-readable summary
    const summary = this.generateSummary(report);
    fs.writeFileSync(outputPath.replace('.json', '-summary.md'), summary);
  }

  private generateSummary(report: ProfileReport): string {
    let summary = `# Codemod Performance Report\n\n`;
    summary += `Generated: ${report.timestamp}\n\n`;
    summary += `## Top Performers\n\n`;
    summary += `| Rank | Codemod | Ops/Sec | Avg Time (ms) |\n`;
    summary += `|------|---------|---------|---------------|\n`;

    report.results.slice(0, 5).forEach((r, i) => {
      summary += `| ${i + 1} | ${r.codemod} | ${r.opsPerSecond.toFixed(0)} | ${r.avgTime.toFixed(3)} |\n`;
    });

    summary += `\n## Recommendations\n\n`;
    report.recommendations.forEach(r => {
      summary += `- ${r}\n`;
    });

    return summary;
  }
}

// Run profiler if executed directly
if (require.main === module) {
  const profiler = new CodemodProfiler();
  profiler.profileAllCodemods().then(report => {
    console.log('Performance Report:');
    console.log(`- ${report.results.length} codemods profiled`);
    console.log(`- ${report.recommendations.length} recommendations`);

    const outputPath = path.join(__dirname, '..', 'profile-results.json');
    profiler.saveReport(report, outputPath).then(() => {
      console.log(`Report saved to ${outputPath}`);
    });
  });
}

export { CodemodProfiler, ProfileResult, ProfileReport };

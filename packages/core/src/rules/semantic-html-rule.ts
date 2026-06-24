import type { Rule, RuleContext, RuleResult } from '@tpt-accessfix/shared';
import { WCAGLevel, WCAGPrinciple, WCAGGuideline, ViolationCategory, ConfidenceLevel } from '@tpt-accessfix/shared';

const TAG_SUGGESTIONS: Record<string, { tag: string; role: string; description: string }> = {
  'header': { tag: 'header', role: 'banner', description: 'Use <header> for page headers instead of <div class="header">' },
  'footer': { tag: 'footer', role: 'contentinfo', description: 'Use <footer> for page footers instead of <div class="footer">' },
  'nav': { tag: 'nav', role: 'navigation', description: 'Use <nav> for navigation sections instead of <div class="nav">' },
  'main': { tag: 'main', role: 'main', description: 'Use <main> for primary content instead of <div class="main">' },
  'aside': { tag: 'aside', role: 'complementary', description: 'Use <aside> for complementary content instead of <div class="sidebar">' },
  'article': { tag: 'article', role: 'article', description: 'Use <article> for self-contained content instead of <div class="article">' },
  'section': { tag: 'section', role: 'region', description: 'Use <section> for thematic grouping instead of <div class="section">' },
};

const DIV_WITH_CLASS_WORDS = [
  { word: 'header', tag: 'header' },
  { word: 'footer', tag: 'footer' },
  { word: 'nav', tag: 'nav' },
  { word: 'navigation', tag: 'nav' },
  { word: 'main', tag: 'main' },
  { word: 'sidebar', tag: 'aside' },
  { word: 'article', tag: 'article' },
  { word: 'banner', tag: 'header' },
  { word: 'contentinfo', tag: 'footer' },
];

export class SemanticHtmlRule implements Rule {
  id = 'semantic-html';
  name = 'Use semantic HTML elements instead of divs';
  description = 'Replace non-semantic div elements with appropriate semantic HTML5 elements';
  wcagCriteria = ['1.3.1', '4.1.2'];
  level = WCAGLevel.A;
  category = ViolationCategory.SemanticHtml;

  evaluate(context: RuleContext): RuleResult {
    const violations: RuleResult['violations'] = [];

    const divRegex = /<div([^>]*class\s*=\s*["']([^"']*)["'][^>]*)>/gi;
    let match: RegExpExecArray | null;

    while ((match = divRegex.exec(context.content)) !== null) {
      const divTag = match[0];
      const classes = (match[2] || '').toLowerCase().split(/\s+/);

      for (const { word, tag } of DIV_WITH_CLASS_WORDS) {
        if (classes.includes(word) || classes.some(c => c.includes(word))) {
          violations.push({
            wcagCriteria: this.wcagCriteria,
            level: this.level,
            principle: WCAGPrinciple.Robust,
            guideline: WCAGGuideline.NameRoleValue,
            category: this.category,
            description: `Replace <div> with semantic <${tag}>`,
            helpText: TAG_SUGGESTIONS[tag]?.description || `Use <${tag}> instead of <div> for better accessibility and SEO.`,
            helpUrl: 'https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html',
            source: {
              file: context.file,
              line: this.getLineNumber(context.content, match.index),
              column: this.getColumnNumber(context.content, match.index),
            },
            snippet: divTag,
            severity: 'moderate',
            confidence: ConfidenceLevel.High,
            framework: context.framework,
            impact: 0,
            tags: ['wcag-aa', 'semantic-html', 'structure'],
            context: { suggestedTag: tag },
          });
          break;
        }
      }
    }

    return {
      violations,
      passed: violations.length === 0,
    };
  }

  private getLineNumber(content: string, index: number): number {
    return content.slice(0, index).split('\n').length;
  }

  private getColumnNumber(content: string, index: number): number {
    const lastNewline = content.lastIndexOf('\n', index);
    return index - lastNewline;
  }
}
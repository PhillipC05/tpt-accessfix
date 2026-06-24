import type { Remediation, AccessibilityViolation, ASTPatch } from './types.js';

export class RemediationGenerator {
  generate(violation: AccessibilityViolation): Remediation {
    const remediation = this.getRemediationTemplate(violation);
    return {
      violationId: violation.id,
      confidence: violation.confidence,
      description: remediation.description,
      before: remediation.before,
      after: remediation.after,
      astPatch: remediation.astPatch,
      explanation: remediation.explanation,
      risk: remediation.risk,
      wcagReference: this.getWCAGReference(violation),
    };
  }

  private getRemediationTemplate(violation: AccessibilityViolation): {
    description: string;
    before: string;
    after: string;
    astPatch?: ASTPatch[];
    explanation: string;
    risk: 'safe' | 'caution' | 'danger';
  } {
    switch (violation.category) {
      case 'images':
        return this.handleImageRemediation(violation);
      case 'aria':
        return this.handleAriaRemediation(violation);
      case 'keyboard':
        return this.handleKeyboardRemediation(violation);
      case 'color':
        return this.handleColorRemediation(violation);
      case 'focus':
        return this.handleFocusRemediation(violation);
      case 'forms':
        return this.handleFormsRemediation(violation);
      case 'semantic-html':
        return this.handleSemanticHtmlRemediation(violation);
      case 'structure':
        return this.handleStructureRemediation(violation);
      case 'language':
        return this.handleLanguageRemediation(violation);
      case 'navigation':
        return this.handleNavigationRemediation(violation);
      default:
        return this.handleGenericRemediation(violation);
    }
  }

  private handleImageRemediation(violation: AccessibilityViolation): {
    description: string;
    before: string;
    after: string;
    astPatch?: ASTPatch[];
    explanation: string;
    risk: 'safe' | 'caution' | 'danger';
  } {
    const hasNearbyText = violation.context?.nearbyText;
    if (hasNearbyText) {
      return {
        description: 'Add alt text from nearby context',
        before: violation.snippet,
        after: violation.snippet.replace(
          /<img([^>]*)>/i,
          `<img$1 alt="${hasNearbyText}">`,
        ),
        explanation: `The image has nearby text "${hasNearbyText}" that describes its content. This text has been used as the alt attribute.`,
        risk: 'safe',
      };
    }
    return {
      description: 'Add empty alt text for decorative image',
      before: violation.snippet,
      after: violation.snippet.replace(/<img([^>]*)>/i, '<img$1 alt="">'),
      explanation: 'This image appears to be decorative. An empty alt attribute tells screen readers to skip it.',
      risk: 'safe',
    };
  }

  private handleAriaRemediation(violation: AccessibilityViolation): {
    description: string;
    before: string;
    after: string;
    astPatch?: ASTPatch[];
    explanation: string;
    risk: 'safe' | 'caution' | 'danger';
  } {
    const suggestedRole = violation.context?.suggestedRole as string;
    return {
      description: `Add ARIA role "${suggestedRole}"`,
      before: violation.snippet,
      after: violation.snippet.replace(
        /<([a-z0-9-]+)([^>]*)>/i,
        `<$1 role="${suggestedRole}"$2>`,
      ),
      explanation: `Adding role="${suggestedRole}" ensures assistive technologies can identify this element's purpose.`,
      risk: 'caution',
    };
  }

  private handleKeyboardRemediation(violation: AccessibilityViolation): {
    description: string;
    before: string;
    after: string;
    astPatch?: ASTPatch[];
    explanation: string;
    risk: 'safe' | 'caution' | 'danger';
  } {
    return {
      description: 'Add keyboard event handlers',
      before: violation.snippet,
      after: violation.snippet.replace(
        /onClick=\{([^}]+)\}/g,
        'onClick={$1} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") $1; }}',
      ),
      explanation: 'Interactive elements need keyboard support. Added onKeyDown handler to match the onClick behavior.',
      risk: 'caution',
    };
  }

  private handleColorRemediation(violation: AccessibilityViolation): {
    description: string;
    before: string;
    after: string;
    astPatch?: ASTPatch[];
    explanation: string;
    risk: 'safe' | 'caution' | 'danger';
  } {
    const suggestedColors = violation.context?.suggestedColors as {
      foreground: string;
      background: string;
    };
    return {
      description: 'Update colors for sufficient contrast',
      before: violation.snippet,
      after: violation.snippet
        .replace(/color:\s*#[0-9a-fA-F]{3,6}/g, `color: ${suggestedColors.foreground}`)
        .replace(/background(?:-color)?:\s*#[0-9a-fA-F]{3,6}/g, `background-color: ${suggestedColors.background}`),
      explanation: `Updated colors to meet WCAG AA contrast ratio of 4.5:1. New foreground: ${suggestedColors.foreground}, background: ${suggestedColors.background}.`,
      risk: 'caution',
    };
  }

  private handleFocusRemediation(violation: AccessibilityViolation): {
    description: string;
    before: string;
    after: string;
    astPatch?: ASTPatch[];
    explanation: string;
    risk: 'safe' | 'caution' | 'danger';
  } {
    return {
      description: 'Add visible focus indicator',
      before: violation.snippet,
      after: `${violation.snippet}\n/* Add focus-visible styles */\n.element:focus-visible {\n  outline: 2px solid #4A90D9;\n  outline-offset: 2px;\n}`,
      explanation: 'A visible focus indicator is essential for keyboard navigation. Added focus-visible styles that appear only when using keyboard navigation.',
      risk: 'safe',
    };
  }

  private handleFormsRemediation(violation: AccessibilityViolation): {
    description: string;
    before: string;
    after: string;
    astPatch?: ASTPatch[];
    explanation: string;
    risk: 'safe' | 'caution' | 'danger';
  } {
    const fieldName = violation.context?.fieldName as string || 'input';
    return {
      description: 'Add form label',
      before: violation.snippet,
      after: violation.snippet.replace(
        /<input([^>]*)>/i,
        `<label htmlFor="${fieldName}">${fieldName}</label>\n<input id="${fieldName}"$1>`,
      ),
      explanation: 'Form inputs need associated labels for screen readers. Added a label element linked via the "for" attribute.',
      risk: 'safe',
    };
  }

  private handleSemanticHtmlRemediation(violation: AccessibilityViolation): {
    description: string;
    before: string;
    after: string;
    astPatch?: ASTPatch[];
    explanation: string;
    risk: 'safe' | 'caution' | 'danger';
  } {
    const suggestedTag = violation.context?.suggestedTag as string || 'div';
    return {
      description: `Replace div with semantic <${suggestedTag}>`,
      before: violation.snippet,
      after: violation.snippet
        .replace(/<div([^>]*)>/g, `<${suggestedTag}$1>`)
        .replace(/<\/div>/g, `</${suggestedTag}>`),
      explanation: `Using semantic HTML elements like <${suggestedTag}> improves accessibility by providing built-in roles and behaviors for assistive technologies.`,
      risk: 'safe',
    };
  }

  private handleStructureRemediation(violation: AccessibilityViolation): {
    description: string;
    before: string;
    after: string;
    astPatch?: ASTPatch[];
    explanation: string;
    risk: 'safe' | 'caution' | 'danger';
  } {
    return {
      description: 'Add proper heading hierarchy',
      before: violation.snippet,
      after: violation.snippet.replace(
        /<div[^>]*class="[^"]*heading[^"]*"[^>]*>/gi,
        '<h2>',
      ),
      explanation: 'Use proper heading elements (h1-h6) to create a logical document outline for screen readers.',
      risk: 'safe',
    };
  }

  private handleLanguageRemediation(violation: AccessibilityViolation): {
    description: string;
    before: string;
    after: string;
    astPatch?: ASTPatch[];
    explanation: string;
    risk: 'safe' | 'caution' | 'danger';
  } {
    const lang = violation.context?.language as string || 'en';
    return {
      description: 'Add lang attribute',
      before: violation.snippet,
      after: violation.snippet.replace(
        /<html([^>]*)>/i,
        `<html$1 lang="${lang}">`,
      ),
      explanation: `The lang attribute tells screen readers which language to use for pronunciation. Set to "${lang}".`,
      risk: 'safe',
    };
  }

  private handleNavigationRemediation(violation: AccessibilityViolation): {
    description: string;
    before: string;
    after: string;
    astPatch?: ASTPatch[];
    explanation: string;
    risk: 'safe' | 'caution' | 'danger';
  } {
    return {
      description: 'Add skip navigation link',
      before: violation.snippet,
      after: `<!-- Skip navigation link -->\n<a href="#main-content" class="skip-link">Skip to main content</a>\n${violation.snippet}\n<main id="main-content">`,
      explanation: 'A skip navigation link allows keyboard users to bypass repetitive navigation and go directly to the main content.',
      risk: 'safe',
    };
  }

  private handleGenericRemediation(violation: AccessibilityViolation): {
    description: string;
    before: string;
    after: string;
    astPatch?: ASTPatch[];
    explanation: string;
    risk: 'safe' | 'caution' | 'danger';
  } {
    return {
      description: 'Review accessibility issue',
      before: violation.snippet,
      after: violation.snippet,
      explanation: `This issue requires manual review. Refer to ${this.getWCAGReference(violation)} for guidance.`,
      risk: 'caution',
    };
  }

  private getWCAGReference(violation: AccessibilityViolation): string {
    return `https://www.w3.org/WAI/WCAG22/Understanding/${violation.wcagCriteria[0]?.replace(/\./g, '') || 'overview'}.html`;
  }
}
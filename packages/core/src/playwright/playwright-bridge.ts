import type { AccessibilityViolation } from '@tpt-accessfix/shared';
import { WCAGLevel, WCAGPrinciple, WCAGGuideline, ViolationCategory, ConfidenceLevel, FrameworkType } from '@tpt-accessfix/shared';

let chromium: any = null;

async function getChromium() {
  if (!chromium) {
    try {
      const playwright = await import('playwright');
      chromium = playwright.chromium;
    } catch {
      return null;
    }
  }
  return chromium;
}

interface A11yNode {
  role: string;
  name: string;
  description?: string;
  states: string[];
  properties: Record<string, string>;
  children: A11yNode[];
  domNode?: {
    nodeName: string;
    attributes: Record<string, string>;
  };
}

export class PlaywrightBridge {
  private browser: any = null;
  private page: any = null;

  async analyze(htmlFiles: string[]): Promise<AccessibilityViolation[]> {
    const violations: AccessibilityViolation[] = [];

    const chromium = await getChromium();
    if (!chromium) {
      console.warn('Playwright not available, skipping runtime analysis');
      return violations;
    }

    try {
      this.browser = await chromium.launch({ headless: true });
      this.page = await this.browser.newPage();

      for (const file of htmlFiles) {
        try {
          const fileViolations = await this.analyzeFile(file);
          violations.push(...fileViolations);
        } catch (error) {
          console.error(`Error analyzing ${file}:`, error);
        }
      }
    } catch (error) {
      console.error('Failed to launch browser:', error);
    } finally {
      await this.close();
    }

    return violations;
  }

  private async analyzeFile(filePath: string): Promise<AccessibilityViolation[]> {
    const violations: AccessibilityViolation[] = [];

    if (!this.page) return violations;

    try {
      const fileUrl = filePath.startsWith('file://') ? filePath : `file:///${filePath.replace(/\\/g, '/')}`;
      await this.page.goto(fileUrl, { waitUntil: 'networkidle', timeout: 10000 });

      // Get accessibility tree from Playwright
      const snapshot = await this.page.accessibility.snapshot({ interestingOnly: false });

      if (snapshot) {
        const runtimeViolations = this.analyzeA11yTree(snapshot, filePath);
        violations.push(...runtimeViolations);
      }

      // Run JavaScript-based checks in the browser context
      const jsViolations = await this.page.evaluate(() => {
        const violations: any[] = [];

        // Check for keyboard traps
        const focusableElements = document.querySelectorAll(
          'a[href], button, input, select, textarea, [tabindex]'
        );

        focusableElements.forEach(el => {
          const tabindex = el.getAttribute('tabindex');
          if (tabindex && parseInt(tabindex) < 0) {
            const htmlEl = el as HTMLElement;
            if (htmlEl.style.display !== 'none' && htmlEl.offsetParent !== null) {
              violations.push({
                ruleId: 'keyboard-trap-detection',
                description: 'Element with negative tabindex may trap keyboard focus',
                severity: 'serious',
                selector: el.tagName + (el.id ? `#${el.id}` : ''),
                snippet: el.outerHTML.slice(0, 200),
              });
            }
          }
        });

        // Check for missing landmark roles
        const hasMain = document.querySelector('main, [role="main"]');
        const hasNav = document.querySelector('nav, [role="navigation"]');

        if (!hasMain) {
          violations.push({
            ruleId: 'landmark-main',
            description: 'Page missing main landmark',
            severity: 'moderate',
            selector: 'body',
            snippet: '',
          });
        }

        if (!hasNav && document.querySelector('a[href]')) {
          violations.push({
            ruleId: 'landmark-navigation',
            description: 'Page has links but no navigation landmark',
            severity: 'minor',
            selector: 'body',
            snippet: '',
          });
        }

        // Check for duplicate IDs
        const allIds = document.querySelectorAll('[id]');
        const idMap = new Map<string, Element[]>();
        allIds.forEach(el => {
          const id = el.id;
          if (!idMap.has(id)) idMap.set(id, []);
          idMap.get(id)!.push(el);
        });

        idMap.forEach((elements, id) => {
          if (elements.length > 1) {
            violations.push({
              ruleId: 'duplicate-id',
              description: `Duplicate ID "${id}" found ${elements.length} times`,
              severity: 'serious',
              selector: `#${id}`,
              snippet: elements[0].outerHTML.slice(0, 100),
            });
          }
        });

        // Check for auto-playing media
        const videos = document.querySelectorAll('video[autoplay]');
        videos.forEach(video => {
          if (!(video as HTMLVideoElement).muted) {
            violations.push({
              ruleId: 'no-autoplay',
              description: 'Auto-playing video with audio may be disorienting',
              severity: 'serious',
              selector: 'video[autoplay]',
              snippet: (video as HTMLVideoElement).outerHTML.slice(0, 200),
            });
          }
        });

        return violations;
      });

      for (const v of jsViolations) {
        violations.push({
          id: `runtime-${v.ruleId}-${filePath}`,
          ruleId: v.ruleId,
          wcagCriteria: this.getWcagCriteria(v.ruleId),
          level: WCAGLevel.AA,
          principle: WCAGPrinciple.Operable,
          guideline: WCAGGuideline.NoKeyboardTrap,
          category: this.getCategory(v.ruleId),
          description: v.description,
          helpText: this.getHelpText(v.ruleId),
          helpUrl: this.getHelpUrl(v.ruleId),
          source: {
            file: filePath,
            line: 0,
            column: 0,
          },
          snippet: v.snippet || '',
          severity: v.severity as any,
          confidence: ConfidenceLevel.Medium,
          framework: FrameworkType.Unknown,
          impact: 0,
          tags: ['wcag-aa', 'runtime'],
        });
      }
    } catch (error) {
      console.error(`Error in analyzeFile for ${filePath}:`, error);
    }

    return violations;
  }

  private analyzeA11yTree(tree: A11yNode, filePath: string): AccessibilityViolation[] {
    const violations: AccessibilityViolation[] = [];

    // Check for images without accessible names
    if (tree.role === 'image' && !tree.name) {
      violations.push({
        id: `a11y-image-${filePath}-${Math.random()}`,
        ruleId: 'alt-text',
        wcagCriteria: ['1.1.1'],
        level: WCAGLevel.A,
        principle: WCAGPrinciple.Perceivable,
        guideline: WCAGGuideline.NonTextContent,
        category: ViolationCategory.Images,
        description: 'Image in accessibility tree has no accessible name',
        helpText: 'Images must have alt text or be marked as decorative.',
        helpUrl: 'https://www.w3.org/WAI/WCAG22/Understanding/non-text-content.html',
        source: { file: filePath, line: 0, column: 0 },
        snippet: tree.domNode?.nodeName || 'img',
        severity: 'critical',
        confidence: ConfidenceLevel.High,
        framework: FrameworkType.Unknown,
        impact: 0,
        tags: ['wcag-aa', 'images', 'runtime'],
      });
    }

    // Check for buttons/links without accessible names
    if ((tree.role === 'button' || tree.role === 'link') && !tree.name) {
      violations.push({
        id: `a11y-${tree.role}-${filePath}-${Math.random()}`,
        ruleId: tree.role === 'button' ? 'button-name' : 'link-name',
        wcagCriteria: ['4.1.2'],
        level: WCAGLevel.A,
        principle: WCAGPrinciple.Robust,
        guideline: WCAGGuideline.NameRoleValue,
        category: ViolationCategory.Aria,
        description: `${tree.role} element has no accessible name`,
        helpText: `Add text content, aria-label, or aria-labelledby to this ${tree.role}.`,
        helpUrl: 'https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html',
        source: { file: filePath, line: 0, column: 0 },
        snippet: tree.domNode?.nodeName || tree.role,
        severity: 'critical',
        confidence: ConfidenceLevel.High,
        framework: FrameworkType.Unknown,
        impact: 0,
        tags: ['wcag-aa', 'aria', 'runtime'],
      });
    }

    // Check for form elements without labels
    if (['textbox', 'combobox', 'listbox', 'slider'].includes(tree.role) && !tree.name) {
      violations.push({
        id: `a11y-form-${filePath}-${Math.random()}`,
        ruleId: 'form-labels',
        wcagCriteria: ['1.3.1', '3.3.2'],
        level: WCAGLevel.A,
        principle: WCAGPrinciple.Perceivable,
        guideline: WCAGGuideline.InfoAndRelationships,
        category: ViolationCategory.Forms,
        description: 'Form element has no accessible label',
        helpText: 'Add a label element, aria-label, or aria-labelledby.',
        helpUrl: 'https://www.w3.org/WAI/WCAG22/Understanding/labels-or-instructions.html',
        source: { file: filePath, line: 0, column: 0 },
        snippet: tree.domNode?.nodeName || tree.role,
        severity: 'critical',
        confidence: ConfidenceLevel.High,
        framework: FrameworkType.Unknown,
        impact: 0,
        tags: ['wcag-aa', 'forms', 'runtime'],
      });
    }

    // Check for elements with aria-hidden="true" that contain focusable elements
    if (tree.properties['aria-hidden'] === 'true') {
      const hasFocusable = this.containsFocusable(tree);
      if (hasFocusable) {
        violations.push({
          id: `a11y-aria-hidden-${filePath}-${Math.random()}`,
          ruleId: 'aria-hidden-focus',
          wcagCriteria: ['4.1.2'],
          level: WCAGLevel.A,
          principle: WCAGPrinciple.Robust,
          guideline: WCAGGuideline.NameRoleValue,
          category: ViolationCategory.Aria,
          description: 'Element with aria-hidden contains focusable children',
          helpText: 'Remove aria-hidden or add tabindex="-1" to focusable children.',
          helpUrl: 'https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html',
          source: { file: filePath, line: 0, column: 0 },
          snippet: tree.domNode?.nodeName || '',
          severity: 'serious',
          confidence: ConfidenceLevel.High,
          framework: FrameworkType.Unknown,
          impact: 0,
          tags: ['wcag-aa', 'aria', 'runtime'],
        });
      }
    }

    // Check for heading hierarchy in accessibility tree
    if (tree.role === 'heading') {
      const level = parseInt(tree.properties?.level || '0');
      if (level === 1) {
        // Count h1s
        const h1Count = this.countRole(tree, 'heading', 1);
        if (h1Count > 1) {
          violations.push({
            id: `a11y-h1-${filePath}-${Math.random()}`,
            ruleId: 'heading-hierarchy',
            wcagCriteria: ['1.3.1'],
            level: WCAGLevel.A,
            principle: WCAGPrinciple.Perceivable,
            guideline: WCAGGuideline.InfoAndRelationships,
            category: ViolationCategory.Structure,
            description: 'Multiple h1 headings found in accessibility tree',
            helpText: 'Use only one h1 per page for the main title.',
            helpUrl: 'https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html',
            source: { file: filePath, line: 0, column: 0 },
            snippet: tree.name || 'heading',
            severity: 'moderate',
            confidence: ConfidenceLevel.High,
            framework: FrameworkType.Unknown,
            impact: 0,
            tags: ['wcag-aa', 'headings', 'runtime'],
          });
        }
      }
    }

    // Recurse into children
    if (tree.children) {
      for (const child of tree.children) {
        violations.push(...this.analyzeA11yTree(child, filePath));
      }
    }

    return violations;
  }

  private containsFocusable(tree: A11yNode): boolean {
    const focusableRoles = ['button', 'link', 'textbox', 'combobox', 'listbox', 'tab', 'menuitem'];
    if (focusableRoles.includes(tree.role)) return true;
    if (tree.children) {
      return tree.children.some(child => this.containsFocusable(child));
    }
    return false;
  }

  private countRole(tree: A11yNode, role: string, level?: number): number {
    let count = 0;
    if (tree.role === role) {
      if (level === undefined || parseInt(tree.properties?.level || '0') === level) {
        count++;
      }
    }
    if (tree.children) {
      for (const child of tree.children) {
        count += this.countRole(child, role, level);
      }
    }
    return count;
  }

  private getWcagCriteria(ruleId: string): string[] {
    const criteriaMap: Record<string, string[]> = {
      'keyboard-trap-detection': ['2.1.2'],
      'focus-order': ['2.4.3'],
      'landmark-main': ['1.3.1'],
      'landmark-navigation': ['1.3.1'],
      'duplicate-id': ['4.1.1'],
      'no-autoplay': ['1.4.2'],
      'alt-text': ['1.1.1'],
      'button-name': ['4.1.2'],
      'link-name': ['4.1.2'],
      'form-labels': ['1.3.1', '3.3.2'],
      'aria-hidden-focus': ['4.1.2'],
      'heading-hierarchy': ['1.3.1'],
    };
    return criteriaMap[ruleId] || ['4.1.2'];
  }

  private getCategory(ruleId: string): ViolationCategory {
    const categoryMap: Record<string, ViolationCategory> = {
      'keyboard-trap-detection': ViolationCategory.Keyboard,
      'focus-order': ViolationCategory.Focus,
      'landmark-main': ViolationCategory.Structure,
      'landmark-navigation': ViolationCategory.Navigation,
      'duplicate-id': ViolationCategory.Aria,
      'no-autoplay': ViolationCategory.Sensory,
      'alt-text': ViolationCategory.Images,
      'button-name': ViolationCategory.Aria,
      'link-name': ViolationCategory.Aria,
      'form-labels': ViolationCategory.Forms,
      'aria-hidden-focus': ViolationCategory.Aria,
      'heading-hierarchy': ViolationCategory.Structure,
    };
    return categoryMap[ruleId] || ViolationCategory.Other;
  }

  private getHelpText(ruleId: string): string {
    const helpMap: Record<string, string> = {
      'keyboard-trap-detection': 'Ensure keyboard focus can be moved away from all elements.',
      'focus-order': 'Ensure tab order follows logical sequence.',
      'landmark-main': 'Add a <main> element or role="main" landmark.',
      'landmark-navigation': 'Wrap navigation links in <nav> element.',
      'duplicate-id': 'Each ID must be unique in the document.',
      'no-autoplay': 'Pause auto-playing media or provide controls.',
      'alt-text': 'Add alt attribute to describe the image.',
      'button-name': 'Add text content or aria-label to the button.',
      'link-name': 'Add text content or aria-label to the link.',
      'form-labels': 'Associate form controls with labels.',
      'aria-hidden-focus': 'Remove aria-hidden or add tabindex="-1" to children.',
      'heading-hierarchy': 'Use only one h1 and maintain proper heading order.',
    };
    return helpMap[ruleId] || 'Review and fix this accessibility issue.';
  }

  private getHelpUrl(ruleId: string): string {
    const urlMap: Record<string, string> = {
      'keyboard-trap-detection': 'https://www.w3.org/WAI/WCAG22/Understanding/no-keyboard-trap.html',
      'focus-order': 'https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html',
      'alt-text': 'https://www.w3.org/WAI/WCAG22/Understanding/non-text-content.html',
      'button-name': 'https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html',
      'link-name': 'https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html',
      'form-labels': 'https://www.w3.org/WAI/WCAG22/Understanding/labels-or-instructions.html',
      'heading-hierarchy': 'https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html',
    };
    return urlMap[ruleId] || 'https://www.w3.org/WAI/WCAG22/quickref/';
  }

  async close(): Promise<void> {
    if (this.page) {
      await this.page.close().catch(() => {});
      this.page = null;
    }
    if (this.browser) {
      await this.browser.close().catch(() => {});
      this.browser = null;
    }
  }
}

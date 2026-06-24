figma.showUI(__html__, { width: 350, height: 500 });

figma.ui.onmessage = async (msg: { type: string; level?: string }) => {
  if (msg.type === 'ANALYZE_DESIGN') {
    const violations: any[] = [];
    const nodes = figma.currentPage.selection.length > 0
      ? figma.currentPage.selection
      : figma.currentPage.children;

    for (const node of nodes) {
      await analyzeNode(node, violations, null);
    }

    figma.ui.postMessage({ type: 'ANALYSIS_RESULT', violations });
  }

  if (msg.type === 'EXPORT_REPORT') {
    const report = generateReport();
    figma.ui.postMessage({ type: 'REPORT_DATA', report });
  }
};

async function analyzeNode(node: SceneNode, violations: any[], parentBg: RGB | null) {
  // Get background color from parent if not provided
  if (!parentBg && 'fills' in node) {
    const fills = (node as any).fills as Paint[];
    if (fills && fills.length > 0) {
      for (const fill of fills) {
        if (fill.type === 'SOLID') {
          parentBg = (fill as SolidPaint).color;
          break;
        }
      }
    }
  }

  // Check text nodes for contrast and accessibility
  if ('characters' in node) {
    const textNode = node as TextNode;
    if (textNode.characters.length > 0) {
      await checkTextContrast(textNode, parentBg, violations);
      checkTextAccessibility(textNode, violations);
      checkTextSize(textNode, violations);
    }
  }

  // Check frame/rectangle backgrounds
  if ('fills' in node) {
    const fills = (node as any).fills as Paint[];
    if (fills && fills.length > 0) {
      for (const fill of fills) {
        if (fill.type === 'SOLID') {
          const bgColor = (fill as SolidPaint).color;
          checkBackgroundColor(node as SceneNode, bgColor, violations);
        }
      }
    }
  }

  // Recurse into children
  if ('children' in node) {
    const frameNode = node as FrameNode;
    let childBg = parentBg;

    // Get this node's background for children
    if ('fills' in node) {
      const fills = (node as any).fills as Paint[];
      if (fills && fills.length > 0) {
        for (const fill of fills) {
          if (fill.type === 'SOLID') {
            childBg = (fill as SolidPaint).color;
            break;
          }
        }
      }
    }

    for (const child of frameNode.children) {
      await analyzeNode(child, violations, childBg);
    }
  }
}

async function checkTextContrast(node: TextNode, bgColor: RGB | null, violations: any[]) {
  const fills = node.fills as readonly Paint[];
  if (!fills || fills.length === 0) return;

  let textColor: RGB | null = null;
  for (const fill of fills) {
    if (fill.type === 'SOLID') {
      textColor = (fill as SolidPaint).color;
      break;
    }
  }

  if (!textColor) return;

  // Default to white background if no parent background found
  const background = bgColor || { r: 1, g: 1, b: 1 };

  const ratio = getContrastRatio(textColor, background);
  const fontSize = node.fontSize as number;
  const fontWeight = node.fontWeight as number;
  const isLargeText = fontSize >= 18 || (fontSize >= 14 && fontWeight >= 700);

  const minRatio = isLargeText ? 3 : 4.5;

  if (ratio < minRatio) {
    violations.push({
      type: 'color-contrast',
      severity: ratio < 3 ? 'error' : 'warning',
      message: `Insufficient contrast ratio: ${ratio.toFixed(2)}:1 (needs ${minRatio}:1 for ${isLargeText ? 'large' : 'normal'} text)`,
      nodeName: node.name,
      details: {
        textColor: rgbToHex(textColor),
        backgroundColor: rgbToHex(background),
        ratio: ratio.toFixed(2),
        required: minRatio,
        fontSize,
      },
    });
  }
}

function checkTextAccessibility(node: TextNode, violations: any[]) {
  const text = node.characters;

  // Check for ALL CAPS text
  if (text.length > 10 && text === text.toUpperCase() && /[A-Z]/.test(text)) {
    violations.push({
      type: 'text-case',
      severity: 'info',
      message: 'Long text in ALL CAPS may be harder to read for dyslexic users',
      nodeName: node.name,
    });
  }

  // Check for italic text (accessibility concern for some users)
  const fontName = node.fontName as FontName;
  const isItalic = fontName && typeof fontName === 'object' && fontName.style.toLowerCase().includes('italic');
  if (isItalic && text.length > 50) {
    violations.push({
      type: 'text-style',
      severity: 'info',
      message: 'Long italic text may be difficult to read',
      nodeName: node.name,
    });
  }

  // Check line height
  const lineHeight = node.lineHeight;
  if (lineHeight && typeof lineHeight === 'object' && 'value' in lineHeight) {
    const lineHeightValue = lineHeight.value;
    const fontSize = node.fontSize as number;
    if (fontSize && lineHeightValue < fontSize * 1.2) {
      violations.push({
        type: 'line-height',
        severity: 'warning',
        message: `Line height (${lineHeightValue}px) may be too tight for font size (${fontSize}px). Recommended: ${(fontSize * 1.5).toFixed(0)}px`,
        nodeName: node.name,
      });
    }
  }
}

function checkTextSize(node: TextNode, violations: any[]) {
  const fontSize = node.fontSize as number;

  if (!fontSize) return;

  if (fontSize < 12) {
    violations.push({
      type: 'font-size',
      severity: 'error',
      message: `Font size ${fontSize}px is too small. Minimum recommended: 12px`,
      nodeName: node.name,
    });
  } else if (fontSize < 14) {
    violations.push({
      type: 'font-size',
      severity: 'warning',
      message: `Font size ${fontSize}px may be difficult to read. Recommended: 14px+`,
      nodeName: node.name,
    });
  }
}

function checkBackgroundColor(node: SceneNode, bgColor: RGB, violations: any[]) {
  const luminance = getRelativeLuminance(bgColor);

  // Very light backgrounds
  if (luminance > 0.95) {
    violations.push({
      type: 'background-contrast',
      severity: 'info',
      message: 'Very light background may cause glare for some users',
      nodeName: node.name,
    });
  }

  // Very dark backgrounds
  if (luminance < 0.05) {
    violations.push({
      type: 'background-contrast',
      severity: 'info',
      message: 'Very dark background may cause eye strain in bright environments',
      nodeName: node.name,
    });
  }
}

function getContrastRatio(fg: RGB, bg: RGB): number {
  const l1 = getRelativeLuminance(fg);
  const l2 = getRelativeLuminance(bg);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

function getRelativeLuminance(color: RGB): number {
  const r = color.r <= 0.03928 ? color.r / 12.92 : Math.pow((color.r + 0.055) / 1.055, 2.4);
  const g = color.g <= 0.03928 ? color.g / 12.92 : Math.pow((color.g + 0.055) / 1.055, 2.4);
  const b = color.b <= 0.03928 ? color.b / 12.92 : Math.pow((color.b + 0.055) / 1.055, 2.4);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function rgbToHex(color: RGB): string {
  const r = Math.round(color.r * 255).toString(16).padStart(2, '0');
  const g = Math.round(color.g * 255).toString(16).padStart(2, '0');
  const b = Math.round(color.b * 255).toString(16).padStart(2, '0');
  return `#${r}${g}${b}`;
}

function generateReport(): string {
  const selection = figma.currentPage.selection;
  const nodes = selection.length > 0 ? selection : figma.currentPage.children;

  let report = `# Accessibility Report - ${figma.currentPage.name}\n\n`;
  report += `Generated: ${new Date().toISOString()}\n\n`;
  report += `## Nodes Analyzed: ${nodes.length}\n\n`;

  return report;
}

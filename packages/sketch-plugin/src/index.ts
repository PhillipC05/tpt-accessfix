// TPT AccessFix Sketch Plugin
// Full implementation using Sketch JavaScript API

interface Violation {
  type: string;
  severity: 'error' | 'warning' | 'info';
  message: string;
  layerName: string;
  layerId: string;
  page: string;
}

interface AuditReport {
  timestamp: string;
  fileName: string;
  pageCount: number;
  layerCount: number;
  violations: Violation[];
  summary: {
    total: number;
    errors: number;
    warnings: number;
    info: number;
  };
}

export function onRun(context: any) {
  const doc = context.document;
  const report = auditDocument(doc);
  showReport(report);
}

export function onRunSelection(context: any) {
  const doc = context.document;
  const selection = context.selection;
  const report = auditSelection(doc, selection);
  showReport(report);
}

function auditDocument(doc: any): AuditReport {
  const violations: Violation[] = [];
  const pages = doc.pages();
  let layerCount = 0;

  for (const page of pages) {
    const pageName = page.name();
    const layers = page.layers();
    for (const layer of layers) {
      layerCount++;
      analyzeLayer(layer, violations, pageName);
    }
  }

  return {
    timestamp: new Date().toISOString(),
    fileName: doc.path() || 'Untitled',
    pageCount: pages.length,
    layerCount,
    violations,
    summary: {
      total: violations.length,
      errors: violations.filter(v => v.severity === 'error').length,
      warnings: violations.filter(v => v.severity === 'warning').length,
      info: violations.filter(v => v.severity === 'info').length,
    },
  };
}

function auditSelection(doc: any, selection: any[]): AuditReport {
  const violations: Violation[] = [];
  const pageName = doc.currentPage().name();

  for (const layer of selection) {
    analyzeLayer(layer, violations, pageName);
  }

  return {
    timestamp: new Date().toISOString(),
    fileName: doc.path() || 'Untitled',
    pageCount: 1,
    layerCount: selection.length,
    violations,
    summary: {
      total: violations.length,
      errors: violations.filter(v => v.severity === 'error').length,
      warnings: violations.filter(v => v.severity === 'warning').length,
      info: violations.filter(v => v.severity === 'info').length,
    },
  };
}

function analyzeLayer(layer: any, violations: Violation[], pageName: string) {
  const layerName = layer.name();
  const layerId = layer.id();

  // Check text layers
  if (layer.className() === 'MSTextLayer') {
    analyzeTextLayer(layer, violations, layerName, layerId, pageName);
  }

  // Check shape layers for background contrast
  if (layer.className() === 'MSShapeGroup' || layer.className() === 'MSRectangleShape') {
    analyzeShapeLayer(layer, violations, layerName, layerId, pageName);
  }

  // Check group layers recursively
  if (layer.layers) {
    const sublayers = layer.layers();
    if (sublayers) {
      for (const sub of sublayers) {
        analyzeLayer(sub, violations, pageName);
      }
    }
  }

  // Check artboard layers
  if (layer.className() === 'MSArtboardGroup') {
    const artboardLayers = layer.layers();
    if (artboardLayers) {
      for (const sub of artboardLayers) {
        analyzeLayer(sub, violations, pageName);
      }
    }
  }
}

function analyzeTextLayer(layer: any, violations: Violation[], layerName: string, layerId: string, pageName: string) {
  const text = layer.stringValue();
  const fontSize = layer.fontSize();
  const lineHeight = layer.lineHeight();
  const color = layer.textColor();

  // Check font size
  if (fontSize < 12) {
    violations.push({
      type: 'font-size',
      severity: 'error',
      message: `Font size ${fontSize}px is too small. Minimum: 12px`,
      layerName,
      layerId,
      page: pageName,
    });
  } else if (fontSize < 14) {
    violations.push({
      type: 'font-size',
      severity: 'warning',
      message: `Font size ${fontSize}px may be difficult to read. Recommended: 14px+`,
      layerName,
      layerId,
      page: pageName,
    });
  }

  // Check line height
  if (lineHeight && lineHeight < fontSize * 1.2) {
    violations.push({
      type: 'line-height',
      severity: 'warning',
      message: `Line height (${lineHeight}px) may be too tight for font size (${fontSize}px)`,
      layerName,
      layerId,
      page: pageName,
    });
  }

  // Check ALL CAPS text
  if (text && text.length > 10 && text === text.toUpperCase() && /[A-Z]/.test(text)) {
    violations.push({
      type: 'text-case',
      severity: 'info',
      message: 'Long text in ALL CAPS may be harder to read for dyslexic users',
      layerName,
      layerId,
      page: pageName,
    });
  }

  // Check text color contrast against white background (simplified)
  if (color) {
    const luminance = getLuminance(color);
    if (luminance > 0.9) {
      violations.push({
        type: 'color-contrast',
        severity: 'warning',
        message: `Very light text color may have poor contrast against light backgrounds`,
        layerName,
        layerId,
        page: pageName,
      });
    }
    if (luminance < 0.1) {
      // Very dark text is usually fine on light backgrounds
    }
  }
}

function analyzeShapeLayer(layer: any, violations: Violation[], layerName: string, layerId: string, pageName: string) {
  const style = layer.style();
  if (!style) return;

  const fills = style.fills();
  if (!fills) return;

  for (let i = 0; i < fills.count(); i++) {
    const fill = fills.objectAtIndex(i);
    const color = fill.color();

    if (color) {
      const luminance = getLuminance(color);

      // Check for very light backgrounds
      if (luminance > 0.95) {
        violations.push({
          type: 'background-contrast',
          severity: 'info',
          message: `Very light background may cause glare for some users`,
          layerName,
          layerId,
          page: pageName,
        });
      }

      // Check for very dark backgrounds
      if (luminance < 0.05) {
        violations.push({
          type: 'background-contrast',
          severity: 'info',
          message: `Very dark background may cause eye strain in bright environments`,
          layerName,
          layerId,
          page: pageName,
        });
      }
    }
  }
}

function getLuminance(color: any): number {
  const r = color.red();
  const g = color.green();
  const b = color.blue();
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function getContrastRatio(fg: { r: number; g: number; b: number }, bg: { r: number; g: number; b: number }): number {
  const l1 = getRelativeLuminance(fg);
  const l2 = getRelativeLuminance(bg);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

function getRelativeLuminance(color: { r: number; g: number; b: number }): number {
  const r = color.r <= 0.03928 ? color.r / 12.92 : Math.pow((color.r + 0.055) / 1.055, 2.4);
  const g = color.g <= 0.03928 ? color.g / 12.92 : Math.pow((color.g + 0.055) / 1.055, 2.4);
  const b = color.b <= 0.03928 ? color.b / 12.92 : Math.pow((color.b + 0.055) / 1.055, 2.4);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function showReport(report: AuditReport) {
  const alert = NSAlert.alloc().init();
  alert.setMessageText('TPT AccessFix - Accessibility Report');

  let info = `Pages: ${report.pageCount}\n`;
  info += `Layers: ${report.layerCount}\n\n`;

  if (report.summary.total === 0) {
    info += '✓ No accessibility issues found';
  } else {
    info += `Issues found: ${report.summary.total}\n`;
    if (report.summary.errors > 0) info += `  Errors: ${report.summary.errors}\n`;
    if (report.summary.warnings > 0) info += `  Warnings: ${report.summary.warnings}\n`;
    if (report.summary.info > 0) info += `  Info: ${report.summary.info}\n`;

    info += '\nTop issues:\n';
    for (const v of report.violations.slice(0, 5)) {
      info += `  [${v.severity}] ${v.message}\n`;
    }
  }

  alert.setInformativeText(info);
  (alert as any).addButtonWithTitle('OK');
  alert.runModal();
}

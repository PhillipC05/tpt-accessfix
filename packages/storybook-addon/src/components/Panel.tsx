import React, { useState, useEffect } from 'react';
import { useChannel, useParameter } from '@storybook/api';
import { AuditEngine } from '@tpt-accessfix/core';
import type { AccessibilityViolation } from '@tpt-accessfix/shared';

interface PanelProps {
  active: boolean;
  key: string;
  api: any;
}

export const Panel: React.FC<PanelProps> = ({ active, key, api }) => {
  const [violations, setViolations] = useState<AccessibilityViolation[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const parameters = useParameter('a11y', {});

  const emit = useChannel({
    'tpt-accessfix/result': setViolations,
    'tpt-accessfix/running': setIsRunning,
  });

  useEffect(() => {
    if (!active) return;

    const runAudit = async () => {
      setIsRunning(true);
      try {
        const storyStore = api.storyStore;
        if (storyStore) {
          const story = storyStore.getStoryContext(api.getCurrentStoryData());
          if (story) {
            const html = story.parameters?.docs?.source?.code || '';
            if (html) {
              const engine = new AuditEngine({
                level: parameters?.level || 'AA',
              });
              const tmpFile = '/tmp/story-audit.html';
              const fs = await import('node:fs/promises');
              await fs.writeFile(tmpFile, html);
              const result = await engine.run(tmpFile);
              setViolations(result.violations);
              await fs.unlink(tmpFile);
            }
          }
        }
      } catch (error) {
        console.error('Audit failed:', error);
      } finally {
        setIsRunning(false);
      }
    };

    runAudit();
  }, [active, api, parameters]);

  if (!active) return null;

  const severityCounts = {
    critical: violations.filter(v => v.severity === 'critical').length,
    serious: violations.filter(v => v.severity === 'serious').length,
    moderate: violations.filter(v => v.severity === 'moderate').length,
    minor: violations.filter(v => v.severity === 'minor').length,
  };

  return (
    <div style={{ padding: '16px' }} key={key}>
      <h2 style={{ margin: '0 0 12px 0', fontSize: '14px' }}>
        Accessibility Audit
        {isRunning && <span style={{ color: '#999', marginLeft: '8px' }}>Running...</span>}
      </h2>

      {violations.length === 0 ? (
        <div style={{ color: '#4caf50', padding: '12px', background: '#e8f5e9', borderRadius: '4px' }}>
          No accessibility violations found
        </div>
      ) : (
        <>
          <div style={{ display: 'flex', gap: '12px', marginBottom: '16px', fontSize: '12px' }}>
            {severityCounts.critical > 0 && (
              <span style={{ color: '#dc2626' }}>Critical: {severityCounts.critical}</span>
            )}
            {severityCounts.serious > 0 && (
              <span style={{ color: '#ea580c' }}>Serious: {severityCounts.serious}</span>
            )}
            {severityCounts.moderate > 0 && (
              <span style={{ color: '#ca8a04' }}>Moderate: {severityCounts.moderate}</span>
            )}
            {severityCounts.minor > 0 && (
              <span style={{ color: '#0284c7' }}>Minor: {severityCounts.minor}</span>
            )}
          </div>

          <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
            {violations.map((v, i) => (
              <div
                key={i}
                style={{
                  padding: '8px 12px',
                  marginBottom: '8px',
                  borderLeft: `3px solid ${
                    v.severity === 'critical' ? '#dc2626' :
                    v.severity === 'serious' ? '#ea580c' :
                    v.severity === 'moderate' ? '#ca8a04' : '#0284c7'
                  }`,
                  background: '#f5f5f5',
                  borderRadius: '0 4px 4px 0',
                  fontSize: '12px',
                }}
              >
                <div style={{ fontWeight: 600, marginBottom: '4px' }}>{v.ruleId}</div>
                <div style={{ color: '#666' }}>{v.description}</div>
                <div style={{ color: '#999', marginTop: '4px' }}>
                  WCAG: {v.wcagCriteria.join(', ')}
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

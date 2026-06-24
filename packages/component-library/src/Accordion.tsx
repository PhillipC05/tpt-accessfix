import React, { useState, useCallback } from 'react';
import type { AccordionProps } from './types.js';

export const Accordion: React.FC<AccordionProps> = ({
  items,
  allowMultiple = false,
  defaultOpenIds = [],
  onChange,
}) => {
  const [openIds, setOpenIds] = useState<Set<string>>(new Set(defaultOpenIds));

  const toggleItem = useCallback((id: string) => {
    setOpenIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        if (!allowMultiple) {
          next.clear();
        }
        next.add(id);
      }
      onChange?.(Array.from(next));
      return next;
    });
  }, [allowMultiple, onChange]);

  return (
    <div role="presentation">
      {items.map(item => {
        const isExpanded = openIds.has(item.id);
        return (
          <div key={item.id}>
            <h3>
              <button
                id={`accordion-header-${item.id}`}
                aria-expanded={isExpanded}
                aria-controls={`accordion-panel-${item.id}`}
                disabled={item.disabled}
                onClick={() => toggleItem(item.id)}
                style={{
                  display: 'block',
                  width: '100%',
                  padding: '12px',
                  textAlign: 'left',
                  border: 'none',
                  borderBottom: '1px solid #e0e0e0',
                  background: isExpanded ? '#f5f5f5' : 'transparent',
                  cursor: item.disabled ? 'not-allowed' : 'pointer',
                  fontWeight: isExpanded ? 600 : 400,
                }}
              >
                {item.title}
                <span style={{ float: 'right' }}>{isExpanded ? '−' : '+'}</span>
              </button>
            </h3>
            <div
              id={`accordion-panel-${item.id}`}
              role="region"
              aria-labelledby={`accordion-header-${item.id}`}
              hidden={!isExpanded}
              style={{
                padding: isExpanded ? '12px' : '0',
                borderBottom: isExpanded ? '1px solid #e0e0e0' : 'none',
              }}
            >
              {item.content}
            </div>
          </div>
        );
      })}
    </div>
  );
};

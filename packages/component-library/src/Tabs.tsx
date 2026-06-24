import React, { useState, useCallback, useRef } from 'react';
import type { TabsProps } from './types.js';

export const Tabs: React.FC<TabsProps> = ({
  items,
  defaultTabId,
  onChange,
}) => {
  const [activeTabId, setActiveTabId] = useState(defaultTabId || items[0]?.id);
  const tabRefs = useRef<Map<string, HTMLButtonElement>>(new Map());

  const handleTabClick = useCallback((tabId: string) => {
    setActiveTabId(tabId);
    onChange?.(tabId);
  }, [onChange]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent, currentIndex: number) => {
    const enabledItems = items.filter(item => !item.disabled);
    let newIndex = currentIndex;

    switch (e.key) {
      case 'ArrowRight':
      case 'ArrowDown':
        e.preventDefault();
        newIndex = (currentIndex + 1) % enabledItems.length;
        break;
      case 'ArrowLeft':
      case 'ArrowUp':
        e.preventDefault();
        newIndex = (currentIndex - 1 + enabledItems.length) % enabledItems.length;
        break;
      case 'Home':
        e.preventDefault();
        newIndex = 0;
        break;
      case 'End':
        e.preventDefault();
        newIndex = enabledItems.length - 1;
        break;
      default:
        return;
    }

    const newTab = enabledItems[newIndex];
    if (newTab) {
      handleTabClick(newTab.id);
      tabRefs.current.get(newTab.id)?.focus();
    }
  }, [items, handleTabClick]);

  const activeItem = items.find(item => item.id === activeTabId);

  return (
    <div>
      <div
        role="tablist"
        aria-orientation="horizontal"
        style={{
          display: 'flex',
          borderBottom: '1px solid #e0e0e0',
        }}
      >
        {items.map((item, index) => (
          <button
            key={item.id}
            ref={el => { if (el) tabRefs.current.set(item.id, el); }}
            role="tab"
            id={`tab-${item.id}`}
            aria-selected={item.id === activeTabId}
            aria-controls={`tabpanel-${item.id}`}
            tabIndex={item.id === activeTabId ? 0 : -1}
            disabled={item.disabled}
            onClick={() => handleTabClick(item.id)}
            onKeyDown={(e) => handleKeyDown(e, index)}
            style={{
              padding: '12px 16px',
              border: 'none',
              borderBottom: item.id === activeTabId ? '2px solid #4a90d9' : '2px solid transparent',
              background: item.id === activeTabId ? '#f5f5f5' : 'transparent',
              cursor: item.disabled ? 'not-allowed' : 'pointer',
              fontWeight: item.id === activeTabId ? 600 : 400,
              color: item.disabled ? '#999' : '#333',
            }}
          >
            {item.label}
          </button>
        ))}
      </div>
      {activeItem && (
        <div
          role="tabpanel"
          id={`tabpanel-${activeItem.id}`}
          aria-labelledby={`tab-${activeItem.id}`}
          tabIndex={0}
          style={{
            padding: '16px',
            outline: 'none',
          }}
        >
          {activeItem.content}
        </div>
      )}
    </div>
  );
};

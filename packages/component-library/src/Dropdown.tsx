import React, { useState, useRef, useEffect, useCallback } from 'react';
import type { DropdownProps } from './types.js';

export const Dropdown: React.FC<DropdownProps> = ({
  options,
  value,
  onChange,
  label,
  placeholder = 'Select an option',
  disabled = false,
  error,
  id,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [focusedIndex, setFocusedIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const dropdownId = id || `dropdown-${label.toLowerCase().replace(/\s+/g, '-')}`;
  const listboxId = `${dropdownId}-listbox`;

  const selectedOption = options.find(o => o.value === value);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (disabled) return;

    switch (e.key) {
      case 'Enter':
      case ' ':
        e.preventDefault();
        if (!isOpen) {
          setIsOpen(true);
          setFocusedIndex(0);
        } else if (focusedIndex >= 0) {
          onChange(options[focusedIndex].value);
          setIsOpen(false);
        }
        break;
      case 'Escape':
        setIsOpen(false);
        break;
      case 'ArrowDown':
        e.preventDefault();
        if (!isOpen) {
          setIsOpen(true);
        }
        setFocusedIndex(prev => Math.min(prev + 1, options.length - 1));
        break;
      case 'ArrowUp':
        e.preventDefault();
        setFocusedIndex(prev => Math.max(prev - 1, 0));
        break;
      case 'Home':
        e.preventDefault();
        setFocusedIndex(0);
        break;
      case 'End':
        e.preventDefault();
        setFocusedIndex(options.length - 1);
        break;
    }
  }, [disabled, isOpen, focusedIndex, onChange, options]);

  useEffect(() => {
    if (isOpen && listRef.current && focusedIndex >= 0) {
      const option = listRef.current.children[focusedIndex] as HTMLElement;
      option?.scrollIntoView({ block: 'nearest' });
    }
  }, [focusedIndex, isOpen]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div ref={containerRef} style={{ position: 'relative', marginBottom: '16px' }}>
      <label
        id={`${dropdownId}-label`}
        htmlFor={dropdownId}
        style={{ display: 'block', marginBottom: '4px', fontWeight: 500, fontSize: '0.875rem' }}
      >
        {label}
      </label>
      <button
        id={dropdownId}
        role="combobox"
        aria-labelledby={`${dropdownId}-label`}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={listboxId}
        aria-activedescendant={focusedIndex >= 0 ? `${dropdownId}-option-${focusedIndex}` : undefined}
        disabled={disabled}
        onClick={() => !disabled && setIsOpen(!isOpen)}
        onKeyDown={handleKeyDown}
        style={{
          width: '100%',
          padding: '8px 12px',
          border: `1px solid ${error ? '#dc2626' : '#d1d5db'}`,
          borderRadius: '6px',
          background: disabled ? '#f3f4f6' : 'white',
          cursor: disabled ? 'not-allowed' : 'pointer',
          textAlign: 'left',
          fontSize: '0.875rem',
        }}
      >
        {selectedOption?.label || placeholder}
        <span style={{ float: 'right', marginLeft: '8px' }}>{isOpen ? '▲' : '▼'}</span>
      </button>
      {error && (
        <p role="alert" style={{ color: '#dc2626', fontSize: '0.75rem', marginTop: '4px' }}>
          {error}
        </p>
      )}
      {isOpen && (
        <ul
          ref={listRef}
          id={listboxId}
          role="listbox"
          aria-labelledby={`${dropdownId}-label`}
          tabIndex={-1}
          style={{
            position: 'absolute',
            top: '100%',
            left: 0,
            right: 0,
            zIndex: 50,
            marginTop: '4px',
            background: 'white',
            border: '1px solid #d1d5db',
            borderRadius: '6px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
            maxHeight: '200px',
            overflow: 'auto',
            listStyle: 'none',
            padding: '4px 0',
          }}
        >
          {options.map((option, index) => (
            <li
              key={option.value}
              id={`${dropdownId}-option-${index}`}
              role="option"
              aria-selected={option.value === value}
              aria-disabled={option.disabled}
              onClick={() => {
                if (!option.disabled) {
                  onChange(option.value);
                  setIsOpen(false);
                }
              }}
              style={{
                padding: '8px 12px',
                cursor: option.disabled ? 'not-allowed' : 'pointer',
                background: index === focusedIndex ? '#eff6ff' : option.value === value ? '#f0fdf4' : 'transparent',
                fontWeight: option.value === value ? 600 : 400,
                opacity: option.disabled ? 0.5 : 1,
              }}
            >
              {option.label}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
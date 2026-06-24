import React, { useState, useRef, useCallback, useMemo } from 'react';
import type { ComboBoxProps } from './types.js';

export const ComboBox: React.FC<ComboBoxProps> = ({
  options,
  value,
  onChange,
  label,
  placeholder = 'Select...',
  disabled = false,
  error,
  id,
  filterable = true,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [filter, setFilter] = useState('');
  const [activeIndex, setActiveIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const listboxRef = useRef<HTMLDivElement>(null);

  const inputId = id || `combobox-${label.toLowerCase().replace(/\s+/g, '-')}`;

  const filteredOptions = useMemo(() => {
    if (!filterable || !filter) return options;
    return options.filter(opt =>
      opt.label.toLowerCase().includes(filter.toLowerCase())
    );
  }, [options, filter, filterable]);

  const selectedOption = options.find(opt => opt.value === value);

  const handleSelect = useCallback((optionValue: string) => {
    onChange(optionValue);
    setFilter('');
    setIsOpen(false);
    inputRef.current?.focus();
  }, [onChange]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (!isOpen) {
      if (e.key === 'ArrowDown' || e.key === 'Enter') {
        e.preventDefault();
        setIsOpen(true);
        setActiveIndex(0);
      }
      return;
    }

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setActiveIndex(prev => Math.min(prev + 1, filteredOptions.length - 1));
        break;
      case 'ArrowUp':
        e.preventDefault();
        setActiveIndex(prev => Math.max(prev - 1, 0));
        break;
      case 'Enter':
        e.preventDefault();
        if (activeIndex >= 0 && filteredOptions[activeIndex]) {
          handleSelect(filteredOptions[activeIndex].value);
        }
        break;
      case 'Escape':
        e.preventDefault();
        setIsOpen(false);
        setFilter('');
        break;
      case 'Home':
        e.preventDefault();
        setActiveIndex(0);
        break;
      case 'End':
        e.preventDefault();
        setActiveIndex(filteredOptions.length - 1);
        break;
    }
  }, [isOpen, activeIndex, filteredOptions, handleSelect]);

  return (
    <div style={{ position: 'relative', width: '100%' }}>
      <label
        htmlFor={inputId}
        style={{
          display: 'block',
          marginBottom: '4px',
          fontWeight: 500,
          color: disabled ? '#999' : '#333',
        }}
      >
        {label}
      </label>
      <input
        ref={inputRef}
        id={inputId}
        role="combobox"
        aria-expanded={isOpen}
        aria-controls="combobox-listbox"
        aria-autocomplete={filterable ? 'list' : 'none'}
        aria-activedescendant={activeIndex >= 0 ? `combobox-option-${activeIndex}` : undefined}
        aria-invalid={!!error}
        aria-describedby={error ? `${inputId}-error` : undefined}
        value={isOpen && filterable ? filter : selectedOption?.label || ''}
        placeholder={selectedOption ? '' : placeholder}
        disabled={disabled}
        onChange={(e) => {
          setFilter(e.target.value);
          if (!isOpen) setIsOpen(true);
        }}
        onFocus={() => setIsOpen(true)}
        onKeyDown={handleKeyDown}
        style={{
          width: '100%',
          padding: '8px 12px',
          border: `1px solid ${error ? '#f44336' : '#ccc'}`,
          borderRadius: '4px',
          fontSize: '14px',
          cursor: disabled ? 'not-allowed' : undefined,
        }}
      />
      {isOpen && filteredOptions.length > 0 && (
        <div
          ref={listboxRef}
          id="combobox-listbox"
          role="listbox"
          style={{
            position: 'absolute',
            top: '100%',
            left: 0,
            right: 0,
            maxHeight: '200px',
            overflowY: 'auto',
            background: '#fff',
            border: '1px solid #ccc',
            borderTop: 'none',
            borderRadius: '0 0 4px 4px',
            zIndex: 9999,
          }}
        >
          {filteredOptions.map((option, index) => (
            <div
              key={option.value}
              id={`combobox-option-${index}`}
              role="option"
              aria-selected={option.value === value}
              aria-disabled={option.disabled}
              onMouseEnter={() => setActiveIndex(index)}
              onClick={() => {
                if (!option.disabled) {
                  handleSelect(option.value);
                }
              }}
              style={{
                padding: '8px 12px',
                cursor: option.disabled ? 'not-allowed' : 'pointer',
                background: index === activeIndex ? '#f0f0f0' : 'transparent',
                color: option.disabled ? '#999' : '#333',
              }}
            >
              {option.label}
            </div>
          ))}
        </div>
      )}
      {error && (
        <div
          id={`${inputId}-error`}
          role="alert"
          style={{
            marginTop: '4px',
            color: '#f44336',
            fontSize: '12px',
          }}
        >
          {error}
        </div>
      )}
    </div>
  );
};

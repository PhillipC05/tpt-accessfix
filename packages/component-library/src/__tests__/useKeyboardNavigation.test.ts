import { describe, it, expect, vi } from 'vitest';
import { renderHook } from '@testing-library/react';
import { useKeyboardNavigation } from '../hooks/useKeyboardNavigation';

describe('useKeyboardNavigation', () => {
  it('calls onEscape when Escape is pressed', () => {
    const onEscape = vi.fn();
    const ref = { current: document.createElement('div') };
    
    renderHook(() => useKeyboardNavigation(ref as any, { onEscape }));
    
    ref.current.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(onEscape).toHaveBeenCalledTimes(1);
  });

  it('calls onEnter when Enter is pressed', () => {
    const onEnter = vi.fn();
    const ref = { current: document.createElement('div') };
    
    renderHook(() => useKeyboardNavigation(ref as any, { onEnter }));
    
    ref.current.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    expect(onEnter).toHaveBeenCalledTimes(1);
  });

  it('calls onArrowDown when ArrowDown is pressed', () => {
    const onArrowDown = vi.fn();
    const ref = { current: document.createElement('div') };
    
    renderHook(() => useKeyboardNavigation(ref as any, { onArrowDown }));
    
    ref.current.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown' }));
    expect(onArrowDown).toHaveBeenCalledTimes(1);
  });

  it('does not call handlers when disabled', () => {
    const onEscape = vi.fn();
    const ref = { current: document.createElement('div') };
    
    renderHook(() => useKeyboardNavigation(ref as any, { onEscape, enabled: false }));
    
    ref.current.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(onEscape).not.toHaveBeenCalled();
  });
});

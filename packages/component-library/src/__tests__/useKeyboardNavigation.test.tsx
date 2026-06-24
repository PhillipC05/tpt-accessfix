import { describe, it, expect, vi } from 'vitest';
import { renderHook } from '@testing-library/react';
import { useKeyboardNavigation } from '../hooks/useKeyboardNavigation';

describe('useKeyboardNavigation', () => {
  it('calls onEscape when Escape is pressed', () => {
    const onEscape = vi.fn();
    const ref = { current: document.createElement('div') };
    document.body.appendChild(ref.current);

    renderHook(() => useKeyboardNavigation(ref as any, { onEscape }));

    const event = new KeyboardEvent('keydown', { key: 'Escape' });
    ref.current.dispatchEvent(event);

    expect(onEscape).toHaveBeenCalledTimes(1);
    document.body.removeChild(ref.current);
  });

  it('calls onEnter when Enter is pressed', () => {
    const onEnter = vi.fn();
    const ref = { current: document.createElement('div') };
    document.body.appendChild(ref.current);

    renderHook(() => useKeyboardNavigation(ref as any, { onEnter }));

    const event = new KeyboardEvent('keydown', { key: 'Enter' });
    ref.current.dispatchEvent(event);

    expect(onEnter).toHaveBeenCalledTimes(1);
    document.body.removeChild(ref.current);
  });

  it('calls onArrowDown when ArrowDown is pressed', () => {
    const onArrowDown = vi.fn();
    const ref = { current: document.createElement('div') };
    document.body.appendChild(ref.current);

    renderHook(() => useKeyboardNavigation(ref as any, { onArrowDown }));

    const event = new KeyboardEvent('keydown', { key: 'ArrowDown' });
    ref.current.dispatchEvent(event);

    expect(onArrowDown).toHaveBeenCalledTimes(1);
    document.body.removeChild(ref.current);
  });

  it('does not call handlers when disabled', () => {
    const onEscape = vi.fn();
    const ref = { current: document.createElement('div') };
    document.body.appendChild(ref.current);

    renderHook(() => useKeyboardNavigation(ref as any, { onEscape, enabled: false }));

    const event = new KeyboardEvent('keydown', { key: 'Escape' });
    ref.current.dispatchEvent(event);

    expect(onEscape).not.toHaveBeenCalled();
    document.body.removeChild(ref.current);
  });
});

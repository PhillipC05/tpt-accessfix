import { describe, it, expect } from 'vitest';
import { renderHook } from '@testing-library/react';
import { useFocusTrap } from '../hooks/useFocusTrap';

describe('useFocusTrap', () => {
  it('returns a ref', () => {
    const { result } = renderHook(() => useFocusTrap(false));
    expect(result.current).toBeDefined();
    expect(result.current.current).toBeNull();
  });

  it('does not add keydown listener when inactive', () => {
    const addSpy = vi.spyOn(document, 'addEventListener');
    renderHook(() => useFocusTrap(false));
    expect(addSpy).not.toHaveBeenCalledWith('keydown', expect.any(Function), expect.anything());
    addSpy.mockRestore();
  });

  it('adds keydown listener when active', () => {
    const addSpy = vi.spyOn(document, 'addEventListener');
    renderHook(() => useFocusTrap(true));
    expect(addSpy).toHaveBeenCalledWith('keydown', expect.any(Function), undefined);
    addSpy.mockRestore();
  });
});

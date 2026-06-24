import { describe, it, expect } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useAnnounce } from '../hooks/useAnnounce';

describe('useAnnounce', () => {
  it('returns announce function and Announcer component', () => {
    const { result } = renderHook(() => useAnnounce());
    expect(result.current.announce).toBeInstanceOf(Function);
    expect(result.current.Announcer).toBeDefined();
  });

  it('announce function is callable', () => {
    const { result } = renderHook(() => useAnnounce());
    expect(() => result.current.announce('Test message')).not.toThrow();
  });

  it('announce with different priorities', () => {
    const { result } = renderHook(() => useAnnounce());
    expect(() => result.current.announce('Polite message', 'polite')).not.toThrow();
    expect(() => result.current.announce('Assertive message', 'assertive')).not.toThrow();
  });
});

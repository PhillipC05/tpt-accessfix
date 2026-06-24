import { describe, it, expect } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useAnnounce } from '../hooks/useAnnounce';

describe('useAnnounce', () => {
  it('returns announce function and Announcer component', () => {
    const { result } = renderHook(() => useAnnounce());
    expect(typeof result.current.announce).toBe('function');
    expect(typeof result.current.Announcer).toBe('function');
  });

  it('Announcer renders polite and assertive live regions', () => {
    const { result } = renderHook(() => useAnnounce());
    const { Announcer } = result.current;

    const { container } = render(<Announcer />);
    expect(container.querySelector('[aria-live="polite"]')).toBeInTheDocument();
    expect(container.querySelector('[aria-live="assertive"]')).toBeInTheDocument();
  });

  it('announce sets text content on polite region', () => {
    const { result } = renderHook(() => useAnnounce());
    const { Announcer, announce } = result.current;

    const { container } = render(<Announcer />);
    const polite = container.querySelector('[aria-live="polite"]')!;

    act(() => {
      announce('Hello world');
    });

    expect(polite.textContent).toBe('Hello world');
  });

  it('announce sets text content on assertive region', () => {
    const { result } = renderHook(() => useAnnounce());
    const { Announcer, announce } = result.current;

    const { container } = render(<Announcer />);
    const assertive = container.querySelector('[aria-live="assertive"]')!;

    act(() => {
      announce('Urgent message', 'assertive');
    });

    expect(assertive.textContent).toBe('Urgent message');
  });
});

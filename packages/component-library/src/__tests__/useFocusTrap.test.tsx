import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render } from '@testing-library/react';
import { useFocusTrap } from '../hooks/useFocusTrap';

function HookWrapper({ active }: { active: boolean }) {
  const ref = useFocusTrap(active);
  return (
    <div ref={ref}>
      <button>First</button>
      <button>Second</button>
    </div>
  );
}

function PassiveWrapper() {
  const ref = useFocusTrap(false);
  return <div ref={ref} data-testid="container" />;
}

describe('useFocusTrap', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('returns a ref that can be attached', () => {
    const { getByTestId } = render(<PassiveWrapper />);
    expect(getByTestId('container')).toBeInTheDocument();
  });

  it('does not add keydown listener when inactive', () => {
    const addSpy = vi.spyOn(document, 'addEventListener');
    render(<HookWrapper active={false} />);
    const keydownCalls = addSpy.mock.calls.filter(c => c[0] === 'keydown');
    expect(keydownCalls).toHaveLength(0);
    addSpy.mockRestore();
  });

  it('adds keydown listener when active', () => {
    const addSpy = vi.spyOn(document, 'addEventListener');
    render(<HookWrapper active={true} />);
    const keydownCalls = addSpy.mock.calls.filter(c => c[0] === 'keydown');
    expect(keydownCalls).toHaveLength(1);
    addSpy.mockRestore();
  });
});

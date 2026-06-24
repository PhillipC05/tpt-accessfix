import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { Tooltip } from '../Tooltip';

describe('Tooltip', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders children', () => {
    render(<Tooltip content="Help text"><button>Hover</button></Tooltip>);
    expect(screen.getByText('Hover')).toBeInTheDocument();
  });

  it('does not show tooltip initially', () => {
    render(<Tooltip content="Help text"><button>Hover</button></Tooltip>);
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
  });

  it('shows tooltip on mouseenter after delay', () => {
    render(<Tooltip content="Help text" delay={100}><button>Hover</button></Tooltip>);

    fireEvent.mouseEnter(screen.getByText('Hover'));
    act(() => {
      vi.advanceTimersByTime(100);
    });

    expect(screen.getByRole('tooltip')).toHaveTextContent('Help text');
  });

  it('hides tooltip on mouseleave', () => {
    render(<Tooltip content="Help text" delay={0}><button>Hover</button></Tooltip>);

    fireEvent.mouseEnter(screen.getByText('Hover'));
    act(() => {
      vi.advanceTimersByTime(0);
    });
    expect(screen.getByRole('tooltip')).toBeInTheDocument();

    fireEvent.mouseLeave(screen.getByText('Hover'));
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
  });

  it('has role="tooltip"', () => {
    render(<Tooltip content="Help"><button>Btn</button></Tooltip>);
    fireEvent.mouseEnter(screen.getByText('Btn'));
    act(() => {
      vi.advanceTimersByTime(200);
    });
    expect(screen.getByRole('tooltip')).toBeInTheDocument();
  });

  it('does not show tooltip before delay expires', () => {
    render(<Tooltip content="Tip" delay={500}><button>Btn</button></Tooltip>);
    fireEvent.mouseEnter(screen.getByText('Btn'));
    act(() => {
      vi.advanceTimersByTime(100);
    });
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
  });
});

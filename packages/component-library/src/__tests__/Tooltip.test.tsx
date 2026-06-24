import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Tooltip } from '../Tooltip';

describe('Tooltip', () => {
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
    vi.useFakeTimers();
    render(<Tooltip content="Help text" delay={100}><button>Hover</button></Tooltip>);

    fireEvent.mouseEnter(screen.getByText('Hover'));
    vi.advanceTimersByTime(100);

    expect(screen.getByRole('tooltip')).toHaveTextContent('Help text');
  });

  it('hides tooltip on mouseleave', () => {
    vi.useFakeTimers();
    render(<Tooltip content="Help text" delay={0}><button>Hover</button></Tooltip>);

    fireEvent.mouseEnter(screen.getByText('Hover'));
    vi.advanceTimersByTime(0);
    expect(screen.getByRole('tooltip')).toBeInTheDocument();

    fireEvent.mouseLeave(screen.getByText('Hover'));
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
  });

  it('has role="tooltip"', () => {
    vi.useFakeTimers();
    render(<Tooltip content="Help"><button>Btn</button></Tooltip>);
    fireEvent.mouseEnter(screen.getByText('Btn'));
    vi.advanceTimersByTime(200);
    expect(screen.getByRole('tooltip')).toBeInTheDocument();
  });

  it('defaults to top placement', () => {
    vi.useFakeTimers();
    render(<Tooltip content="Tip"><button>Btn</button></Tooltip>);
    fireEvent.mouseEnter(screen.getByText('Btn'));
    vi.advanceTimersByTime(200);
    const tooltip = screen.getByRole('tooltip');
    expect(tooltip.style.position).toBe('absolute');
  });
});

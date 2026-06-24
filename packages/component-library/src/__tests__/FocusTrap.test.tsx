import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { FocusTrap } from '../FocusTrap';

describe('FocusTrap', () => {
  it('renders children', () => {
    render(
      <FocusTrap active={false}>
        <button>Click me</button>
      </FocusTrap>,
    );
    expect(screen.getByText('Click me')).toBeInTheDocument();
  });

  it('renders wrapper div', () => {
    const { container } = render(
      <FocusTrap active={false}>
        <div>Content</div>
      </FocusTrap>,
    );
    expect(container.firstChild).toBeInstanceOf(HTMLDivElement);
  });

  it('renders multiple children', () => {
    render(
      <FocusTrap active={false}>
        <button>First</button>
        <button>Second</button>
      </FocusTrap>,
    );
    expect(screen.getByText('First')).toBeInTheDocument();
    expect(screen.getByText('Second')).toBeInTheDocument();
  });
});

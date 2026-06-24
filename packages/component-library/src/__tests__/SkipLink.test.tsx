import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { SkipLink } from '../SkipLink';

describe('SkipLink', () => {
  it('renders with default text', () => {
    render(<SkipLink />);
    expect(screen.getByText('Skip to main content')).toBeInTheDocument();
  });

  it('renders with custom text', () => {
    render(<SkipLink>Skip navigation</SkipLink>);
    expect(screen.getByText('Skip navigation')).toBeInTheDocument();
  });

  it('has href pointing to target id', () => {
    render(<SkipLink targetId="content" />);
    expect(screen.getByText('Skip to main content')).toHaveAttribute('href', '#content');
  });

  it('defaults to #main-content', () => {
    render(<SkipLink />);
    expect(screen.getByText('Skip to main content')).toHaveAttribute('href', '#main-content');
  });

  it('is an anchor element', () => {
    render(<SkipLink />);
    expect(screen.getByRole('link')).toBeInTheDocument();
  });
});

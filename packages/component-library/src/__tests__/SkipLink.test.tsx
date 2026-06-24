import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { SkipLink } from '../SkipLink';

describe('SkipLink', () => {
  it('renders with default text', () => {
    render(<SkipLink />);
    expect(screen.getByText('Skip to main content')).toBeInTheDocument();
  });

  it('renders with custom text', () => {
    render(<SkipLink>Skip to content</SkipLink>);
    expect(screen.getByText('Skip to content')).toBeInTheDocument();
  });

  it('has correct href', () => {
    render(<SkipLink targetId="main" />);
    expect(screen.getByText('Skip to main content')).toHaveAttribute('href', '#main');
  });

  it('has correct default target', () => {
    render(<SkipLink />);
    expect(screen.getByText('Skip to main content')).toHaveAttribute('href', '#main-content');
  });
});

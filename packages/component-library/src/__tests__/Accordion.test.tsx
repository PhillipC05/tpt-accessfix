import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Accordion } from '../Accordion';

const items = [
  { id: '1', title: 'Section 1', content: <p>Content 1</p> },
  { id: '2', title: 'Section 2', content: <p>Content 2</p> },
  { id: '3', title: 'Section 3', content: <p>Content 3</p> },
];

describe('Accordion', () => {
  it('renders all accordion headers', () => {
    render(<Accordion items={items} />);
    expect(screen.getByText('Section 1')).toBeInTheDocument();
    expect(screen.getByText('Section 2')).toBeInTheDocument();
    expect(screen.getByText('Section 3')).toBeInTheDocument();
  });

  it('does not show content when collapsed', () => {
    render(<Accordion items={items} />);
    expect(screen.queryByText('Content 1')).not.toBeVisible();
  });

  it('expands panel when header is clicked', () => {
    render(<Accordion items={items} />);
    fireEvent.click(screen.getByText('Section 1'));
    expect(screen.getByText('Content 1')).toBeVisible();
  });

  it('collapses panel when header is clicked again', () => {
    render(<Accordion items={items} />);
    fireEvent.click(screen.getByText('Section 1'));
    expect(screen.getByText('Content 1')).toBeVisible();
    fireEvent.click(screen.getByText('Section 1'));
    expect(screen.queryByText('Content 1')).not.toBeVisible();
  });

  it('sets aria-expanded correctly', () => {
    render(<Accordion items={items} />);
    const button = screen.getByText('Section 1').closest('button')!;
    expect(button).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(button);
    expect(button).toHaveAttribute('aria-expanded', 'true');
  });

  it('opens only one section at a time when allowMultiple is false', () => {
    render(<Accordion items={items} />);
    fireEvent.click(screen.getByText('Section 1'));
    fireEvent.click(screen.getByText('Section 2'));
    expect(screen.getByText('Content 1')).not.toBeVisible();
    expect(screen.getByText('Content 2')).toBeVisible();
  });

  it('opens multiple sections when allowMultiple is true', () => {
    render(<Accordion items={items} allowMultiple />);
    fireEvent.click(screen.getByText('Section 1'));
    fireEvent.click(screen.getByText('Section 2'));
    expect(screen.getByText('Content 1')).toBeVisible();
    expect(screen.getByText('Content 2')).toBeVisible();
  });

  it('respects defaultOpenIds', () => {
    render(<Accordion items={items} defaultOpenIds={['1']} />);
    expect(screen.getByText('Content 1')).toBeVisible();
    expect(screen.queryByText('Content 2')).not.toBeVisible();
  });

  it('calls onChange when toggling', () => {
    const onChange = vi.fn();
    render(<Accordion items={items} onChange={onChange} />);
    fireEvent.click(screen.getByText('Section 1'));
    expect(onChange).toHaveBeenCalledWith(['1']);
  });

  it('disables button when item is disabled', () => {
    const disabledItems = [{ ...items[0], disabled: true }, items[1]];
    render(<Accordion items={disabledItems} />);
    const button = screen.getByText('Section 1').closest('button')!;
    expect(button).toBeDisabled();
  });
});

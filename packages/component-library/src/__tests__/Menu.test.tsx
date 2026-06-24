import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Menu } from '../Menu';

const items = [
  { id: 'edit', label: 'Edit' },
  { id: 'delete', label: 'Delete' },
  { id: 'sep', separator: true, label: '' },
  { id: 'copy', label: 'Copy' },
];

describe('Menu', () => {
  const defaultProps = {
    items,
    onSelect: vi.fn(),
    trigger: 'Actions',
  };

  beforeEach(() => vi.clearAllMocks());

  it('renders trigger button', () => {
    render(<Menu {...defaultProps} />);
    expect(screen.getByText('Actions')).toBeInTheDocument();
  });

  it('has aria-haspopup="menu"', () => {
    render(<Menu {...defaultProps} />);
    expect(screen.getByRole('button', { name: 'Actions' })).toHaveAttribute('aria-haspopup', 'menu');
  });

  it('opens menu on click', () => {
    render(<Menu {...defaultProps} />);
    fireEvent.click(screen.getByText('Actions'));
    expect(screen.getByRole('menu')).toBeInTheDocument();
  });

  it('renders menu items', () => {
    render(<Menu {...defaultProps} />);
    fireEvent.click(screen.getByText('Actions'));
    expect(screen.getAllByRole('menuitem')).toHaveLength(3);
  });

  it('calls onSelect when item is clicked', () => {
    render(<Menu {...defaultProps} />);
    fireEvent.click(screen.getByText('Actions'));
    fireEvent.click(screen.getByText('Edit'));
    expect(defaultProps.onSelect).toHaveBeenCalledWith('edit');
  });

  it('renders separator', () => {
    render(<Menu {...defaultProps} />);
    fireEvent.click(screen.getByText('Actions'));
    expect(screen.getByRole('separator')).toBeInTheDocument();
  });

  it('sets aria-expanded on trigger', () => {
    render(<Menu {...defaultProps} />);
    const trigger = screen.getByRole('button', { name: 'Actions' });
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
  });

  it('closes on Escape via trigger button', () => {
    render(<Menu {...defaultProps} />);
    const trigger = screen.getByRole('button', { name: 'Actions' });
    fireEvent.click(trigger);
    expect(screen.getByRole('menu')).toBeInTheDocument();
    fireEvent.keyDown(trigger, { key: 'Escape' });
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });
});

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Dropdown } from '../Dropdown';

const options = [
  { value: 'apple', label: 'Apple' },
  { value: 'banana', label: 'Banana' },
  { value: 'cherry', label: 'Cherry' },
];

beforeEach(() => {
  Element.prototype.scrollIntoView = vi.fn();
});

describe('Dropdown', () => {
  const defaultProps = {
    options,
    onChange: vi.fn(),
    label: 'Fruit',
  };

  beforeEach(() => vi.clearAllMocks());

  it('renders label and trigger button', () => {
    render(<Dropdown {...defaultProps} />);
    expect(screen.getByText('Fruit')).toBeInTheDocument();
    expect(screen.getByRole('combobox')).toBeInTheDocument();
  });

  it('shows placeholder when no value selected', () => {
    render(<Dropdown {...defaultProps} />);
    expect(screen.getByText('Select an option')).toBeInTheDocument();
  });

  it('opens listbox on click', () => {
    render(<Dropdown {...defaultProps} />);
    fireEvent.click(screen.getByRole('combobox'));
    expect(screen.getByRole('listbox')).toBeInTheDocument();
    expect(screen.getAllByRole('option')).toHaveLength(3);
  });

  it('selects option and calls onChange', () => {
    render(<Dropdown {...defaultProps} />);
    fireEvent.click(screen.getByRole('combobox'));
    fireEvent.click(screen.getByText('Banana'));
    expect(defaultProps.onChange).toHaveBeenCalledWith('banana');
  });

  it('closes after selection', () => {
    render(<Dropdown {...defaultProps} />);
    fireEvent.click(screen.getByRole('combobox'));
    fireEvent.click(screen.getByText('Banana'));
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('shows selected value in trigger', () => {
    render(<Dropdown {...defaultProps} value="cherry" />);
    expect(screen.getByText('Cherry')).toBeInTheDocument();
  });

  it('sets aria-expanded correctly', () => {
    render(<Dropdown {...defaultProps} />);
    const combobox = screen.getByRole('combobox');
    expect(combobox).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(combobox);
    expect(combobox).toHaveAttribute('aria-expanded', 'true');
  });

  it('renders aria-selected on options', () => {
    render(<Dropdown {...defaultProps} value="apple" />);
    fireEvent.click(screen.getByRole('combobox'));
    const option = screen.getByRole('option', { name: 'Apple' });
    expect(option).toHaveAttribute('aria-selected', 'true');
  });

  it('displays error message', () => {
    render(<Dropdown {...defaultProps} error="Required field" />);
    expect(screen.getByRole('alert')).toHaveTextContent('Required field');
  });

  it('disables the combobox', () => {
    render(<Dropdown {...defaultProps} disabled />);
    expect(screen.getByRole('combobox')).toBeDisabled();
  });

  it('closes on Escape key', () => {
    render(<Dropdown {...defaultProps} />);
    fireEvent.click(screen.getByRole('combobox'));
    fireEvent.keyDown(screen.getByRole('combobox'), { key: 'Escape' });
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('navigates with arrow keys', () => {
    render(<Dropdown {...defaultProps} />);
    fireEvent.click(screen.getByRole('combobox'));
    fireEvent.keyDown(screen.getByRole('combobox'), { key: 'ArrowDown' });
    fireEvent.keyDown(screen.getByRole('combobox'), { key: 'ArrowDown' });
    fireEvent.keyDown(screen.getByRole('combobox'), { key: 'ArrowUp' });
    expect(screen.getByRole('combobox')).toHaveAttribute('aria-expanded', 'true');
  });

  it('selects with Enter key', () => {
    render(<Dropdown {...defaultProps} />);
    fireEvent.click(screen.getByRole('combobox'));
    fireEvent.keyDown(screen.getByRole('combobox'), { key: 'ArrowDown' });
    fireEvent.keyDown(screen.getByRole('combobox'), { key: 'Enter' });
    expect(defaultProps.onChange).toHaveBeenCalledWith('apple');
  });
});

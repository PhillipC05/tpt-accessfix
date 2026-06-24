import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Dropdown } from '../Dropdown';

describe('Dropdown', () => {
  const options = [
    { value: '1', label: 'Option 1' },
    { value: '2', label: 'Option 2' },
    { value: '3', label: 'Option 3', disabled: true },
  ];

  const defaultProps = {
    options,
    value: '',
    onChange: vi.fn(),
    label: 'Test Dropdown',
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders with label', () => {
    render(<Dropdown {...defaultProps} />);
    expect(screen.getByLabelText('Test Dropdown')).toBeInTheDocument();
  });

  it('shows placeholder when no value selected', () => {
    render(<Dropdown {...defaultProps} />);
    expect(screen.getByText('Select an option')).toBeInTheDocument();
  });

  it('shows selected option label', () => {
    render(<Dropdown {...defaultProps} value="1" />);
    expect(screen.getByText('Option 1')).toBeInTheDocument();
  });

  it('opens dropdown on click', () => {
    render(<Dropdown {...defaultProps} />);
    fireEvent.click(screen.getByRole('combobox'));
    expect(screen.getByRole('listbox')).toBeInTheDocument();
  });

  it('selects option on click', () => {
    render(<Dropdown {...defaultProps} />);
    fireEvent.click(screen.getByRole('combobox'));
    fireEvent.click(screen.getByText('Option 2'));
    expect(defaultProps.onChange).toHaveBeenCalledWith('2');
  });

  it('does not select disabled option', () => {
    render(<Dropdown {...defaultProps} />);
    fireEvent.click(screen.getByRole('combobox'));
    fireEvent.click(screen.getByText('Option 3'));
    expect(defaultProps.onChange).not.toHaveBeenCalled();
  });

  it('closes on Escape key', () => {
    render(<Dropdown {...defaultProps} />);
    fireEvent.click(screen.getByRole('combobox'));
    expect(screen.getByRole('listbox')).toBeInTheDocument();
    fireEvent.keyDown(screen.getByRole('combobox'), { key: 'Escape' });
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('navigates with arrow keys', () => {
    render(<Dropdown {...defaultProps} />);
    const combobox = screen.getByRole('combobox');
    fireEvent.click(combobox);
    fireEvent.keyDown(combobox, { key: 'ArrowDown' });
    fireEvent.keyDown(combobox, { key: 'Enter' });
    expect(defaultProps.onChange).toHaveBeenCalledWith('1');
  });

  it('shows error message', () => {
    render(<Dropdown {...defaultProps} error="Required field" />);
    expect(screen.getByRole('alert')).toHaveTextContent('Required field');
  });

  it('disables interaction when disabled prop is true', () => {
    render(<Dropdown {...defaultProps} disabled />);
    fireEvent.click(screen.getByRole('combobox'));
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });
});

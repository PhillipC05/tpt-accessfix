import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ComboBox } from '../ComboBox';

const options = [
  { value: 'react', label: 'React' },
  { value: 'vue', label: 'Vue' },
  { value: 'angular', label: 'Angular' },
];

describe('ComboBox', () => {
  const defaultProps = {
    options,
    onChange: vi.fn(),
    label: 'Framework',
  };

  beforeEach(() => vi.clearAllMocks());

  it('renders label and input', () => {
    render(<ComboBox {...defaultProps} />);
    expect(screen.getByLabelText('Framework')).toBeInTheDocument();
    expect(screen.getByRole('combobox')).toBeInTheDocument();
  });

  it('sets role="combobox" on input', () => {
    render(<ComboBox {...defaultProps} />);
    expect(screen.getByRole('combobox')).toHaveAttribute('role', 'combobox');
  });

  it('opens listbox on focus', () => {
    render(<ComboBox {...defaultProps} />);
    fireEvent.focus(screen.getByRole('combobox'));
    expect(screen.getByRole('listbox')).toBeInTheDocument();
  });

  it('renders options in listbox', () => {
    render(<ComboBox {...defaultProps} />);
    fireEvent.focus(screen.getByRole('combobox'));
    expect(screen.getAllByRole('option')).toHaveLength(3);
  });

  it('sets aria-expanded correctly', () => {
    render(<ComboBox {...defaultProps} />);
    const input = screen.getByRole('combobox');
    expect(input).toHaveAttribute('aria-expanded', 'false');
    fireEvent.focus(input);
    expect(input).toHaveAttribute('aria-expanded', 'true');
  });

  it('filters options when typing', () => {
    render(<ComboBox {...defaultProps} />);
    fireEvent.focus(screen.getByRole('combobox'));
    fireEvent.change(screen.getByRole('combobox'), { target: { value: 'Re' } });
    expect(screen.getAllByRole('option')).toHaveLength(1);
    expect(screen.getByText('React')).toBeInTheDocument();
  });

  it('selects option with Enter', () => {
    render(<ComboBox {...defaultProps} />);
    fireEvent.focus(screen.getByRole('combobox'));
    fireEvent.keyDown(screen.getByRole('combobox'), { key: 'ArrowDown' });
    fireEvent.keyDown(screen.getByRole('combobox'), { key: 'Enter' });
    expect(defaultProps.onChange).toHaveBeenCalledWith('react');
  });

  it('closes on Escape', () => {
    render(<ComboBox {...defaultProps} />);
    fireEvent.focus(screen.getByRole('combobox'));
    fireEvent.keyDown(screen.getByRole('combobox'), { key: 'Escape' });
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('shows error state', () => {
    render(<ComboBox {...defaultProps} error="Required" />);
    expect(screen.getByRole('alert')).toHaveTextContent('Required');
    expect(screen.getByRole('combobox')).toHaveAttribute('aria-invalid', 'true');
  });

  it('disables the input', () => {
    render(<ComboBox {...defaultProps} disabled />);
    expect(screen.getByRole('combobox')).toBeDisabled();
  });

  it('selects option on click', () => {
    render(<ComboBox {...defaultProps} />);
    fireEvent.focus(screen.getByRole('combobox'));
    fireEvent.click(screen.getByText('Vue'));
    expect(defaultProps.onChange).toHaveBeenCalledWith('vue');
  });

  it('sets aria-selected on selected option', () => {
    render(<ComboBox {...defaultProps} value="vue" />);
    fireEvent.focus(screen.getByRole('combobox'));
    expect(screen.getByRole('option', { name: 'Vue' })).toHaveAttribute('aria-selected', 'true');
  });
});

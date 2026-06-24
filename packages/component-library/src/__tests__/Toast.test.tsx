import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Toast, ToastContainer } from '../Toast';

describe('Toast', () => {
  const defaultProps = {
    id: 'toast-1',
    message: 'Test notification',
    onClose: vi.fn(),
  };

  beforeEach(() => vi.clearAllMocks());

  it('renders message', () => {
    render(<Toast {...defaultProps} />);
    expect(screen.getByText('Test notification')).toBeInTheDocument();
  });

  it('has role="alert"', () => {
    render(<Toast {...defaultProps} />);
    expect(screen.getByRole('alert')).toBeInTheDocument();
  });

  it('calls onClose when dismiss button is clicked', () => {
    render(<Toast {...defaultProps} />);
    fireEvent.click(screen.getByLabelText('Dismiss notification'));
    expect(defaultProps.onClose).toHaveBeenCalledWith('toast-1');
  });

  it('renders info icon by default', () => {
    render(<Toast {...defaultProps} />);
    expect(screen.getByText('ℹ')).toBeInTheDocument();
  });

  it('renders success icon', () => {
    render(<Toast {...defaultProps} type="success" />);
    expect(screen.getByText('✓')).toBeInTheDocument();
  });

  it('renders warning icon', () => {
    render(<Toast {...defaultProps} type="warning" />);
    expect(screen.getByText('⚠')).toBeInTheDocument();
  });

  it('renders error icon', () => {
    render(<Toast {...defaultProps} type="error" />);
    expect(screen.getByText('✕')).toBeInTheDocument();
  });
});

describe('ToastContainer', () => {
  it('renders multiple toasts', () => {
    const toasts = [
      { id: '1', message: 'First' },
      { id: '2', message: 'Second' },
    ];
    render(<ToastContainer toasts={toasts} onClose={vi.fn()} />);
    expect(screen.getByText('First')).toBeInTheDocument();
    expect(screen.getByText('Second')).toBeInTheDocument();
  });

  it('has aria-label for notifications', () => {
    render(<ToastContainer toasts={[]} onClose={vi.fn()} />);
    expect(screen.getByLabelText('Notifications')).toBeInTheDocument();
  });
});

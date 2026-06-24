import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Tabs } from '../Tabs';

const items = [
  { id: 'tab1', label: 'Tab 1', content: <p>Panel 1</p> },
  { id: 'tab2', label: 'Tab 2', content: <p>Panel 2</p> },
  { id: 'tab3', label: 'Tab 3', content: <p>Panel 3</p> },
];

describe('Tabs', () => {
  it('renders all tab buttons', () => {
    render(<Tabs items={items} />);
    expect(screen.getByRole('tab', { name: 'Tab 1' })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Tab 2' })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Tab 3' })).toBeInTheDocument();
  });

  it('selects first tab by default', () => {
    render(<Tabs items={items} />);
    expect(screen.getByRole('tab', { name: 'Tab 1' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Panel 1');
  });

  it('switches tab on click', () => {
    render(<Tabs items={items} />);
    fireEvent.click(screen.getByRole('tab', { name: 'Tab 2' }));
    expect(screen.getByRole('tab', { name: 'Tab 2' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Panel 2');
  });

  it('calls onChange when switching tabs', () => {
    const onChange = vi.fn();
    render(<Tabs items={items} onChange={onChange} />);
    fireEvent.click(screen.getByRole('tab', { name: 'Tab 3' }));
    expect(onChange).toHaveBeenCalledWith('tab3');
  });

  it('has proper aria-controls on tabs', () => {
    render(<Tabs items={items} />);
    const tab = screen.getByRole('tab', { name: 'Tab 1' });
    expect(tab).toHaveAttribute('aria-controls', 'tabpanel-tab1');
  });

  it('has proper aria-labelledby on tabpanel', () => {
    render(<Tabs items={items} />);
    expect(screen.getByRole('tabpanel')).toHaveAttribute('aria-labelledby', 'tab-tab1');
  });

  it('uses roving tabindex pattern', () => {
    render(<Tabs items={items} />);
    expect(screen.getByRole('tab', { name: 'Tab 1' })).toHaveAttribute('tabindex', '0');
    expect(screen.getByRole('tab', { name: 'Tab 2' })).toHaveAttribute('tabindex', '-1');
  });

  it('respects defaultTabId', () => {
    render(<Tabs items={items} defaultTabId="tab2" />);
    expect(screen.getByRole('tab', { name: 'Tab 2' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Panel 2');
  });

  it('disables tab when disabled prop is set', () => {
    const itemsWithDisabled = [...items, { id: 'tab4', label: 'Tab 4', content: <p>Panel 4</p>, disabled: true }];
    render(<Tabs items={itemsWithDisabled} />);
    expect(screen.getByRole('tab', { name: 'Tab 4' })).toBeDisabled();
  });
});

import { describe, it, expect } from 'vitest';
import * as exports from '../index';

describe('index exports', () => {
  it('exports Modal', () => {
    expect(exports.Modal).toBeDefined();
  });

  it('exports Dropdown', () => {
    expect(exports.Dropdown).toBeDefined();
  });

  it('exports DataTable', () => {
    expect(exports.DataTable).toBeDefined();
  });

  it('exports SkipLink', () => {
    expect(exports.SkipLink).toBeDefined();
  });

  it('exports FocusTrap', () => {
    expect(exports.FocusTrap).toBeDefined();
  });

  it('exports Accordion', () => {
    expect(exports.Accordion).toBeDefined();
  });

  it('exports Tabs', () => {
    expect(exports.Tabs).toBeDefined();
  });

  it('exports Tooltip', () => {
    expect(exports.Tooltip).toBeDefined();
  });

  it('exports Toast', () => {
    expect(exports.Toast).toBeDefined();
  });

  it('exports ToastContainer', () => {
    expect(exports.ToastContainer).toBeDefined();
  });

  it('exports Menu', () => {
    expect(exports.Menu).toBeDefined();
  });

  it('exports ComboBox', () => {
    expect(exports.ComboBox).toBeDefined();
  });

  it('exports useKeyboardNavigation', () => {
    expect(exports.useKeyboardNavigation).toBeDefined();
  });

  it('exports useFocusTrap', () => {
    expect(exports.useFocusTrap).toBeDefined();
  });

  it('exports useAnnounce', () => {
    expect(exports.useAnnounce).toBeDefined();
  });
});

import type { ReactNode } from 'react';

/**
 * Props for the Modal component.
 * An accessible modal dialog with focus trap and keyboard navigation.
 */
export interface ModalProps {
  /** Whether the modal is currently open */
  isOpen: boolean;
  /** Callback when the modal should close (e.g., Escape key, overlay click) */
  onClose: () => void;
  /** Title displayed in the modal header */
  title: string;
  /** Modal body content */
  children: ReactNode;
  /** Ref to the element that should receive initial focus */
  initialFocusRef?: React.RefObject<HTMLElement>;
  /** Modal size preset */
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

/**
 * A single option for the Dropdown or ComboBox components.
 */
export interface DropdownOption {
  /** Unique value identifier */
  value: string;
  /** Display label for the option */
  label: string;
  /** Whether this option is disabled and cannot be selected */
  disabled?: boolean;
}

/**
 * Props for the Dropdown component.
 * An accessible select dropdown with keyboard navigation.
 */
export interface DropdownProps {
  /** List of selectable options */
  options: DropdownOption[];
  /** Currently selected value */
  value?: string;
  /** Callback when selection changes */
  onChange: (value: string) => void;
  /** Label text for the dropdown (used for aria-labelledby) */
  label: string;
  /** Placeholder text when no option is selected */
  placeholder?: string;
  /** Whether the dropdown is disabled */
  disabled?: boolean;
  /** Error message to display below the dropdown */
  error?: string;
  /** Custom HTML id for the dropdown button */
  id?: string;
}

/**
 * Column definition for the DataTable component.
 * @template T - The type of row data
 */
export interface Column<T = any> {
  /** Property key in the row data object */
  key: string;
  /** Column header text */
  header: string;
  /** Whether this column can be sorted */
  sortable?: boolean;
  /** Custom render function for cell content */
  render?: (row: T) => ReactNode;
  /** CSS width for the column */
  width?: string;
}

/**
 * Props for the DataTable component.
 * An accessible data table with sorting, pagination, and screen reader support.
 * @template T - The type of row data
 */
export interface DataTableProps<T = any> {
  /** Column definitions */
  columns: Column<T>[];
  /** Array of row data */
  data: T[];
  /** Table caption for screen readers */
  caption?: string;
  /** Whether columns are sortable */
  sortable?: boolean;
  /** Number of rows per page */
  pageSize?: number;
  /** Function to generate unique key for each row */
  rowKey: (row: T) => string;
  /** Whether the table is in a loading state */
  loading?: boolean;
  /** Message displayed when there is no data */
  emptyMessage?: string;
}

/**
 * Props for the SkipLink component.
 * A visually hidden link that becomes visible on focus for keyboard navigation.
 */
export interface SkipLinkProps {
  /** ID of the element to skip to (defaults to 'main-content') */
  targetId?: string;
  /** Link text content */
  children?: ReactNode;
}

/**
 * Props for the FocusTrap component.
 * Traps keyboard focus within its children when active.
 */
export interface FocusTrapProps {
  /** Whether the focus trap is currently active */
  active: boolean;
  /** Content to trap focus within */
  children: ReactNode;
}

/**
 * A single item in an Accordion.
 */
export interface AccordionItem {
  /** Unique identifier for the item */
  id: string;
  /** Header text for the accordion section */
  title: string;
  /** Content to display when the section is expanded */
  content: ReactNode;
  /** Whether this item is disabled and cannot be toggled */
  disabled?: boolean;
}

/**
 * Props for the Accordion component.
 * An accessible accordion with expandable sections and keyboard navigation.
 */
export interface AccordionProps {
  /** Array of accordion items */
  items: AccordionItem[];
  /** Whether multiple sections can be open simultaneously */
  allowMultiple?: boolean;
  /** IDs of items that should be open by default */
  defaultOpenIds?: string[];
  /** Callback when open items change */
  onChange?: (openIds: string[]) => void;
}

/**
 * A single tab panel.
 */
export interface TabItem {
  /** Unique identifier for the tab */
  id: string;
  /** Tab button label text */
  label: string;
  /** Content to display when the tab is active */
  content: ReactNode;
  /** Whether this tab is disabled */
  disabled?: boolean;
}

/**
 * Props for the Tabs component.
 * An accessible tab interface with keyboard navigation.
 */
export interface TabsProps {
  /** Array of tab items */
  items: TabItem[];
  /** ID of the tab that should be active by default */
  defaultTabId?: string;
  /** Callback when the active tab changes */
  onChange?: (tabId: string) => void;
}

/**
 * Props for the Tooltip component.
 * An accessible tooltip that appears on hover or focus.
 */
export interface TooltipProps {
  /** Tooltip content (text or ReactNode) */
  content: ReactNode;
  /** Element that triggers the tooltip */
  children: ReactNode;
  /** Where the tooltip should appear relative to the trigger */
  placement?: 'top' | 'bottom' | 'left' | 'right';
  /** Delay in milliseconds before showing the tooltip */
  delay?: number;
}

/**
 * Props for the Toast component.
 * An accessible toast notification with auto-dismiss.
 */
export interface ToastProps {
  /** Unique identifier for the toast */
  id: string;
  /** Toast message text */
  message: string;
  /** Toast type determining icon and styling */
  type?: 'info' | 'success' | 'warning' | 'error';
  /** Duration in milliseconds before auto-dismiss (0 for no auto-dismiss) */
  duration?: number;
  /** Callback when the toast is dismissed */
  onClose: (id: string) => void;
}

/**
 * A single menu item.
 */
export interface MenuItem {
  /** Unique identifier for the item */
  id: string;
  /** Display text for the menu item */
  label: string;
  /** Optional icon element */
  icon?: ReactNode;
  /** Whether this item is disabled */
  disabled?: boolean;
  /** Whether this item is a visual separator */
  separator?: boolean;
}

/**
 * Props for the Menu component.
 * An accessible dropdown menu with keyboard navigation.
 */
export interface MenuProps {
  /** Array of menu items */
  items: MenuItem[];
  /** Callback when a menu item is selected */
  onSelect: (itemId: string) => void;
  /** Element that triggers the menu */
  trigger: ReactNode;
}

/**
 * A single option for the ComboBox component.
 */
export interface ComboBoxOption {
  /** Unique value identifier */
  value: string;
  /** Display label for the option */
  label: string;
  /** Whether this option is disabled */
  disabled?: boolean;
}

/**
 * Props for the ComboBox component.
 * An accessible combobox with type-ahead filtering and keyboard navigation.
 */
export interface ComboBoxProps {
  /** List of selectable options */
  options: ComboBoxOption[];
  /** Currently selected value */
  value?: string;
  /** Callback when selection changes */
  onChange: (value: string) => void;
  /** Label text for the combobox */
  label: string;
  /** Placeholder text when no option is selected */
  placeholder?: string;
  /** Whether the combobox is disabled */
  disabled?: boolean;
  /** Error message to display */
  error?: string;
  /** Custom HTML id for the input */
  id?: string;
  /** Whether the combobox supports type-ahead filtering */
  filterable?: boolean;
}

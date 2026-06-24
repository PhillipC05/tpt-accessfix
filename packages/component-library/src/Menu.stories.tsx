import type { Meta, StoryObj } from '@storybook/react';
import { Menu } from './Menu';

const meta: Meta<typeof Menu> = {
  title: 'Components/Menu',
  component: Menu,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  argTypes: {
    onSelect: {
      action: 'selected',
      description: 'Called when menu item is selected',
    },
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

const items = [
  { id: '1', label: 'Edit' },
  { id: '2', label: 'Duplicate' },
  { id: '3', separator: true },
  { id: '4', label: 'Delete' },
];

export const Default: Story = {
  args: {
    items,
    trigger: 'Menu',
    onSelect: (id) => console.log('Selected:', id),
  },
};

export const WithIcons: Story = {
  args: {
    items: [
      { id: '1', label: 'Copy', icon: '📋' },
      { id: '2', label: 'Paste', icon: '📄' },
      { id: '3', label: 'Cut', icon: '✂️' },
    ],
    trigger: 'Edit',
    onSelect: (id) => console.log('Selected:', id),
  },
};

export const WithDisabledItem: Story = {
  args: {
    items: [
      { id: '1', label: 'Enabled' },
      { id: '2', label: 'Disabled', disabled: true },
    ],
    trigger: 'Options',
    onSelect: (id) => console.log('Selected:', id),
  },
};

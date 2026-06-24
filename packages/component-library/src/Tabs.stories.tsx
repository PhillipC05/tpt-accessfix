import type { Meta, StoryObj } from '@storybook/react';
import { Tabs } from './Tabs';

const meta: Meta<typeof Tabs> = {
  title: 'Components/Tabs',
  component: Tabs,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  argTypes: {
    onChange: {
      action: 'changed',
      description: 'Called when active tab changes',
    },
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

const items = [
  {
    id: 'tab1',
    label: 'Tab 1',
    content: 'Content for Tab 1',
  },
  {
    id: 'tab2',
    label: 'Tab 2',
    content: 'Content for Tab 2',
  },
  {
    id: 'tab3',
    label: 'Tab 3',
    content: 'Content for Tab 3',
  },
];

export const Default: Story = {
  args: {
    items,
  },
};

export const WithDefaultTab: Story = {
  args: {
    items,
    defaultTabId: 'tab2',
  },
};

export const WithDisabledTab: Story = {
  args: {
    items: [
      ...items,
      {
        id: 'tab4',
        label: 'Disabled Tab',
        content: 'This tab is disabled',
        disabled: true,
      },
    ],
  },
};

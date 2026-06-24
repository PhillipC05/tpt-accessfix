import type { Meta, StoryObj } from '@storybook/react';
import { Tooltip } from './Tooltip';

const meta: Meta<typeof Tooltip> = {
  title: 'Components/Tooltip',
  component: Tooltip,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  argTypes: {
    content: {
      control: 'text',
      description: 'Tooltip content',
    },
    placement: {
      control: 'select',
      options: ['top', 'bottom', 'left', 'right'],
      description: 'Tooltip placement',
    },
    delay: {
      control: 'number',
      description: 'Delay in ms before showing',
    },
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    content: 'This is a tooltip',
    children: <button>Hover me</button>,
  },
};

export const Bottom: Story = {
  args: {
    content: 'Tooltip at bottom',
    children: <button>Bottom tooltip</button>,
    placement: 'bottom',
  },
};

export const Left: Story = {
  args: {
    content: 'Tooltip on left',
    children: <button>Left tooltip</button>,
    placement: 'left',
  },
};

export const Right: Story = {
  args: {
    content: 'Tooltip on right',
    children: <button>Right tooltip</button>,
    placement: 'right',
  },
};

export const LongContent: Story = {
  args: {
    content: 'This is a very long tooltip content that wraps to multiple lines',
    children: <button>Long tooltip</button>,
  },
};

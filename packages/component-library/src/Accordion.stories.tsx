import type { Meta, StoryObj } from '@storybook/react';
import { Accordion } from './Accordion';

const meta: Meta<typeof Accordion> = {
  title: 'Components/Accordion',
  component: Accordion,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  argTypes: {
    allowMultiple: {
      control: 'boolean',
      description: 'Allow multiple items to be open',
    },
    onChange: {
      action: 'changed',
      description: 'Called when open items change',
    },
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

const items = [
  {
    id: '1',
    title: 'First Section',
    content: 'Content for the first section.',
  },
  {
    id: '2',
    title: 'Second Section',
    content: 'Content for the second section.',
  },
  {
    id: '3',
    title: 'Third Section',
    content: 'Content for the third section.',
  },
];

export const Default: Story = {
  args: {
    items,
  },
};

export const WithDefaultOpen: Story = {
  args: {
    items,
    defaultOpenIds: ['1'],
  },
};

export const MultipleOpen: Story = {
  args: {
    items,
    allowMultiple: true,
    defaultOpenIds: ['1', '3'],
  },
};

export const WithDisabledItem: Story = {
  args: {
    items: [
      ...items,
      {
        id: '4',
        title: 'Disabled Section',
        content: 'This section cannot be opened.',
        disabled: true,
      },
    ],
  },
};

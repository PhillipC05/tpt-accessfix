import type { Meta, StoryObj } from '@storybook/react';
import { ComboBox } from './ComboBox';

const meta: Meta<typeof ComboBox> = {
  title: 'Components/ComboBox',
  component: ComboBox,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  argTypes: {
    label: {
      control: 'text',
      description: 'ComboBox label',
    },
    placeholder: {
      control: 'text',
      description: 'Placeholder text',
    },
    disabled: {
      control: 'boolean',
      description: 'Whether the combobox is disabled',
    },
    filterable: {
      control: 'boolean',
      description: 'Whether the combobox is filterable',
    },
    error: {
      control: 'text',
      description: 'Error message to display',
    },
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

const options = [
  { value: '1', label: 'Option 1' },
  { value: '2', label: 'Option 2' },
  { value: '3', label: 'Option 3' },
  { value: '4', label: 'Disabled Option', disabled: true },
];

export const Default: Story = {
  args: {
    options,
    value: '',
    onChange: (value) => console.log('Selected:', value),
    label: 'Select an option',
  },
};

export const WithValue: Story = {
  args: {
    options,
    value: '2',
    onChange: (value) => console.log('Selected:', value),
    label: 'Select an option',
  },
};

export const Disabled: Story = {
  args: {
    options,
    value: '',
    onChange: (value) => console.log('Selected:', value),
    label: 'Disabled ComboBox',
    disabled: true,
  },
};

export const NonFilterable: Story = {
  args: {
    options,
    value: '',
    onChange: (value) => console.log('Selected:', value),
    label: 'Non-filterable ComboBox',
    filterable: false,
  },
};

export const WithError: Story = {
  args: {
    options,
    value: '',
    onChange: (value) => console.log('Selected:', value),
    label: 'Required Field',
    error: 'This field is required',
  },
};

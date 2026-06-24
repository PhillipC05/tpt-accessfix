import type { Meta, StoryObj } from '@storybook/react';
import { Toast, ToastContainer } from './Toast';

const meta: Meta<typeof Toast> = {
  title: 'Components/Toast',
  component: Toast,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  argTypes: {
    type: {
      control: 'select',
      options: ['info', 'success', 'warning', 'error'],
      description: 'Toast type',
    },
    duration: {
      control: 'number',
      description: 'Duration in ms before auto-close',
    },
    onClose: {
      action: 'closed',
      description: 'Called when toast is closed',
    },
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Info: Story = {
  args: {
    id: '1',
    message: 'This is an info message',
    type: 'info',
    onClose: (id) => console.log('Closed:', id),
  },
};

export const Success: Story = {
  args: {
    id: '2',
    message: 'Operation completed successfully',
    type: 'success',
    onClose: (id) => console.log('Closed:', id),
  },
};

export const Warning: Story = {
  args: {
    id: '3',
    message: 'Please check your input',
    type: 'warning',
    onClose: (id) => console.log('Closed:', id),
  },
};

export const Error: Story = {
  args: {
    id: '4',
    message: 'An error occurred',
    type: 'error',
    onClose: (id) => console.log('Closed:', id),
  },
};

export const Container: StoryObj<typeof ToastContainer> = {
  render: () => (
    <ToastContainer
      toasts={[
        { id: '1', message: 'Info message', type: 'info' },
        { id: '2', message: 'Success message', type: 'success' },
        { id: '3', message: 'Warning message', type: 'warning' },
      ]}
      onClose={(id) => console.log('Closed:', id)}
    />
  ),
};

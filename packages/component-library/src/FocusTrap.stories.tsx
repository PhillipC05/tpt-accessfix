import type { Meta, StoryObj } from '@storybook/react';
import { FocusTrap } from './FocusTrap';

const meta: Meta<typeof FocusTrap> = {
  title: 'Components/FocusTrap',
  component: FocusTrap,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  argTypes: {
    active: {
      control: 'boolean',
      description: 'Whether the focus trap is active',
    },
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Active: Story = {
  args: {
    active: true,
    children: (
      <div style={{ padding: '16px', border: '1px solid #ccc', borderRadius: '4px' }}>
        <h3>Focus Trap Active</h3>
        <p>Tab through these elements:</p>
        <button>Button 1</button>
        <button>Button 2</button>
        <input placeholder="Input field" />
      </div>
    ),
  },
};

export const Inactive: Story = {
  args: {
    active: false,
    children: (
      <div style={{ padding: '16px', border: '1px solid #ccc', borderRadius: '4px' }}>
        <h3>Focus Trap Inactive</h3>
        <p>Tab can leave this area.</p>
        <button>Button 1</button>
        <button>Button 2</button>
      </div>
    ),
  },
};

export const ModalExample: StoryObj = {
  render: () => (
    <div>
      <p>Click the button to open a modal with focus trap:</p>
      <button onClick={() => document.getElementById('modal')?.focus()}>
        Open Modal
      </button>
      <FocusTrap active={true}>
        <div
          id="modal"
          role="dialog"
          aria-modal="true"
          style={{
            padding: '16px',
            border: '1px solid #ccc',
            borderRadius: '4px',
            marginTop: '16px',
            background: '#f9f9f9',
          }}
        >
          <h3>Modal with Focus Trap</h3>
          <p>Tab will cycle through these elements:</p>
          <button>Action 1</button>
          <button>Action 2</button>
          <button>Close</button>
        </div>
      </FocusTrap>
    </div>
  ),
};

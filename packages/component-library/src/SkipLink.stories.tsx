import type { Meta, StoryObj } from '@storybook/react';
import { SkipLink } from './SkipLink';

const meta: Meta<typeof SkipLink> = {
  title: 'Components/SkipLink',
  component: SkipLink,
  parameters: {
    layout: 'fullscreen',
  },
  tags: ['autodocs'],
  argTypes: {
    targetId: {
      control: 'text',
      description: 'Target element ID',
    },
    children: {
      control: 'text',
      description: 'Link text',
    },
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    targetId: 'main-content',
    children: 'Skip to main content',
  },
};

export const CustomText: Story = {
  args: {
    targetId: 'main-content',
    children: 'Skip to content',
  },
};

export const WithPageLayout: StoryObj = {
  render: () => (
    <div>
      <SkipLink targetId="main" />
      <header style={{ padding: '16px', background: '#f5f5f5' }}>
        <h1>Page Header</h1>
        <nav>
          <a href="#home">Home</a> | <a href="#about">About</a>
        </nav>
      </header>
      <main id="main" style={{ padding: '16px' }}>
        <h2>Main Content</h2>
        <p>This is the main content area.</p>
      </main>
    </div>
  ),
};

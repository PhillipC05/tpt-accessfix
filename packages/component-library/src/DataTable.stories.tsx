import type { Meta, StoryObj } from '@storybook/react';
import { DataTable } from './DataTable';

const meta: Meta<typeof DataTable> = {
  title: 'Components/DataTable',
  component: DataTable,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  argTypes: {
    caption: {
      control: 'text',
      description: 'Table caption',
    },
    sortable: {
      control: 'boolean',
      description: 'Whether columns are sortable',
    },
    pageSize: {
      control: 'number',
      description: 'Number of rows per page',
    },
    loading: {
      control: 'boolean',
      description: 'Whether the table is loading',
    },
    emptyMessage: {
      control: 'text',
      description: 'Message when no data',
    },
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
}

const columns = [
  { key: 'id', header: 'ID', width: '80px' },
  { key: 'name', header: 'Name' },
  { key: 'email', header: 'Email' },
  { key: 'role', header: 'Role' },
];

const sampleData: User[] = [
  { id: 1, name: 'John Doe', email: 'john@example.com', role: 'Admin' },
  { id: 2, name: 'Jane Smith', email: 'jane@example.com', role: 'User' },
  { id: 3, name: 'Bob Johnson', email: 'bob@example.com', role: 'User' },
];

export const Default: Story = {
  args: {
    columns,
    data: sampleData,
    caption: 'User List',
    rowKey: (row: User) => row.id.toString(),
  },
};

export const Sortable: Story = {
  args: {
    columns,
    data: sampleData,
    caption: 'Sortable User List',
    sortable: true,
    rowKey: (row: User) => row.id.toString(),
  },
};

export const WithPagination: Story = {
  args: {
    columns,
    data: Array.from({ length: 25 }, (_, i) => ({
      id: i + 1,
      name: `User ${i + 1}`,
      email: `user${i + 1}@example.com`,
      role: i % 2 === 0 ? 'Admin' : 'User',
    })),
    caption: 'Paginated User List',
    pageSize: 10,
    rowKey: (row: User) => row.id.toString(),
  },
};

export const Loading: Story = {
  args: {
    columns,
    data: [],
    caption: 'Loading Users',
    loading: true,
    rowKey: (row: User) => row.id.toString(),
  },
};

export const Empty: Story = {
  args: {
    columns,
    data: [],
    caption: 'Empty User List',
    emptyMessage: 'No users found',
    rowKey: (row: User) => row.id.toString(),
  },
};

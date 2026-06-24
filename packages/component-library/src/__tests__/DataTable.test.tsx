import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { DataTable } from '../DataTable';

describe('DataTable', () => {
  const columns = [
    { key: 'name', header: 'Name' },
    { key: 'age', header: 'Age' },
  ];

  const data = [
    { name: 'Alice', age: 25 },
    { name: 'Bob', age: 30 },
    { name: 'Charlie', age: 35 },
  ];

  it('renders table with headers', () => {
    render(<DataTable columns={columns} data={data} rowKey={(row) => row.name} />);
    expect(screen.getByText('Name')).toBeInTheDocument();
    expect(screen.getByText('Age')).toBeInTheDocument();
  });

  it('renders table rows', () => {
    render(<DataTable columns={columns} data={data} rowKey={(row) => row.name} />);
    expect(screen.getByText('Alice')).toBeInTheDocument();
    expect(screen.getByText('Bob')).toBeInTheDocument();
    expect(screen.getByText('Charlie')).toBeInTheDocument();
  });

  it('renders caption', () => {
    render(<DataTable columns={columns} data={data} caption="User List" rowKey={(row) => row.name} />);
    expect(screen.getByText('User List')).toBeInTheDocument();
  });

  it('shows empty message when no data', () => {
    render(<DataTable columns={columns} data={[]} rowKey={(row) => row.name} />);
    expect(screen.getByText('No data available')).toBeInTheDocument();
  });

  it('shows loading state', () => {
    render(<DataTable columns={columns} data={[]} loading rowKey={(row) => row.name} />);
    expect(screen.getByText('Loading...')).toBeInTheDocument();
  });

  it('sorts data when sortable is true', () => {
    render(<DataTable columns={columns} data={data} sortable rowKey={(row) => row.name} />);
    fireEvent.click(screen.getByText('Age'));
    const rows = screen.getAllByRole('row');
    expect(rows[1]).toHaveTextContent('Alice');
    expect(rows[2]).toHaveTextContent('Bob');
    expect(rows[3]).toHaveTextContent('Charlie');
  });

  it('renders pagination when data exceeds pageSize', () => {
    const largeData = Array.from({ length: 25 }, (_, i) => ({ name: `User ${i}`, age: i }));
    render(<DataTable columns={columns} data={largeData} pageSize={10} rowKey={(row) => row.name} />);
    expect(screen.getByLabelText('Next page')).toBeInTheDocument();
  });
});

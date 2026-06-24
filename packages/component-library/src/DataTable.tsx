import React, { useState, useMemo } from 'react';
import type { DataTableProps } from './types.js';

export function DataTable<T extends Record<string, any>>({
  columns,
  data,
  caption,
  sortable = false,
  pageSize = 20,
  rowKey,
  loading = false,
  emptyMessage = 'No data available',
}: DataTableProps<T>) {
  const [sortColumn, setSortColumn] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [currentPage, setCurrentPage] = useState(0);

  const sortedData = useMemo(() => {
    if (!sortColumn) return data;
    return [...data].sort((a, b) => {
      const aVal = a[sortColumn];
      const bVal = b[sortColumn];
      if (aVal == null) return 1;
      if (bVal == null) return -1;
      const cmp = String(aVal).localeCompare(String(bVal), undefined, { numeric: true });
      return sortDirection === 'asc' ? cmp : -cmp;
    });
  }, [data, sortColumn, sortDirection]);

  const pageCount = Math.ceil(sortedData.length / pageSize);
  const pageData = sortedData.slice(currentPage * pageSize, (currentPage + 1) * pageSize);

  const handleSort = (key: string) => {
    if (sortColumn === key) {
      setSortDirection(d => d === 'asc' ? 'desc' : 'asc');
    } else {
      setSortColumn(key);
      setSortDirection('asc');
    }
  };

  const tableId = 'data-table';

  return (
    <div role="region" aria-labelledby={tableId} style={{ overflowX: 'auto' }}>
      {caption && (
        <h3 id={tableId} style={{ marginBottom: '8px', fontSize: '1rem', fontWeight: 600 }}>
          {caption}
        </h3>
      )}
      <table
        role="table"
        aria-label={caption}
        style={{
          width: '100%',
          borderCollapse: 'collapse',
          fontSize: '0.875rem',
        }}
      >
        <thead>
          <tr>
            {columns.map(col => (
              <th
                key={col.key}
                scope="col"
                aria-sort={
                  sortColumn === col.key
                    ? sortDirection === 'asc' ? 'ascending' : 'descending'
                    : undefined
                }
                onClick={() => sortable && col.sortable !== false && handleSort(col.key)}
                style={{
                  padding: '8px 12px',
                  textAlign: 'left',
                  borderBottom: '2px solid #e5e7eb',
                  fontWeight: 600,
                  cursor: sortable && col.sortable !== false ? 'pointer' : 'default',
                  userSelect: 'none',
                  width: col.width,
                }}
              >
                {col.header}
                {sortable && col.sortable !== false && sortColumn === col.key && (
                  <span aria-hidden="true" style={{ marginLeft: '4px' }}>
                    {sortDirection === 'asc' ? ' ↑' : ' ↓'}
                  </span>
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr>
              <td colSpan={columns.length} style={{ textAlign: 'center', padding: '32px' }}>
                Loading...
              </td>
            </tr>
          ) : pageData.length === 0 ? (
            <tr>
              <td colSpan={columns.length} style={{ textAlign: 'center', padding: '32px', color: '#6b7280' }}>
                {emptyMessage}
              </td>
            </tr>
          ) : (
            pageData.map(row => (
              <tr key={rowKey(row)} style={{ borderBottom: '1px solid #e5e7eb' }}>
                {columns.map(col => (
                  <td key={col.key} style={{ padding: '8px 12px' }}>
                    {col.render ? col.render(row) : row[col.key]}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
      {pageCount > 1 && (
        <nav aria-label="Table pagination" style={{ display: 'flex', justifyContent: 'center', gap: '4px', marginTop: '12px' }}>
          <button
            onClick={() => setCurrentPage(p => Math.max(0, p - 1))}
            disabled={currentPage === 0}
            aria-label="Previous page"
            style={pageButtonStyles}
          >
            ◀
          </button>
          {Array.from({ length: pageCount }, (_, i) => (
            <button
              key={i}
              onClick={() => setCurrentPage(i)}
              aria-label={`Page ${i + 1}`}
              aria-current={i === currentPage ? 'page' : undefined}
              style={{
                ...pageButtonStyles,
                background: i === currentPage ? '#3b82f6' : 'white',
                color: i === currentPage ? 'white' : '#374151',
                fontWeight: i === currentPage ? 600 : 400,
              }}
            >
              {i + 1}
            </button>
          ))}
          <button
            onClick={() => setCurrentPage(p => Math.min(pageCount - 1, p + 1))}
            disabled={currentPage >= pageCount - 1}
            aria-label="Next page"
            style={pageButtonStyles}
          >
            ▶
          </button>
        </nav>
      )}
    </div>
  );
}

const pageButtonStyles: React.CSSProperties = {
  padding: '6px 10px',
  border: '1px solid #d1d5db',
  borderRadius: '4px',
  cursor: 'pointer',
  fontSize: '0.75rem',
  minWidth: '32px',
};
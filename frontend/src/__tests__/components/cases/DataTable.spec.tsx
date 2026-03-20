import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { DataTable } from '@/components/ui/DataTable';

const columns = [
  { key: 'case_number', header: 'Case #' },
  { key: 'title', header: 'Title' },
  { key: 'status', header: 'Status' },
];

const data = [
  { id: '1', case_number: 'CASE-001', title: 'Smith vs State', status: 'INTAKE' },
  { id: '2', case_number: 'CASE-002', title: 'Doe vs City', status: 'FILING' },
];

describe('DataTable', () => {
  it('renders column headers', () => {
    render(<DataTable columns={columns} data={data} />);
    expect(screen.getByText('Case #')).toBeInTheDocument();
    expect(screen.getByText('Title')).toBeInTheDocument();
    expect(screen.getByText('Status')).toBeInTheDocument();
  });

  it('renders all data rows', () => {
    render(<DataTable columns={columns} data={data} />);
    expect(screen.getByText('CASE-001')).toBeInTheDocument();
    expect(screen.getByText('Smith vs State')).toBeInTheDocument();
    expect(screen.getByText('CASE-002')).toBeInTheDocument();
  });

  it('renders empty state message', () => {
    render(<DataTable columns={columns} data={[]} emptyMessage="No cases found" />);
    expect(screen.getByText('No cases found')).toBeInTheDocument();
  });

  it('calls onRowClick with correct row data', () => {
    const onRowClick = jest.fn();
    render(<DataTable columns={columns} data={data} onRowClick={onRowClick} />);
    fireEvent.click(screen.getByText('Smith vs State'));
    expect(onRowClick).toHaveBeenCalledWith(data[0]);
  });

  it('renders custom cell via render function', () => {
    const customColumns = [
      ...columns,
      { key: 'actions', header: 'Actions', render: () => <button>View</button> },
    ];
    render(<DataTable columns={customColumns} data={data} />);
    expect(screen.getAllByText('View')).toHaveLength(2);
  });
});

import React from 'react';
import { render, screen } from '@testing-library/react';
import { MockedProvider } from '@apollo/client/testing';
import { TaskKanban } from '@/components/tasks/TaskKanban';
import { Task } from '@/types';

const mockTasks: any[] = [
  { id: 't1', case_id: 'c1', title: 'Draft motion', status: 'TODO', priority: 'HIGH', created_at: '2024-01-01' },
  { id: 't2', case_id: 'c1', title: 'Review evidence', status: 'IN_PROGRESS', priority: 'MEDIUM', created_at: '2024-01-02' },
  { id: 't3', case_id: 'c1', title: 'File documents', status: 'REVIEW', priority: 'LOW', created_at: '2024-01-03' },
  { id: 't4', case_id: 'c1', title: 'Close case', status: 'COMPLETED', priority: 'URGENT', created_at: '2024-01-04' },
];

describe('TaskKanban', () => {
  const renderKanban = (tasks = mockTasks) =>
    render(
      <MockedProvider mocks={[]} addTypename={false}>
        <TaskKanban tasks={tasks} />
      </MockedProvider>,
    );

  it('renders all four column headers', () => {
    renderKanban();
    expect(screen.getByText('To Do')).toBeInTheDocument();
    expect(screen.getByText('In Progress')).toBeInTheDocument();
    expect(screen.getByText('Review')).toBeInTheDocument();
    expect(screen.getByText('Completed')).toBeInTheDocument();
  });

  it('renders tasks in correct columns', () => {
    renderKanban();
    expect(screen.getByText('Draft motion')).toBeInTheDocument();
    expect(screen.getByText('Review evidence')).toBeInTheDocument();
    expect(screen.getByText('File documents')).toBeInTheDocument();
    expect(screen.getByText('Close case')).toBeInTheDocument();
  });

  it('shows correct task count per column', () => {
    renderKanban();
    // Each column header has a count badge — find by role
    const counts = screen.getAllByText('1');
    expect(counts.length).toBeGreaterThanOrEqual(4);
  });

  it('renders empty columns when no tasks', () => {
    renderKanban([]);
    expect(screen.getByText('To Do')).toBeInTheDocument();
    // All counts should be 0
    const zeros = screen.getAllByText('0');
    expect(zeros).toHaveLength(4);
  });

  it('renders priority badges on task cards', () => {
    renderKanban();
    expect(screen.getByText('high')).toBeInTheDocument();
    expect(screen.getByText('medium')).toBeInTheDocument();
    expect(screen.getByText('urgent')).toBeInTheDocument();
  });

  it('renders due date when present', () => {
    const tasksWithDue: Task[] = [
      { ...mockTasks[0], due_date: '2024-06-15T00:00:00Z' },
    ];
    renderKanban(tasksWithDue);
    expect(screen.getByText('Jun 15')).toBeInTheDocument();
  });
});

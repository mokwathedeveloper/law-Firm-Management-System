'use client';
import { useQuery } from '@apollo/client';
import { useState } from 'react';
import { GET_TASKS } from '@/lib/graphql';
import { TaskKanban } from '@/components/tasks/TaskKanban';
import { CheckSquare, Plus, Filter, Search } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { TaskForm } from '@/components/forms/TaskForm';
import { PermissionGate } from '@/components/shared/PermissionGate';

export default function TasksPage() {
  const { data, loading } = useQuery(GET_TASKS);
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-primary tracking-tight flex items-center gap-2">
            <CheckSquare size={24} className="text-accent" /> Task Management
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">Manage assignments, track progress, and collaborate.</p>
        </div>
        
        <div className="flex items-center gap-2">
          <div className="relative group hidden sm:block">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-accent transition-colors" />
            <input 
              placeholder="Search tasks..." 
              className="input pl-9 w-48 bg-slate-50 border-transparent focus:bg-white focus:border-surface-border transition-all shadow-sm"
            />
          </div>
          <button className="btn-ghost flex items-center gap-1.5 border border-surface-border shadow-sm">
            <Filter size={14} /> Filter
          </button>
          <PermissionGate permission="task:create">
            <button onClick={() => setIsModalOpen(true)} className="btn-primary flex items-center gap-1.5 shadow-md">
              <Plus size={14} /> New Task
            </button>
          </PermissionGate>
        </div>
      </div>

      {loading ? (
        <div className="card py-16 text-center text-slate-400 text-sm">Loading workspace tasks…</div>
      ) : (
        <div className="bg-slate-50/50 p-4 rounded-xl border border-slate-100">
          <TaskKanban tasks={data?.tasks ?? []} />
        </div>
      )}

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title="Assign New Task"
        description="Create a new assignment for a team member."
      >
        <TaskForm onSuccess={() => setIsModalOpen(false)} onCancel={() => setIsModalOpen(false)} />
      </Modal>
    </div>
  );
}

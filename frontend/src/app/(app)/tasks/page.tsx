'use client';
import { useQuery } from '@apollo/client';
import { useState, useMemo } from 'react';
import { GET_TASKS } from '@/lib/graphql';
import { TaskKanban } from '@/components/tasks/TaskKanban';
import { 
  CheckSquare, 
  Plus, 
  Filter, 
  Search, 
  Activity, 
  Clock, 
  AlertCircle,
  LayoutDashboard,
  Kanban,
  CheckCircle2
} from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { TaskForm } from '@/components/forms/TaskForm';
import { PermissionGate } from '@/components/shared/PermissionGate';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';

import { PageHeader } from '@/components/shared/PageHeader';

export default function TasksPage() {
  const { data, loading } = useQuery(GET_TASKS);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const tasks = data?.tasks ?? [];
  
  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((t: any) => t.status === 'COMPLETED').length;
    const urgent = tasks.filter((t: any) => t.priority === 'URGENT').length;
    const progress = total > 0 ? Math.round((completed / total) * 100) : 0;
    
    return { total, completed, urgent, progress };
  }, [tasks]);

  return (
    <div className="space-y-12 animate-fade-in max-w-[1600px] mx-auto pb-24 px-6 sm:px-10 lg:px-12">
      <PageHeader 
        title="Active Docket"
        subtitle="Task Management"
        description="Coordinate assignments, track progress, and manage legal workflows across the firm registry."
        icon={CheckSquare}
        actions={
          <>
            <div className="relative group hidden sm:block">
              <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-blue-600 transition-colors" />
              <input 
                placeholder="Deep search tasks..." 
                className="h-14 pl-12 pr-4 w-64 bg-white/50 border border-slate-200 rounded-[1.25rem] text-sm font-bold placeholder:text-slate-300 focus:ring-4 focus:ring-blue-600/5 focus:border-blue-600 transition-all shadow-sm"
              />
            </div>
            <Button variant="outline" className="gap-2 h-14 rounded-[1.25rem] px-8 border-slate-200 font-black text-[10px] uppercase tracking-widest shadow-sm hover:bg-white hover:shadow-premium transition-all">
              <Filter size={16} /> Filters
            </Button>
            <PermissionGate permission="task:create">
              <Button onClick={() => setIsModalOpen(true)} className="gap-2 shadow-2xl bg-slate-950 text-white hover:bg-slate-900 h-14 rounded-[1.25rem] px-8 font-black text-[10px] uppercase tracking-widest transition-all hover:-translate-y-1 active:translate-y-0">
                <Plus size={18} strokeWidth={3} />
                Assign Task
              </Button>
            </PermissionGate>
          </>
        }
      />


      {/* Task Insight Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-6">
        <Card className="border-none shadow-premium bg-white p-6">
          <div className="flex items-center justify-between">
            <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600 shadow-sm border border-blue-100/50">
              <Activity size={18} />
            </div>
            <Badge variant="outline" className="text-[8px] font-black h-4 border-slate-100 uppercase">Live</Badge>
          </div>
          <div className="mt-4">
            <p className="text-3xl font-black text-slate-900 leading-none tracking-tighter">{stats.total}</p>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-2">Total Assignments</p>
          </div>
        </Card>

        <Card className="border-none shadow-premium bg-white p-6">
          <div className="flex items-center justify-between">
            <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600 shadow-sm border border-emerald-100/50">
              <CheckCircle2 size={18} />
            </div>
            <span className="text-[10px] font-black text-emerald-600">{stats.progress}%</span>
          </div>
          <div className="mt-4">
            <p className="text-3xl font-black text-slate-900 leading-none tracking-tighter">{stats.completed}</p>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-2">Completed Work</p>
          </div>
        </Card>

        <Card className="border-none shadow-premium bg-white p-6">
          <div className="flex items-center justify-between">
            <div className="p-2.5 rounded-xl bg-red-50 text-red-600 shadow-sm border border-red-100/50">
              <AlertCircle size={18} />
            </div>
            <Badge variant="destructive" className="text-[8px] font-black h-4 px-1 shadow-none">Action Required</Badge>
          </div>
          <div className="mt-4">
            <p className="text-3xl font-black text-slate-900 leading-none tracking-tighter">{stats.urgent}</p>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-2">Urgent Matters</p>
          </div>
        </Card>

        <Card className="border-none shadow-premium bg-slate-900 text-white p-6 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-accent/10 rounded-full blur-3xl -mr-8 -mt-8" />
          <div className="relative z-10">
            <div className="p-2.5 rounded-xl bg-white/10 text-blue-600 shadow-inner border border-white/5 w-fit">
              <Activity size={18} />
            </div>
            <div className="mt-4">
              <p className="text-3xl font-black text-white leading-none tracking-tighter">Active</p>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-2">Registry Lifecycle</p>
            </div>
          </div>
        </Card>
      </div>

      {loading ? (
        <div className="py-20 text-center flex flex-col items-center gap-4">
          <Activity size={40} className="text-blue-600 animate-pulse" />
          <p className="text-slate-400 font-black uppercase tracking-widest text-xs">Synchronizing Task Registry...</p>
        </div>
      ) : (
        <div className="bg-slate-50/40 p-8 rounded-[3rem] border border-slate-100/50 shadow-inner min-h-[600px]">
          <TaskKanban tasks={tasks} />
        </div>
      )}

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title="Initialize New Task"
        description="Delegate a new assignment to a team member within the firm registry."
      >
        <div className="pt-2">
          <TaskForm onSuccess={() => setIsModalOpen(false)} onCancel={() => setIsModalOpen(false)} />
        </div>
      </Modal>
    </div>
  );
}

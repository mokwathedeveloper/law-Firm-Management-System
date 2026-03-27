'use client';
import { useQuery } from '@apollo/client';
import { useState, useMemo } from 'react';
import { GET_TASKS } from '@/lib/graphql';
import { TaskKanban } from '@/components/tasks/TaskKanban';
import { useCurrentUser } from '@/hooks/useCurrentUser';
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
  CheckCircle2,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { TaskForm } from '@/components/forms/TaskForm';
import { PermissionGate } from '@/components/shared/PermissionGate';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import { PageHeader } from '@/components/shared/PageHeader';

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.05 }
  }
};

const item = {
  hidden: { y: 20, opacity: 0 },
  show: { y: 0, opacity: 1, transition: { type: 'spring', stiffness: 100, damping: 20 } }
};

export default function TasksPage() {
  const { user, loading: userLoading } = useCurrentUser();
  const { data, loading } = useQuery(GET_TASKS, {
    skip: userLoading || !user
  });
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
    <motion.div 
      variants={container}
      initial="hidden"
      animate="show"
      className="space-y-16 max-w-[1600px] mx-auto pb-24 px-6 sm:px-10 lg:px-12 pt-4"
    >
      <motion.div variants={item} className="flex flex-col lg:flex-row lg:items-end justify-between gap-10">
        <div className="space-y-4 max-w-2xl">
          <div className="flex items-center gap-3">
            <span className="h-px w-12 bg-slate-300" />
            <span className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400">Workflow Management</span>
          </div>
          <h1 className="text-5xl sm:text-7xl font-black text-slate-900 tracking-tighter leading-[0.9] flex flex-col">
            <span>Active Docket</span>
            <span className="text-blue-600 font-serif-organic italic opacity-90">task assignments.</span>
          </h1>
          <p className="text-slate-500 text-lg font-medium leading-relaxed max-w-lg">
            Coordinate assignments, track real-time progress, and manage complex legal workflows across the firm.
          </p>
        </div>
        
        <div className="flex items-center gap-4">
           <PermissionGate permission="task:create">
             <Button 
              onClick={() => setIsModalOpen(true)}
              className="button-organic min-w-[220px]"
            >
              <Sparkles size={18} strokeWidth={3} className="mr-2 text-blue-400" />
              Assign Task
            </Button>
           </PermissionGate>
        </div>
      </motion.div>

      {/* Task Insight Cards */}
      <motion.div variants={item} className="grid grid-cols-1 sm:grid-cols-4 gap-8">
        {[
          { label: 'Total Assignments', value: stats.total, icon: Activity, color: 'text-blue-600' },
          { label: 'Completed Work', value: `${stats.progress}%`, icon: CheckCircle2, color: 'text-emerald-600' },
          { label: 'Urgent Matters', value: stats.urgent, icon: AlertCircle, color: 'text-rose-600' },
          { label: 'Registry Sync', value: 'Live', icon: Clock, color: 'text-amber-600' },
        ].map((s, i) => (
          <div key={i} className="card-organic p-8 flex flex-col group hover:border-blue-100 transition-all duration-500">
             <div className="flex items-center justify-between mb-6">
                <div className="w-12 h-12 rounded-2xl bg-slate-50 flex items-center justify-center shrink-0 shadow-inner group-hover:rotate-6 transition-transform">
                   <s.icon size={22} strokeWidth={2.5} className={s.color} />
                </div>
                <Badge variant="outline" className="badge-organic border-slate-100 opacity-50">Log</Badge>
             </div>
             <p className="text-3xl font-black text-slate-950 tracking-tight">{s.value}</p>
             <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mt-2">{s.label}</p>
          </div>
        ))}
      </motion.div>

      {loading ? (
        <motion.div variants={item} className="py-40 text-center flex flex-col items-center gap-6">
          <div className="w-16 h-16 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin" />
          <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400">Syncing Task Registry...</p>
        </motion.div>
      ) : (
        <motion.div variants={item} className="bg-slate-50/50 p-1.5 rounded-[3rem] border border-slate-100 shadow-inner">
          <div className="card-organic p-10 min-h-[700px] border-none bg-white/70">
            <TaskKanban tasks={tasks} />
          </div>
        </motion.div>
      )}

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title="Initialize New Task"
        description="Delegate a new assignment to a team member within the firm registry with high-priority tracking."
      >
        <div className="pt-2">
          <TaskForm onSuccess={() => setIsModalOpen(false)} onCancel={() => setIsModalOpen(false)} />
        </div>
      </Modal>
    </motion.div>
  );
}

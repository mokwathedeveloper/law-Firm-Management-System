'use client';
import { useQuery } from '@apollo/client';
import { useRouter } from 'next/navigation';
import { memo, useMemo } from 'react';
import { 
  Briefcase, 
  CheckSquare, 
  Calendar, 
  FileText, 
  UsersRound,
  ArrowUpRight,
  Clock,
  LayoutDashboard,
  Plus,
  Sparkles,
  Search,
  ArrowRight,
  ShieldCheck,
  TrendingUp,
  ChevronRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { GET_DASHBOARD_STATS, GET_UPCOMING_HEARINGS, GET_TASKS } from '@/lib/graphql';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TaskKanban } from '@/components/tasks/TaskKanban';
import { HearingsList } from '@/components/dashboard/HearingsList';
import { CasePipeline } from '@/components/dashboard/CasePipeline';
import { FirmActivities } from '@/components/dashboard/FirmActivities';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/Skeleton';

const MemoizedTaskKanban = memo(TaskKanban);
const MemoizedHearingsList = memo(HearingsList);
const MemoizedCasePipeline = memo(CasePipeline);

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
};

const item = {
  hidden: { y: 20, opacity: 0 },
  show: { y: 0, opacity: 1 }
};

import { PageHeader } from '@/components/shared/PageHeader';

export default function DashboardPage() {
  const { user } = useCurrentUser();
  const router = useRouter();
  
  const { data: statsData, loading: statsLoading } = useQuery(GET_DASHBOARD_STATS);
  const { data: hearingsData } = useQuery(GET_UPCOMING_HEARINGS);
  const { data: tasksData } = useQuery(GET_TASKS);

  const stats = statsData?.dashboardStats;
  const priorityTasks = useMemo(() => tasksData?.tasks?.slice(0, 8) ?? [], [tasksData?.tasks]);
  const upcomingHearings = useMemo(() => hearingsData?.upcomingHearings ?? [], [hearingsData?.upcomingHearings]);

  const metricCards = useMemo(() => [
    { label: 'Active Litigation', value: stats?.activeCases, icon: Briefcase, color: 'text-blue-600', bg: 'bg-blue-50/50', gradient: 'from-blue-500/10 to-transparent' },
    { label: 'Pending Tasks', value: stats?.pendingTasks, icon: CheckSquare, color: 'text-indigo-600', bg: 'bg-indigo-50/50', gradient: 'from-indigo-500/10 to-transparent' },
    { label: 'Upcoming Hearings', value: stats?.upcomingHearings, icon: Calendar, color: 'text-purple-600', bg: 'bg-purple-50/50', gradient: 'from-purple-500/10 to-transparent' },
    { label: 'Total Clients', value: stats?.totalClients, icon: UsersRound, color: 'text-emerald-600', bg: 'bg-emerald-50/50', gradient: 'from-emerald-500/10 to-transparent' },
    { label: 'Vault Documents', value: stats?.documentsUploaded, icon: FileText, color: 'text-slate-600', bg: 'bg-slate-50/50', gradient: 'from-slate-500/10 to-transparent' },
  ], [stats]);

  return (
    <motion.div 
      variants={container}
      initial="hidden"
      animate="show"
      className="space-y-10 max-w-[1600px] mx-auto pb-24 px-6 sm:px-10 lg:px-12"
    >
      <PageHeader 
        title={`Greetings, ${user?.full_name?.split(' ')[0] || 'Counsel'}`}
        subtitle="Judicial Command Center"
        description="Unified firm intelligence & real-time registry synchronization."
        icon={LayoutDashboard}
        actions={
          <>
            <Button 
              variant="outline" 
              className="rounded-xl border-slate-200 h-11 px-6 hover:bg-white hover:shadow-premium transition-all font-black uppercase tracking-widest text-[9px] group bg-slate-50/50"
            >
              <Search size={16} className="mr-2 text-slate-400 group-hover:text-slate-900 transition-colors" />
              Global Search
            </Button>
            <Button 
              onClick={() => router.push('/cases?new=true')} 
              className="rounded-xl bg-slate-950 h-11 px-6 shadow-xl shadow-slate-200 hover:shadow-premium-hover hover:-translate-y-0.5 active:translate-y-0 transition-all font-black uppercase tracking-widest text-[9px] gap-2"
            >
              <Plus size={16} strokeWidth={3} />
              Register Matter
            </Button>
          </>
        }
      />


      {/* Metrics Section */}
      <motion.div variants={item} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
        {statsLoading ? (
          Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-44 rounded-2xl border border-slate-50 shadow-soft" />
          ))
        ) : (
          metricCards.map((m) => (
            <Card key={m.label} className="border-none shadow-premium hover:shadow-premium-hover transition-all duration-500 bg-white/60 backdrop-blur-xl group rounded-2xl overflow-hidden relative border border-white/40">
              <div className={cn("absolute inset-0 bg-gradient-to-br opacity-0 group-hover:opacity-100 transition-opacity duration-700", m.gradient)} />
              <CardContent className="p-6 relative z-10">
                <div className="flex items-start justify-between">
                  <div className={cn("p-3 rounded-xl transition-all duration-500 group-hover:scale-110 shadow-sm border border-slate-100 bg-white", m.bg)}>
                    <m.icon size={20} className={m.color} />
                  </div>
                  <div className="w-8 h-8 rounded-full flex items-center justify-center text-slate-200 group-hover:text-blue-600 group-hover:bg-blue-50 transition-all duration-500">
                    <ArrowUpRight size={18} strokeWidth={2.5} />
                  </div>
                </div>
                <div className="mt-6">
                  <p className="text-3xl font-black text-slate-900 tracking-tighter mb-1 group-hover:translate-x-1 transition-transform duration-500">
                    {m.value ?? '0'}
                  </p>
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em]">
                    {m.label}
                  </p>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </motion.div>

      {/* Main Grid Section */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
        <div className="xl:col-span-8 space-y-12">
          {/* Pipeline Component */}
          <motion.div variants={item} className="space-y-4">
            <div className="flex items-center gap-3 px-2">
              <div className="w-10 h-10 rounded-xl bg-slate-950 flex items-center justify-center shadow-lg">
                <TrendingUp size={18} strokeWidth={2.5} className="text-white" />
              </div>
              <div>
                <h2 className="text-xl font-black text-slate-900 tracking-tight">Matter Lifecycle</h2>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-0.5">Registry intelligence & progression</p>
              </div>
            </div>
            <MemoizedCasePipeline statusBreakdown={stats?.statusBreakdown} />
          </motion.div>
          
          {/* Task Board Section */}
          <motion.div variants={item} className="space-y-6">
            <div className="flex items-center justify-between px-2">
              <div className="flex items-center gap-4">
                <div className="w-11 h-11 rounded-2xl bg-white border border-slate-100 flex items-center justify-center shadow-sm">
                  <CheckSquare size={20} className="text-slate-950" />
                </div>
                <div>
                  <h2 className="text-xl font-black text-slate-900 tracking-tight">Active Docket</h2>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-0.5">Critical deliverables & timelines</p>
                </div>
              </div>
              <Button 
                variant="ghost" 
                onClick={() => router.push('/tasks')}
                className="rounded-xl text-slate-400 hover:text-slate-950 font-black text-[9px] uppercase tracking-[0.2em] group px-4 h-9"
              >
                Full Docket <ArrowRight size={14} className="ml-2 group-hover:translate-x-1 transition-transform" />
              </Button>
            </div>
            <div className="bg-slate-100/40 p-1.5 rounded-[2rem] border border-slate-200/50 shadow-inner overflow-hidden">
              <div className="bg-white/70 backdrop-blur-xl p-6 rounded-[1.8rem] min-h-[400px] border border-white/50">
                <MemoizedTaskKanban tasks={priorityTasks} />
              </div>
            </div>
          </motion.div>
        </div>

        <div className="xl:col-span-4 space-y-10">
          {/* Activity Sidebar */}
          <motion.div variants={item}>
            <FirmActivities />
          </motion.div>

          {/* Calendar Component */}
          <motion.div variants={item}>
            <Card className="border-none shadow-premium bg-white/60 backdrop-blur-xl rounded-2xl overflow-hidden group border border-white/40">
              <div className="p-6 border-b border-slate-100/50 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-white border border-slate-100 rounded-xl group-hover:scale-110 group-hover:rotate-3 transition-all duration-500 shadow-sm">
                    <Calendar size={18} className="text-slate-950" />
                  </div>
                  <div>
                    <h3 className="text-lg font-black text-slate-900 tracking-tight">Judicial Calendar</h3>
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mt-0.5">Upcoming Sessions</p>
                  </div>
                </div>
                <Badge className="font-black text-[8px] uppercase tracking-[0.2em] bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full border-none">Live Sync</Badge>
              </div>
              <div className="px-1">
                <MemoizedHearingsList hearings={upcomingHearings} />
              </div>
              <div className="p-6 bg-slate-50/50 border-t border-slate-100/50">
                <Button 
                  variant="ghost" 
                  onClick={() => router.push('/calendar')}
                  className="w-full h-11 rounded-xl text-[9px] font-black uppercase tracking-[0.2em] text-slate-400 hover:text-slate-950 transition-all group"
                >
                  Explore Full Schedule <ChevronRight size={14} strokeWidth={3} className="ml-2 group-hover:translate-x-1 transition-transform" />
                </Button>
              </div>
            </Card>
          </motion.div>

          {/* Premium Banner */}
          <motion.div variants={item}>
            <div className="bg-slate-950 rounded-[2rem] p-8 relative overflow-hidden group shadow-xl">
              <div className="absolute top-0 right-0 w-80 h-80 bg-blue-500/10 rounded-full blur-[100px] -mr-40 -mt-40 transition-all duration-1000 group-hover:bg-blue-500/20 group-hover:scale-110" />
              <div className="relative z-10 space-y-6">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-white/10 backdrop-blur-2xl border border-white/10 flex items-center justify-center shadow-2xl">
                    <ShieldCheck size={22} className="text-white animate-pulse" />
                  </div>
                  <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">Security Protocol</h4>
                </div>
                <div className="space-y-3">
                  <p className="text-xl font-black text-white leading-tight tracking-tight italic">
                    "Compliance is the cornerstone of judicial excellence."
                  </p>
                  <p className="text-xs text-slate-400 font-medium leading-relaxed">
                    Annual bar renewals are due by month-end. Ensure your credentials are current in the secure vault.
                  </p>
                </div>
                <Button className="w-full h-11 bg-white text-slate-950 font-black rounded-xl hover:bg-slate-50 hover:scale-[1.02] active:scale-[0.98] transition-all shadow-xl text-[9px] uppercase tracking-[0.2em]">
                  Acknowledge Protocol
                </Button>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}

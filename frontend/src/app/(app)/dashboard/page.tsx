'use client';
import { useQuery } from '@apollo/client';
import { useRouter } from 'next/navigation';
import { memo, useMemo } from 'react';
import { 
  Briefcase, 
  CheckSquare, 
  Calendar, 
  Users, 
  FileText, 
  TrendingUp, 
  Clock, 
  AlertCircle,
  Activity,
  ShieldCheck,
  ChevronRight,
  Gavel,
  CheckCircle2,
  UsersRound
} from 'lucide-react';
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

// Memoized heavy components to prevent unnecessary re-renders
const MemoizedTaskKanban = memo(TaskKanban);
const MemoizedHearingsList = memo(HearingsList);
const MemoizedCasePipeline = memo(CasePipeline);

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
    { label: 'Active Litigation', value: stats?.activeCases, icon: Gavel, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'Pending Tasks', value: stats?.pendingTasks, icon: CheckSquare, color: 'text-amber-600', bg: 'bg-amber-50' },
    { label: 'Upcoming Hearings', value: stats?.upcomingHearings, icon: Calendar, color: 'text-purple-600', bg: 'bg-purple-50' },
    { label: 'Total Clients', value: stats?.totalClients, icon: UsersRound, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { label: 'Vault Documents', value: stats?.documentsUploaded, icon: FileText, color: 'text-slate-600', bg: 'bg-slate-50' },
  ], [stats]);

  return (
    <div className="space-y-8 animate-fade-in max-w-[1600px] mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1">
          <h1 className="text-3xl font-black text-slate-900 tracking-tight leading-none">
            Welcome back, {user?.full_name?.split(' ')[0] || 'Counsel'}
          </h1>
          <p className="text-slate-500 text-sm font-medium">
            System status: <span className="text-emerald-600 font-bold uppercase tracking-widest text-[10px]">Operational</span> • Registry synchronized.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="hidden lg:flex items-center gap-2.5 px-4 py-2 bg-white rounded-2xl border border-slate-100 text-[10px] font-black text-slate-400 uppercase tracking-widest shadow-sm">
            <Clock size={14} className="text-accent" />
            Last Sync: Just now
          </div>
          <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200 gap-2 px-4 py-1.5 rounded-2xl shadow-sm">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[10px] font-black uppercase tracking-widest">Firm Live</span>
          </Badge>
        </div>
      </div>

      {/* Modern Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-6">
        {statsLoading ? (
          Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-32 rounded-3xl bg-slate-100/50 animate-pulse border border-slate-100" />
          ))
        ) : (
          metricCards.map((m) => (
            <Card key={m.label} className="border-none shadow-premium hover:shadow-xl transition-all duration-300 bg-white overflow-hidden group">
              <CardContent className="p-6 relative">
                <div className="flex items-center justify-between relative z-10">
                  <div className={cn("p-2.5 rounded-xl transition-colors shadow-sm", m.bg)}>
                    <m.icon size={18} className={m.color} />
                  </div>
                  <TrendingUp size={14} className="text-slate-200 group-hover:text-emerald-500 transition-colors" />
                </div>
                <div className="mt-5 relative z-10">
                  <p className="text-3xl font-black text-slate-900 leading-none tracking-tighter">
                    {m.value ?? '0'}
                  </p>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-2">
                    {m.label}
                  </p>
                </div>
                <m.icon size={80} className={cn("absolute -bottom-6 -right-6 opacity-[0.03] transition-transform group-hover:scale-110 group-hover:rotate-12", m.color)} />
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-10">
          <MemoizedCasePipeline statusBreakdown={stats?.statusBreakdown} />
          
          <div className="space-y-6">
            <div className="flex items-center justify-between px-2">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-white shadow-premium flex items-center justify-center border border-slate-50">
                  <CheckSquare size={20} className="text-accent" />
                </div>
                <h2 className="text-sm font-black text-slate-900 uppercase tracking-[0.2em]">Priority Task Board</h2>
              </div>
              <Button 
                variant="ghost" 
                onClick={() => router.push('/tasks')}
                className="text-[10px] font-black uppercase tracking-widest text-accent hover:bg-accent/5 rounded-xl px-4"
              >
                View Repository
              </Button>
            </div>
            <div className="bg-slate-50/40 p-8 rounded-[3rem] border border-slate-100/50 shadow-inner">
              <MemoizedTaskKanban tasks={priorityTasks} />
            </div>
          </div>
        </div>

        <div className="space-y-8">
          <FirmActivities />

          {/* Upcoming Schedule Card */}
          <Card className="border-none shadow-premium bg-white rounded-[2.5rem] overflow-hidden">
            <CardHeader className="bg-white border-b border-slate-50 p-8">
              <CardTitle className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-3">
                <Calendar size={16} className="text-accent" />
                Judicial Calendar
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <MemoizedHearingsList hearings={upcomingHearings} />
              <div className="p-6 bg-slate-50/50 border-t border-slate-50 flex justify-center">
                <Button 
                  variant="ghost" 
                  onClick={() => router.push('/calendar')}
                  className="text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-slate-900 h-8"
                >
                  View Full Schedule <ChevronRight size={14} className="ml-1" />
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Firm Notice Card */}
          <Card className="bg-slate-900 border-none shadow-2xl text-white rounded-[2.5rem] overflow-hidden relative group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-accent/10 rounded-full blur-3xl -mr-16 -mt-16 group-hover:bg-accent/20 transition-all duration-700" />
            <CardContent className="p-8 space-y-6 relative z-10">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-white/10 border border-white/5 shadow-inner text-accent">
                  <AlertCircle size={20} />
                </div>
                <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Firm Notice</h3>
              </div>
              <p className="text-sm leading-relaxed text-slate-300 font-medium italic">
                Annual bar association renewals are due by end of month. Please ensure all certificates are uploaded to the master vault.
              </p>
              <Button variant="outline" className="w-full border-white/10 text-white hover:bg-white/5 rounded-2xl h-12 text-[10px] font-black uppercase tracking-widest transition-all group-hover:border-accent/30">
                Acknowledge Receipt
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

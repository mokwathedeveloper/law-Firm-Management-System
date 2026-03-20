'use client';
import { useQuery } from '@apollo/client';
import { memo, useMemo } from 'react';
import { Briefcase, CheckSquare, Calendar, Users, FileText, TrendingUp, Clock, AlertCircle } from 'lucide-react';
import { GET_DASHBOARD_STATS, GET_UPCOMING_HEARINGS, GET_TASKS } from '@/lib/graphql';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TaskKanban } from '@/components/tasks/TaskKanban';
import { HearingsList } from '@/components/dashboard/HearingsList';
import { CasePipeline } from '@/components/dashboard/CasePipeline';
import { FirmActivities } from '@/components/dashboard/FirmActivities';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

// Memoized heavy components to prevent unnecessary re-renders
const MemoizedTaskKanban = memo(TaskKanban);
const MemoizedHearingsList = memo(HearingsList);
const MemoizedCasePipeline = memo(CasePipeline);

export default function DashboardPage() {
  const { user } = useCurrentUser();
  
  // Use useQuery with selective data fetching or polling if necessary
  const { data: statsData } = useQuery(GET_DASHBOARD_STATS);
  const { data: hearingsData } = useQuery(GET_UPCOMING_HEARINGS);
  const { data: tasksData } = useQuery(GET_TASKS);

  const stats = statsData?.dashboardStats;
  const priorityTasks = useMemo(() => tasksData?.tasks?.slice(0, 8) ?? [], [tasksData?.tasks]);
  const upcomingHearings = useMemo(() => hearingsData?.upcomingHearings ?? [], [hearingsData?.upcomingHearings]);

  const metricCards = useMemo(() => [
    { label: 'Active Cases', value: stats?.activeCases, icon: Briefcase, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'Pending Tasks', value: stats?.pendingTasks, icon: CheckSquare, color: 'text-amber-600', bg: 'bg-amber-50' },
    { label: 'Upcoming Hearings', value: stats?.upcomingHearings, icon: Calendar, color: 'text-purple-600', bg: 'bg-purple-50' },
    { label: 'Total Clients', value: stats?.totalClients, icon: Users, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { label: 'Documents', value: stats?.documentsUploaded, icon: FileText, color: 'text-slate-600', bg: 'bg-slate-50' },
  ], [stats]);

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Welcome back, {user?.full_name?.split(' ')[0] || 'Counsel'}
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Here is what's happening with your firm today.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 bg-white rounded-md border border-slate-200 text-xs font-medium text-slate-600 shadow-sm">
            <Clock size={14} className="text-accent" />
            Last updated: Just now
          </div>
          <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200 gap-1.5 px-3 py-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            System Live
          </Badge>
        </div>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {metricCards.map((m) => (
          <Card key={m.label} className="border-none shadow-sm hover:shadow-md transition-shadow group">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div className={cn("p-2 rounded-lg transition-colors", m.bg)}>
                  <m.icon size={18} className={m.color} />
                </div>
                <TrendingUp size={14} className="text-slate-300 group-hover:text-emerald-500 transition-colors" />
              </div>
              <div className="mt-4">
                <p className="text-2xl font-bold text-slate-900 leading-none tracking-tight">
                  {m.value ?? '0'}
                </p>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-2">
                  {m.label}
                </p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <MemoizedCasePipeline statusBreakdown={stats?.statusBreakdown} />
          
          <div className="space-y-4">
            <div className="flex items-center justify-between px-1">
              <h2 className="text-sm font-bold text-slate-700 uppercase tracking-widest">Priority Task Board</h2>
              <button className="text-xs font-bold text-accent hover:underline">View all tasks</button>
            </div>
            <MemoizedTaskKanban tasks={priorityTasks} />
          </div>
        </div>

        <div className="space-y-8">
          <FirmActivities />

          <Card className="border-none shadow-elevated overflow-hidden">
            <CardHeader className="bg-slate-50/50 border-b pb-4">
              <CardTitle className="text-sm font-bold text-slate-700 uppercase tracking-widest flex items-center gap-2">
                <Calendar size={16} className="text-accent" />
                Upcoming Hearings
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <MemoizedHearingsList hearings={upcomingHearings} />
            </CardContent>
          </Card>

          <Card className="bg-primary border-none shadow-lg text-white">
            <CardContent className="p-6 space-y-4">
              <div className="flex items-center gap-2 text-accent">
                <AlertCircle size={18} />
                <h3 className="text-xs font-bold uppercase tracking-widest">Firm Notice</h3>
              </div>
              <p className="text-sm leading-relaxed text-slate-300">
                Annual bar association renewals are due by end of month. Please ensure all certificates are uploaded to the vault.
              </p>
              <button className="w-full py-2 bg-white/10 hover:bg-white/20 transition-colors rounded-md text-xs font-bold uppercase tracking-widest">
                Acknowledge
              </button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

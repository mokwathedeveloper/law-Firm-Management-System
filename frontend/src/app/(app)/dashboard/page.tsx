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
  Plus,
  ArrowRight,
  TrendingUp,
  Clock,
  Activity,
  ChevronRight,
  Gavel,
  ShieldCheck,
  Sparkles,
  LayoutDashboard,
  Search
} from 'lucide-react';
import { GET_DASHBOARD_STATS, GET_UPCOMING_HEARINGS, GET_TASKS } from '@/lib/graphql';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { CasePipeline } from '@/components/dashboard/CasePipeline';
import { HearingsList } from '@/components/dashboard/HearingsList';
import { FirmActivities } from '@/components/dashboard/FirmActivities';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import Link from 'next/link';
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

export default function DashboardPage() {
  const router = useRouter();
  const { user, loading: userLoading } = useCurrentUser();
  const { data: statsData, loading: statsLoading } = useQuery(GET_DASHBOARD_STATS, {
    skip: userLoading || !user
  });
  const { data: hearingsData } = useQuery(GET_UPCOMING_HEARINGS, {
    skip: userLoading || !user
  });
  const { data: tasksData } = useQuery(GET_TASKS, {
    skip: userLoading || !user
  });

  const stats = statsData?.dashboardStats;
  const upcomingHearings = hearingsData?.upcomingHearings?.slice(0, 4) ?? [];

  return (
    <motion.div 
      variants={container}
      initial="hidden"
      animate="show"
      className="space-y-16 pb-24 pt-4 px-4 sm:px-6 lg:px-8 max-w-[1600px] mx-auto"
    >
      {/* Editorial Header */}
      <motion.div variants={item} className="flex flex-col lg:flex-row lg:items-end justify-between gap-10">
        <div className="space-y-4 max-w-2xl">
          <div className="flex items-center gap-3">
            <span className="h-px w-12 bg-slate-300" />
            <span className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400">Firm Overview</span>
          </div>
          <h1 className="text-5xl sm:text-7xl font-black text-slate-900 tracking-tighter leading-[0.9] flex flex-col">
            <span>Intelligence</span>
            <span className="text-blue-600 font-serif-organic italic opacity-90">for the registry.</span>
          </h1>
          <p className="text-slate-500 text-lg font-medium leading-relaxed max-w-lg">
            Welcome back, {user?.full_name?.split(' ')[0] || 'Counsel'}. Your firm's strategic workspace is synchronized and secure.
          </p>
        </div>
        
        <div className="flex items-center gap-4">
           <Button 
            onClick={() => router.push('/cases?new=true')}
            className="button-organic min-w-[220px]"
          >
            <Plus size={18} strokeWidth={3} className="mr-2" />
            Register Matter
          </Button>
        </div>
      </motion.div>

      {/* Organic Metrics Grid */}
      <motion.div variants={item} className="grid grid-cols-2 lg:grid-cols-4 gap-8">
        {[
          { label: 'Active Litigation', value: stats?.activeCases, icon: Briefcase, color: 'text-blue-600' },
          { label: 'Unresolved Tasks', value: stats?.pendingTasks, icon: CheckSquare, color: 'text-indigo-600' },
          { label: 'Docket Sessions', value: stats?.upcomingHearings, icon: Calendar, color: 'text-amber-600' },
          { label: 'Onboarded Clients', value: stats?.totalClients, icon: UsersRound, color: 'text-emerald-600' },
        ].map((s, i) => (
          <div 
            key={i} 
            className="card-organic card-organic-hover p-8 group relative overflow-hidden"
          >
             <div className="absolute top-0 right-0 w-32 h-32 bg-slate-50 rounded-full blur-3xl -mr-16 -mt-16 group-hover:bg-blue-50 transition-colors" />
             <div className="relative z-10">
                <div className={cn("w-12 h-12 rounded-2xl bg-slate-50 flex items-center justify-center mb-6 shadow-inner transition-transform group-hover:rotate-6", s.color)}>
                  <s.icon size={22} strokeWidth={2.5} />
                </div>
                <p className="text-4xl font-black text-slate-950 tracking-tighter">{s.value || '0'}</p>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mt-2">{s.label}</p>
             </div>
          </div>
        ))}
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Main Strategic Column */}
        <div className="lg:col-span-8 space-y-12">
          {/* Visual Pipeline */}
          <motion.div variants={item} className="card-organic p-10 bg-organic-mesh relative group">
            <div className="flex items-center justify-between mb-10">
               <div>
                 <h3 className="text-lg font-black text-slate-900 tracking-tight">Matter Pipeline Resolution</h3>
                 <p className="text-[11px] font-black text-slate-400 uppercase tracking-widest mt-1">Lifecycle Tracking</p>
               </div>
               <Badge variant="outline" className="badge-organic bg-white/50 border-slate-200">Live Sync</Badge>
            </div>
            <CasePipeline statusBreakdown={stats?.statusBreakdown} />
          </motion.div>

          {/* Activity Timeline Section */}
          <motion.div variants={item} className="space-y-6">
            <div className="flex items-center justify-between px-2">
              <h3 className="text-sm font-black text-slate-400 uppercase tracking-[0.3em] flex items-center gap-3">
                <Activity size={18} className="text-blue-600" /> Registry Pulse
              </h3>
              <Link href="/activities" className="text-[10px] font-black text-blue-600 uppercase tracking-widest hover:underline flex items-center gap-2 group">
                Full Audit Trail <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
            <div className="card-organic overflow-hidden">
               <FirmActivities />
            </div>
          </motion.div>
        </div>

        {/* Intelligence Sidebar */}
        <div className="lg:col-span-4 space-y-12">
          {/* Judicial Sessions */}
          <motion.div variants={item} className="space-y-8">
             <div className="flex items-center gap-3 px-2">
                <Gavel size={18} className="text-blue-600" />
                <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Judicial Sessions</h3>
             </div>
             
             {upcomingHearings.length > 0 ? (
               <div className="space-y-4">
                 <HearingsList hearings={upcomingHearings} />
                 <Button 
                    variant="ghost" 
                    onClick={() => router.push('/calendar')}
                    className="w-full h-12 text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-blue-600 rounded-2xl transition-all"
                  >
                    View Full Schedule <ChevronRight size={14} className="ml-2" />
                  </Button>
               </div>
             ) : (
               <div className="card-organic p-12 text-center border-dashed bg-slate-50/30">
                  <Calendar size={32} className="mx-auto text-slate-200 mb-4" />
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-relaxed">No judicial sessions docketed for this period.</p>
               </div>
             )}
          </motion.div>

          {/* System Protocol Banner */}
          <motion.div variants={item} className="card-organic p-8 bg-slate-900 text-white relative overflow-hidden group">
            <div className="absolute -bottom-12 -left-12 w-48 h-48 bg-blue-600/10 rounded-full blur-3xl transition-transform duration-1000 group-hover:scale-150" />
            <div className="relative z-10 space-y-6">
              <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center border border-white/10 shadow-inner">
                <ShieldCheck size={24} className="text-blue-400" />
              </div>
              <div className="space-y-2">
                <h4 className="text-lg font-black tracking-tight leading-none">Security Protocol Active</h4>
                <p className="text-[11px] text-slate-400 font-medium leading-relaxed uppercase tracking-widest">
                  Your session is protected with AES-256 encryption. All registry modifications are audit-indexed.
                </p>
              </div>
              <Button 
                onClick={() => router.push('/settings')}
                className="w-full bg-white text-slate-950 hover:bg-slate-100 rounded-xl h-12 font-black uppercase text-[9px] tracking-[0.2em] transition-all"
              >
                Security Settings
              </Button>
            </div>
          </motion.div>
          
          {/* Quick Help Link */}
          <motion.div variants={item} className="px-2">
             <div className="flex items-center justify-between p-6 card-organic bg-slate-50/50 border-slate-100">
                <div className="flex items-center gap-4">
                   <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center shadow-sm">
                      <Sparkles size={18} className="text-blue-500" />
                   </div>
                   <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Help Center</span>
                </div>
                <ArrowRight size={16} className="text-slate-300" />
             </div>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}

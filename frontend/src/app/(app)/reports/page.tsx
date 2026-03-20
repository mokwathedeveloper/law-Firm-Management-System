'use client';
import { useQuery } from '@apollo/client';
import { GET_DASHBOARD_STATS, GET_CASES } from '@/lib/graphql';
import { Briefcase, CheckSquare, Calendar, Users, FileText, TrendingUp, BarChart3, Clock } from 'lucide-react';
import { CasePipeline } from '@/components/dashboard/CasePipeline';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';

export default function ReportsPage() {
  const { data: statsData, loading: statsLoading } = useQuery(GET_DASHBOARD_STATS);
  const { data: casesData } = useQuery(GET_CASES);
  
  const s = statsData?.dashboardStats;
  const cases = casesData?.cases ?? [];

  const closedCases = cases.filter((c: any) => c.status === 'CLOSED').length;
  const openCases = cases.filter((c: any) => c.status !== 'CLOSED').length;

  const metricCards = [
    { label: 'Active Cases', value: s?.activeCases, icon: Briefcase, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'Pending Tasks', value: s?.pendingTasks, icon: CheckSquare, color: 'text-amber-600', bg: 'bg-amber-50' },
    { label: 'Upcoming Hearings', value: s?.upcomingHearings, icon: Calendar, color: 'text-purple-600', bg: 'bg-purple-50' },
    { label: 'Total Clients', value: s?.totalClients, icon: Users, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { label: 'Documents', value: s?.documentsUploaded, icon: FileText, color: 'text-slate-600', bg: 'bg-slate-50' },
  ];

  return (
    <div className="space-y-6 max-w-[1200px] animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-primary tracking-tight flex items-center gap-2">
            <BarChart3 size={24} className="text-accent" /> Analytics & Reports
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">Firm-wide performance metrics and litigation insights.</p>
        </div>
        <button className="btn-ghost flex items-center gap-2 border border-surface-border bg-white shadow-sm">
          <TrendingUp size={16} className="text-success" /> Generate PDF Report
        </button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {statsLoading ? (
          Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="card h-24 animate-pulse bg-slate-100/50" />
          ))
        ) : (
          metricCards.map((m) => (
            <Card key={m.label} className="border-none shadow-sm hover:shadow-md transition-shadow group">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className={cn("p-2 rounded-lg transition-colors", m.bg)}>
                    <m.icon size={16} className={m.color} />
                  </div>
                </div>
                <div className="mt-3">
                  <p className="text-xl font-bold text-slate-900 leading-none tracking-tight">
                    {m.value ?? '0'}
                  </p>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1.5">
                    {m.label}
                  </p>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <CasePipeline statusBreakdown={s?.statusBreakdown} />
          
          <Card className="shadow-elevated border-none">
            <CardHeader className="pb-6">
              <CardTitle className="text-sm font-bold text-slate-700 uppercase tracking-widest">Recent Activity Trends</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64 flex items-end justify-between gap-2 px-2">
                {/* Mock Bar Chart */}
                {[40, 70, 45, 90, 65, 85, 120].map((height, i) => (
                  <div key={i} className="w-full flex flex-col items-center gap-2 group">
                    <div 
                      className="w-full bg-slate-100 group-hover:bg-accent/20 rounded-t-sm transition-all relative overflow-hidden" 
                      style={{ height: `${height}px` }}
                    >
                      <div className="absolute bottom-0 w-full bg-accent/40 group-hover:bg-accent transition-colors" style={{ height: `${height * 0.6}px` }} />
                    </div>
                    <span className="text-[10px] font-bold text-slate-400">Day {i + 1}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="shadow-md border-none bg-primary text-white">
            <CardHeader className="pb-6">
              <CardTitle className="text-xs font-bold text-slate-400 uppercase tracking-widest">Litigation Success Rate</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-center relative mb-6">
                <svg className="w-32 h-32 transform -rotate-90">
                  <circle cx="64" cy="64" r="60" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-white/10" />
                  <circle 
                    cx="64" cy="64" r="60" stroke="currentColor" strokeWidth="8" fill="transparent" 
                    className="text-accent" 
                    strokeDasharray={`${2 * Math.PI * 60}`} 
                    strokeDashoffset={`${2 * Math.PI * 60 * (1 - (closedCases / (cases.length || 1)))}`} 
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-2xl font-black text-white">{Math.round((closedCases / (cases.length || 1)) * 100)}%</span>
                  <span className="text-[10px] text-slate-400 uppercase font-bold tracking-widest">Resolution</span>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-400">Closed / Won</span>
                  <span className="font-bold">{closedCases} Cases</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-400">Active Litigation</span>
                  <span className="font-bold">{openCases} Cases</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-elevated border-none">
            <CardContent className="p-5">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                <Clock size={14} className="text-accent" /> Average Resolution Time
              </h3>
              <div className="flex items-end gap-2">
                <span className="text-3xl font-black text-slate-800 tracking-tighter">4.2</span>
                <span className="text-sm font-bold text-slate-500 mb-1">Months</span>
              </div>
              <p className="text-[10px] text-success font-bold mt-2 flex items-center gap-1 uppercase tracking-widest">
                <TrendingUp size={10} /> 12% faster than last quarter
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

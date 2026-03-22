'use client';
import { useQuery } from '@apollo/client';
import { GET_DASHBOARD_STATS, GET_CASES } from '@/lib/graphql';
import { 
  Briefcase, 
  CheckSquare, 
  Calendar, 
  Users, 
  FileText, 
  TrendingUp, 
  BarChart3, 
  Clock, 
  FileDown, 
  AlertCircle,
  Gavel,
  CheckCircle2,
  UsersRound
} from 'lucide-react';
import { CasePipeline } from '@/components/dashboard/CasePipeline';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

export default function ReportsPage() {
  const { data: statsData, loading: statsLoading } = useQuery(GET_DASHBOARD_STATS);
  const { data: casesData } = useQuery(GET_CASES);
  
  const s = statsData?.dashboardStats;
  const cases = casesData?.cases ?? [];

  const closedCases = cases.filter((c: any) => c.status === 'CLOSED').length;
  const openCases = cases.filter((c: any) => c.status !== 'CLOSED').length;

  const metricCards = [
    { label: 'Active Litigation', value: s?.activeCases, icon: Gavel, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'Unresolved Tasks', value: s?.pendingTasks, icon: CheckSquare, color: 'text-amber-600', bg: 'bg-amber-50' },
    { label: 'Scheduled Hearings', value: s?.upcomingHearings, icon: Calendar, color: 'text-purple-600', bg: 'bg-purple-50' },
    { label: 'Corporate Clients', value: s?.totalClients, icon: UsersRound, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { label: 'Vault Documents', value: s?.documentsUploaded, icon: FileText, color: 'text-slate-600', bg: 'bg-slate-50' },
  ];

  return (
    <div className="space-y-8 animate-fade-in max-w-[1400px] mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-3">
            <BarChart3 size={24} className="text-accent" /> Firm Intelligence
          </h1>
          <p className="text-slate-500 text-sm mt-1 font-medium">Detailed firm-wide performance and litigation analytics.</p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm" className="gap-2 shadow-sm rounded-xl h-10 px-4">
            <Calendar size={14} /> Last 30 Days
          </Button>
          <Button className="gap-2 shadow-xl bg-slate-900 text-white hover:bg-slate-800 h-10 rounded-xl px-4">
            <FileDown size={16} className="text-accent" />
            <span className="text-[10px] uppercase tracking-widest font-black">Export Intelligence</span>
          </Button>
        </div>
      </div>

      {/* Top Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {statsLoading ? (
          Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-32 rounded-2xl bg-slate-100/50 animate-pulse border border-slate-100" />
          ))
        ) : (
          metricCards.map((m) => (
            <Card key={m.label} className="border-none shadow-premium group hover:shadow-xl transition-all duration-300 bg-white overflow-hidden">
              <CardContent className="p-5 relative">
                <div className="flex items-center justify-between relative z-10">
                  <div className={cn("p-2.5 rounded-xl transition-colors shadow-sm", m.bg)}>
                    <m.icon size={18} className={m.color} />
                  </div>
                  <Badge variant="success" className="text-[8px] px-1 py-0 shadow-none">+12%</Badge>
                </div>
                <div className="mt-4 relative z-10">
                  <p className="text-3xl font-black text-slate-900 leading-none tracking-tight">
                    {m.value ?? '0'}
                  </p>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-2">
                    {m.label}
                  </p>
                </div>
                {/* Subtle background icon */}
                <m.icon size={64} className={cn("absolute -bottom-4 -right-4 opacity-[0.03] transition-transform group-hover:scale-110", m.color)} />
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Detailed Analytics Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <CasePipeline statusBreakdown={s?.statusBreakdown} />
          
          <Card className="shadow-premium border-none bg-white rounded-3xl overflow-hidden">
            <CardHeader className="pb-8 bg-white border-b border-slate-50 px-8 pt-8">
              <div className="flex items-center justify-between">
                <CardTitle className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2">
                  <Activity size={14} className="text-accent" /> Litigation Intensity Trends
                </CardTitle>
                <Badge variant="outline" className="text-[9px] font-black uppercase border-slate-100">Weekly Forecast</Badge>
              </div>
            </CardHeader>
            <CardContent className="p-8 pb-4">
              <div className="h-64 flex items-end justify-between gap-4 px-2">
                {[40, 75, 55, 95, 60, 110, 85, 120, 90, 100, 130, 115].map((height, i) => (
                  <div key={i} className="flex-1 flex flex-col items-center gap-3 group relative">
                    <div className="absolute -top-8 bg-slate-900 text-white text-[9px] font-bold px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity z-10">
                      {height} units
                    </div>
                    <div 
                      className="w-full bg-slate-50 group-hover:bg-accent/5 rounded-t-xl transition-all relative overflow-hidden" 
                      style={{ height: `${height}px` }}
                    >
                      <div 
                        className="absolute bottom-0 w-full bg-accent/20 group-hover:bg-accent/40 transition-all duration-500 rounded-t-lg" 
                        style={{ height: `${height * 0.7}px` }} 
                      />
                    </div>
                    <span className="text-[9px] font-black text-slate-300 uppercase tracking-tighter">W{i + 1}</span>
                  </div>
                ))}
              </div>
              <div className="mt-8 grid grid-cols-2 gap-4 border-t border-slate-50 pt-6">
                <div className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-slate-50 border border-slate-100">
                  <TrendingUp className="text-emerald-500" size={18} />
                  <div>
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none">Peak Performance</p>
                    <p className="text-sm font-bold text-slate-700 mt-1">Week 11 (+24%)</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-slate-50 border border-slate-100">
                  <AlertCircle className="text-amber-500" size={18} />
                  <div>
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none">System Latency</p>
                    <p className="text-sm font-bold text-slate-700 mt-1">Negligible (0.02s)</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-8">
          <Card className="shadow-premium border-none bg-slate-900 text-white rounded-[2.5rem] overflow-hidden">
            <CardHeader className="pb-8 px-8 pt-8">
              <CardTitle className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2">
                <CheckCircle2 size={14} className="text-accent" /> Litigation Resolution
              </CardTitle>
            </CardHeader>
            <CardContent className="px-8 pb-8">
              <div className="flex items-center justify-center relative mb-8">
                <svg className="w-40 h-40 transform -rotate-90">
                  <circle cx="80" cy="80" r="74" stroke="currentColor" strokeWidth="12" fill="transparent" className="text-white/5" />
                  <circle 
                    cx="80" cy="80" r="74" stroke="currentColor" strokeWidth="12" fill="transparent" 
                    className="text-accent" 
                    strokeDasharray={`${2 * Math.PI * 74}`} 
                    strokeDashoffset={`${2 * Math.PI * 74 * (1 - (closedCases / (cases.length || 1)))}`} 
                    strokeLinecap="round"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-4xl font-black text-white">{Math.round((closedCases / (cases.length || 1)) * 100)}%</span>
                  <span className="text-[9px] text-slate-400 uppercase font-black tracking-[0.2em] mt-1">Resolution</span>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between bg-white/5 p-4 rounded-2xl border border-white/5">
                  <span className="text-xs font-bold text-slate-400">Total Matters Won</span>
                  <span className="text-sm font-black text-accent">{closedCases} Cases</span>
                </div>
                <div className="flex items-center justify-between bg-white/5 p-4 rounded-2xl border border-white/5">
                  <span className="text-xs font-bold text-slate-400">Active Pipeline</span>
                  <span className="text-sm font-black text-white">{openCases} Cases</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-premium border-none bg-white rounded-3xl overflow-hidden">
            <CardContent className="p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2.5 rounded-xl bg-amber-50 shadow-sm">
                  <Clock size={20} className="text-amber-600" />
                </div>
                <div>
                  <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">Cycle Time</h3>
                  <p className="text-xs font-bold text-slate-600 mt-1">Average Resolution</p>
                </div>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-5xl font-black text-slate-900 tracking-tighter">4.2</span>
                <span className="text-base font-black text-slate-400 uppercase">Months</span>
              </div>
              <div className="mt-6 p-4 rounded-2xl bg-emerald-50 border border-emerald-100 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <TrendingUp size={14} className="text-emerald-600" />
                  <span className="text-[10px] font-black text-emerald-700 uppercase tracking-widest">Growth</span>
                </div>
                <span className="text-[10px] font-black text-emerald-600">+12.4%</span>
              </div>
              <p className="text-[10px] text-slate-400 font-medium mt-4 leading-relaxed italic">
                Firm is currently performing 12% faster in case resolution than the previous fiscal quarter.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function Activity({ size, className }: { size?: number, className?: string }) {
  return (
    <svg 
      width={size} 
      height={size} 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="3" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      className={className}
    >
      <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
    </svg>
  );
}

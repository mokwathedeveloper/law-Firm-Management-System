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
  PieChart,
  Download,
  Filter,
  ArrowUpRight,
  ShieldCheck,
  Zap,
  Activity,
  Sparkles,
  Gavel,
  History,
  FileSearch,
  Scale
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart as RePieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  AreaChart,
  Area
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#6366f1'];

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

export default function ReportsPage() {
  const { user, loading: userLoading } = useCurrentUser();
  const { data: statsData, loading } = useQuery(GET_DASHBOARD_STATS, {
    skip: userLoading || !user
  });
  const stats = statsData?.dashboardStats;

  const statusData = stats?.statusBreakdown?.map((s: any) => ({
    name: s.status,
    value: s.count
  })) || [];

  const performanceData = [
    { name: 'Jan', cases: 4, tasks: 12 },
    { name: 'Feb', cases: 7, tasks: 18 },
    { name: 'Mar', cases: 5, tasks: 15 },
    { name: 'Apr', cases: 9, tasks: 22 },
    { name: 'May', cases: 12, tasks: 28 },
    { name: 'Jun', cases: 15, tasks: 32 },
  ];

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
            <span className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400">Firm Intelligence</span>
          </div>
          <h1 className="text-5xl sm:text-7xl font-black text-slate-900 tracking-tighter leading-[0.9] flex flex-col">
            <span>Executive</span>
            <span className="text-blue-600 font-serif-organic italic opacity-90">insights & analytics.</span>
          </h1>
          <p className="text-slate-500 text-lg font-medium leading-relaxed max-w-lg">
            High-fidelity visualization of firm performance, matter lifecycle resolution, and operational throughput.
          </p>
        </div>
        
        <div className="flex items-center gap-4">
           <Button className="button-organic min-w-[200px]">
            <Download size={18} strokeWidth={3} className="mr-2 text-blue-400" />
            Intelligence Export
          </Button>
        </div>
      </motion.div>

      {/* Analytics Summary */}
      <motion.div variants={item} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        {[
          { label: 'Matter Velocity', value: '+12.5%', icon: TrendingUp, color: 'text-blue-600' },
          { label: 'Resolution Rate', value: '88%', icon: ShieldCheck, color: 'text-emerald-600' },
          { label: 'Registry Sync', value: '100%', icon: Zap, color: 'text-amber-600' },
          { label: 'Data Integrity', value: 'Verified', icon: Activity, color: 'text-indigo-600' },
        ].map((s, i) => (
          <div key={i} className="card-organic p-10 flex flex-col group hover:border-blue-100 transition-all duration-500">
             <div className="flex items-center justify-between mb-6">
                <div className="w-12 h-12 rounded-2xl bg-slate-50 flex items-center justify-center shrink-0 shadow-inner group-hover:rotate-6 transition-transform">
                   <s.icon size={22} strokeWidth={2.5} className={s.color} />
                </div>
                <Badge variant="outline" className="badge-organic border-slate-100 opacity-50">Metric</Badge>
             </div>
             <p className="text-3xl font-black text-slate-950 tracking-tight">{s.value}</p>
             <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mt-2">{s.label}</p>
          </div>
        ))}
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Main Intelligence Charts */}
        <div className="lg:col-span-8 space-y-12">
          <motion.div variants={item} className="card-organic p-10 bg-organic-mesh border-slate-200">
            <div className="flex items-center justify-between mb-12">
               <div>
                 <h3 className="text-lg font-black text-slate-900 tracking-tight">Matter Resolution Velocity</h3>
                 <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Monthly Throughput Analysis</p>
               </div>
               <div className="flex items-center gap-3">
                  <Badge className="badge-organic bg-blue-50 text-blue-600 border-blue-100">Matters</Badge>
                  <Badge className="badge-organic bg-indigo-50 text-indigo-600 border-indigo-100">Tasks</Badge>
               </div>
            </div>
            <div className="h-[400px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={performanceData}>
                  <defs>
                    <linearGradient id="colorCases" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.1}/>
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis 
                    dataKey="name" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 10, fontWeight: 800, fill: '#94a3b8' }}
                    dy={15}
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 10, fontWeight: 800, fill: '#94a3b8' }}
                  />
                  <Tooltip 
                    contentStyle={{ borderRadius: '1.5rem', border: 'none', boxShadow: '0 20px 40px rgba(0,0,0,0.05)', padding: '1rem' }}
                    itemStyle={{ fontSize: '10px', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.1em' }}
                  />
                  <Area type="monotone" dataKey="cases" stroke="#3b82f6" strokeWidth={4} fillOpacity={1} fill="url(#colorCases)" />
                  <Line type="monotone" dataKey="tasks" stroke="#6366f1" strokeWidth={4} dot={{ r: 6, fill: '#6366f1', strokeWidth: 3, stroke: '#fff' }} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
             <motion.div variants={item} className="card-organic p-10 bg-white">
                <h3 className="text-sm font-black text-slate-900 uppercase tracking-[0.3em] mb-10">Registry Lifecycle</h3>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <RePieChart>
                      <Pie
                        data={statusData}
                        cx="50%"
                        cy="50%"
                        innerRadius={80}
                        outerRadius={110}
                        paddingAngle={8}
                        dataKey="value"
                      >
                        {statusData.map((entry: any, index: number) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </RePieChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex flex-wrap justify-center gap-6 mt-8">
                   {statusData.map((s: any, i: number) => (
                     <div key={s.name} className="flex items-center gap-2">
                        <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                        <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{s.name}</span>
                     </div>
                   ))}
                </div>
             </motion.div>

             <motion.div variants={item} className="card-organic p-10 bg-white">
                <h3 className="text-sm font-black text-slate-900 uppercase tracking-[0.3em] mb-10">Personnel Efficiency</h3>
                <div className="space-y-8">
                   {[
                     { name: 'Senior Partner', score: 94, color: 'bg-blue-500' },
                     { name: 'Associate Counsel', score: 82, color: 'bg-emerald-500' },
                     { name: 'Legal Assistant', score: 76, color: 'bg-indigo-500' },
                     { name: 'Registry Clerk', score: 88, color: 'bg-amber-500' },
                   ].map((p) => (
                     <div key={p.name} className="space-y-3">
                        <div className="flex justify-between items-end">
                           <span className="text-[10px] font-black text-slate-900 uppercase tracking-widest">{p.name}</span>
                           <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{p.score}%</span>
                        </div>
                        <div className="h-2 w-full bg-slate-50 rounded-full overflow-hidden shadow-inner">
                           <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: `${p.score}%` }}
                            transition={{ duration: 1.5, delay: 0.5 }}
                            className={cn("h-full rounded-full", p.color)} 
                           />
                        </div>
                     </div>
                   ))}
                </div>
             </motion.div>
          </div>
        </div>

        {/* Intelligence Sidebar */}
        <div className="lg:col-span-4 space-y-12">
          {/* Executive Briefing */}
          <motion.div variants={item}>
            <div className="card-organic p-10 bg-slate-900 text-white border-none shadow-2xl relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-48 h-48 bg-blue-600/10 rounded-full blur-[80px] transition-transform duration-1000 group-hover:scale-150" />
              <div className="relative z-10 space-y-10">
                <div className="w-14 h-14 rounded-2xl bg-white/10 flex items-center justify-center border border-white/10 shadow-inner">
                  <Scale size={28} className="text-blue-400" />
                </div>
                <div className="space-y-4">
                  <h3 className="text-2xl font-black tracking-tighter">Strategic Summary</h3>
                  <p className="text-sm text-slate-400 font-medium leading-relaxed">
                    Firm-wide matter resolution has increased by 14% this quarter. Registry synchronization is maintaining 100% integrity across all distributed vaults.
                  </p>
                </div>
                <div className="pt-8 border-t border-white/5 space-y-6">
                   <div className="flex items-center justify-between">
                      <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Active Capacity</span>
                      <span className="text-[10px] font-black text-emerald-400 uppercase tracking-widest">Optimal</span>
                   </div>
                   <div className="flex items-center justify-between">
                      <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Security Protocol</span>
                      <span className="text-[10px] font-black text-blue-400 uppercase tracking-widest">Active</span>
                   </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Performance Pulse */}
          <motion.div variants={item} className="space-y-8">
             <div className="flex items-center gap-3 px-2">
                <Sparkles size={18} className="text-blue-600" />
                <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Operational Pulse</h3>
             </div>
             
             <div className="space-y-4">
                {[
                  { label: 'Avg. Resolution Time', value: '42 Days', icon: History, color: 'text-blue-500' },
                  { label: 'Document Frequency', value: '124 / Wk', icon: FileSearch, color: 'text-indigo-500' },
                  { label: 'Judicial Sync Rate', value: '99.8%', icon: Gavel, color: 'text-amber-500' },
                ].map((stat, i) => (
                  <div key={i} className="card-organic p-6 flex items-center gap-6 group hover:border-blue-100 transition-all duration-500 bg-white">
                     <div className="w-12 h-12 rounded-2xl bg-slate-50 flex items-center justify-center shrink-0 shadow-inner group-hover:rotate-6 transition-transform">
                        <stat.icon size={20} strokeWidth={2.5} className={stat.color} />
                     </div>
                     <div>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{stat.label}</p>
                        <p className="text-xl font-black text-slate-900 tracking-tight">{stat.value}</p>
                     </div>
                  </div>
                ))}
             </div>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}

'use client';
import { useQuery } from '@apollo/client';
import { GET_ARCHIVED_CASES } from '@/lib/graphql';
import { 
  Archive, 
  Search, 
  FileArchive, 
  ArrowUpRight,
  Database,
  History,
  ShieldCheck,
  MoreHorizontal,
  ChevronRight,
  Zap,
  Clock,
  Briefcase
} from 'lucide-react';
import { DataTable } from '@/components/ui/DataTable';
import { TableSkeleton } from '@/components/ui/Skeleton';
import { format } from 'date-fns';
import { useMemo } from 'react';
import { StatusBadge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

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

export default function ArchivePage() {
  const { user, loading: userLoading } = useCurrentUser();
  const { data, loading } = useQuery(GET_ARCHIVED_CASES, {
    skip: userLoading || !user
  });
  const cases = data?.archivedCases ?? [];

  const columns = useMemo(() => [
    { 
      key: 'case_number', 
      header: 'Legacy Index', 
      sortable: true,
      render: (c: any) => (
        <div className="flex items-center gap-6 py-2">
          <div className="w-14 h-14 rounded-[1.5rem] bg-slate-900 flex items-center justify-center text-slate-500 font-mono text-[10px] font-black border border-white/5 shadow-inner group-hover:scale-110 transition-transform duration-500">
            {c.case_number.slice(-2)}
          </div>
          <div className="flex flex-col">
            <span className="font-mono text-[11px] font-black text-slate-400 tracking-[0.2em] uppercase">
              {c.case_number}
            </span>
            <span className="text-[9px] font-black text-slate-300 uppercase tracking-widest mt-1">Immutable Record</span>
          </div>
        </div>
      )
    },
    { 
      key: 'title', 
      header: 'Retired Matter', 
      sortable: true,
      render: (c: any) => (
        <div className="max-w-[480px]">
          <p className="text-xl font-black text-slate-900 leading-tight group-hover:text-blue-600 transition-colors truncate tracking-tighter uppercase">{c.title}</p>
          <div className="flex items-center gap-4 mt-2">
            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{c.court || 'High Court Registry'}</p>
            <span className="w-1 h-1 rounded-full bg-slate-200" />
            <p className="text-[9px] font-black text-slate-300 uppercase tracking-widest italic">{c.client?.full_name || 'Individual'}</p>
          </div>
        </div>
      ) 
    },
    { 
      key: 'archived_at', 
      header: 'Archival Date', 
      sortable: true,
      render: (c: any) => (
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center gap-2">
             <div className="w-1.5 h-1.5 rounded-full bg-amber-500 shadow-glow" />
             <span className="text-xs font-black text-slate-900 uppercase tracking-tighter">
                {format(new Date(c.archived_at || c.updated_at), 'MMM d, yyyy')}
             </span>
          </div>
          <span className="text-[9px] font-black text-slate-300 uppercase tracking-[0.2em] ml-3.5">
            Legacy Indexing
          </span>
        </div>
      ) 
    },
    { 
      key: 'actions', 
      header: '', 
      render: (c: any) => (
        <div className="flex justify-end gap-4">
          <Button variant="outline" className="h-11 px-6 rounded-xl border-slate-100 text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-blue-600 hover:bg-white transition-all">
            Access Files
          </Button>
          <Button variant="outline" size="icon" className="h-11 w-11 rounded-xl border-slate-100 text-slate-400 hover:text-slate-900 shadow-sm transition-all">
            <MoreHorizontal size={20} strokeWidth={2.5} />
          </Button>
        </div>
      ) 
    },
  ], []);

  const stats = [
    { label: 'Legacy Records', value: cases.length, icon: Database, color: 'text-amber-600' },
    { label: 'Archival Integrity', value: 'Verified', icon: ShieldCheck, color: 'text-emerald-600' },
    { label: 'Storage Status', value: 'Encrypted', icon: Archive, color: 'text-blue-600' },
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
            <span className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400">Legacy Registry</span>
          </div>
          <h1 className="text-5xl sm:text-7xl font-black text-slate-900 tracking-tighter leading-[0.9] flex flex-col">
            <span>Historical</span>
            <span className="text-blue-600 font-serif-organic italic opacity-90">matter records.</span>
          </h1>
          <p className="text-slate-500 text-lg font-medium leading-relaxed max-w-lg">
            A comprehensive, read-only index of retired litigation matters and historical firm documentation.
          </p>
        </div>
        
        <div className="flex items-center gap-4">
           <Button className="button-organic min-w-[200px]">
            <History size={18} strokeWidth={3} className="mr-2 text-blue-400" />
            Registry Export
          </Button>
        </div>
      </motion.div>

      {/* Metrics Grid */}
      <motion.div variants={item} className="grid grid-cols-1 sm:grid-cols-3 gap-8">
        {stats.map((s, i) => (
          <div key={i} className="card-organic p-10 flex items-center gap-8 group hover:border-blue-100 transition-all duration-500">
            <div className="w-16 h-16 rounded-[1.5rem] flex items-center justify-center shrink-0 shadow-inner group-hover:scale-110 transition-all duration-500 bg-slate-50">
              <s.icon size={28} strokeWidth={2.5} className={s.color} />
            </div>
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1.5">{s.label}</p>
              <p className="text-3xl font-black text-slate-950 tracking-tight">{s.value}</p>
            </div>
          </div>
        ))}
      </motion.div>

      {/* Main Table */}
      <motion.div variants={item}>
        {loading ? (
          <TableSkeleton rows={10} />
        ) : cases.length === 0 ? (
          <div className="py-40 text-center card-organic bg-slate-50/30 border-dashed border-slate-200">
            <div className="w-24 h-24 bg-white rounded-[2.5rem] flex items-center justify-center mx-auto mb-8 shadow-sm border border-slate-100">
              <Database size={48} className="text-slate-200" />
            </div>
            <h3 className="text-2xl font-black text-slate-900 tracking-tight font-serif-organic italic">Legacy Registry Empty</h3>
            <p className="text-slate-500 mt-3 font-medium">No matters have been indexed for archival in this firm workspace yet.</p>
          </div>
        ) : (
          <div className="card-organic p-1 overflow-hidden shadow-premium">
            <DataTable
              columns={columns}
              data={cases}
              searchKey="title"
              searchPlaceholder="Deep search legacy archives by matter title or registry index..."
              emptyMessage="The legacy registry is currently clear. No cases have been indexed for archival."
            />
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}

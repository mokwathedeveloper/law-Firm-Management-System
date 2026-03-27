'use client';
import { useQuery } from '@apollo/client';
import { useRouter } from 'next/navigation';
import { useState, useMemo } from 'react';
import { Sparkles, MapPin, Activity, Briefcase } from 'lucide-react';
import { GET_CASES } from '@/lib/graphql';
import { Case } from '@/types';
import { DataTable } from '@/components/ui/DataTable';
import { TableSkeleton } from '@/components/ui/Skeleton';
import { StatusBadge, PriorityBadge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { Modal } from '@/components/ui/Modal';
import { CaseForm } from '@/components/forms/CaseForm';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';
import { useCurrentUser } from '@/hooks/useCurrentUser';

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

export default function CasesPage() {
  const { user, loading: userLoading } = useCurrentUser();
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const { data, loading } = useQuery(GET_CASES, {
    skip: userLoading || !user,
    variables: {
      limit: pageSize,
      offset: (page - 1) * pageSize,
    }
  });

  const [isModalOpen, setIsModalOpen] = useState(false);
  const router = useRouter();
  
  const cases: Case[] = data?.cases?.items ?? [];
  const totalCount = data?.cases?.totalCount ?? 0;

  // Check for 'new' query parameter
  useMemo(() => {
    if (typeof window !== 'undefined') {
      const urlParams = new URLSearchParams(window.location.search);
      if (urlParams.get('new') === 'true') {
        setIsModalOpen(true);
        window.history.replaceState({}, '', window.location.pathname);
      }
    }
  }, []);

  const columns = useMemo(() => [
    { 
      key: 'case_number', 
      header: 'Registry Index', 
      sortable: true,
      className: 'w-64',
      render: (c: any) => (
        <div className="flex items-center gap-5">
          <div className="w-12 h-12 rounded-2xl bg-slate-900 flex items-center justify-center text-blue-500 font-mono text-[10px] font-black border border-white/50 shadow-inner group-hover:scale-110 transition-transform duration-500">
            {c.case_number.slice(-2)}
          </div>
          <div className="flex flex-col">
            <span className="font-mono text-[11px] font-black text-slate-400 tracking-[0.2em] uppercase">
              {c.case_number}
            </span>
            <span className="text-[9px] font-black text-slate-300 uppercase tracking-widest mt-1">Confirmed Filing</span>
          </div>
        </div>
      )
    },
    { 
      key: 'title', 
      header: 'Legal Matter', 
      sortable: true,
      render: (c: any) => (
        <div className="max-w-[480px] py-2">
          <p className="font-black text-slate-950 leading-tight group-hover:text-blue-600 transition-colors truncate tracking-tighter text-xl">
            {c.title}
          </p>
          <div className="flex items-center gap-4 mt-2">
            <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-lg bg-slate-50 border border-slate-100">
                <MapPin size={10} className="text-slate-400" />
                <span className="text-[9px] text-slate-500 font-black uppercase tracking-widest">{c.court || 'Jurisdiction Pending'}</span>
            </div>
            <span className="text-[9px] text-slate-300 font-black uppercase tracking-widest italic">{c.client?.full_name || 'Private Client'}</span>
          </div>
        </div>
      ) 
    },
    { 
      key: 'status', 
      header: 'Workflow Phase', 
      sortable: true, 
      className: 'w-48',
      render: (c: any) => <StatusBadge status={c.status} className="badge-organic py-1.5 px-4" /> 
    },
    { 
      key: 'priority', 
      header: 'Urgency', 
      sortable: true, 
      className: 'w-40',
      render: (c: any) => <PriorityBadge priority={c.priority} className="text-[9px] font-black uppercase tracking-widest" /> 
    },
    { 
      key: 'opened_at', 
      header: 'Registry Entry', 
      sortable: true, 
      className: 'w-56',
      render: (c: any) => (
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center gap-2">
             <div className="w-1.5 h-1.5 rounded-full bg-blue-500 shadow-glow" />
             <span className="text-xs font-black text-slate-900 uppercase tracking-tighter">
                {format(new Date(c.opened_at), 'MMMM d, yyyy')}
             </span>
          </div>
          <span className="text-[9px] font-black text-slate-300 uppercase tracking-[0.2em] ml-3.5">
            Initial Filing
          </span>
        </div>
      ) 
    },
  ], []);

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
            <span className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400">Matter Directory</span>
          </div>
          <h1 className="text-5xl sm:text-7xl font-black text-slate-900 tracking-tighter leading-[0.9] flex flex-col">
            <span>Case Matter</span>
            <span className="text-blue-600 font-serif-organic italic opacity-90">registry index.</span>
          </h1>
          <p className="text-slate-500 text-lg font-medium leading-relaxed max-w-lg">
            A comprehensive index of all active litigation, arbitration, and advisory mandates within the firm.
          </p>
        </div>
        
        <div className="flex items-center gap-4">
           <Button 
            onClick={() => setIsModalOpen(true)}
            className="button-organic min-w-[220px]"
          >
            <Sparkles size={18} strokeWidth={3} className="mr-2 text-blue-400" />
            Initialize Matter
          </Button>
        </div>
      </motion.div>


      {loading && cases.length === 0 ? (
        <motion.div variants={item} className="space-y-12">
          <div className="h-14 w-full max-w-xl bg-slate-100/50 animate-pulse rounded-2xl shadow-inner" />
          <TableSkeleton rows={10} />
        </motion.div>
      ) : (
        <motion.div variants={item} className="space-y-8">
          <div className="card-organic p-1">
             <DataTable
                columns={columns}
                data={cases}
                searchKey="title"
                searchPlaceholder="Deep search registry by matter title or identifier..."
                onRowClick={c => router.push(`/cases/${c.id}`)}
                emptyMessage="The matter registry is currently silent."
                serverSide={true}
                totalCount={totalCount}
                page={page}
                pageSize={pageSize}
                onPageChange={setPage}
                loading={loading}
              />
          </div>
        </motion.div>
      )}

      {/* Registry Summary Cards */}
      <motion.div variants={item} className="grid grid-cols-1 sm:grid-cols-3 gap-8 pt-8">
        {[
          { label: 'Total Matters', value: totalCount, icon: Briefcase, color: 'text-indigo-600' },
          { label: 'Security Status', value: 'AES-256', icon: Sparkles, color: 'text-emerald-600' },
          { label: 'System Health', value: 'OPTIMIZED', icon: Activity, color: 'text-blue-600' },
        ].map((stat, i) => (
          <div key={i} className="card-organic p-8 flex items-center gap-6 group hover:border-blue-100 transition-all duration-500">
            <div className="w-14 h-14 rounded-2xl bg-slate-50 flex items-center justify-center shrink-0 shadow-inner group-hover:rotate-6 transition-transform">
               <stat.icon size={22} strokeWidth={2.5} className={stat.color} />
            </div>
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{stat.label}</p>
              <p className="text-2xl font-black text-slate-900 tracking-tight">{stat.value}</p>
            </div>
          </div>
        ))}
      </motion.div>

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title="Matter Registry Entry"
        description="Initialize a new legal matter profile in the central firm directory with high-integrity indexing."
        size="lg"
      >
        <CaseForm onSuccess={() => setIsModalOpen(false)} onCancel={() => setIsModalOpen(false)} />
      </Modal>
    </motion.div>
  );
}

'use client';
import { useQuery } from '@apollo/client';
import { useRouter } from 'next/navigation';
import { useState, useMemo } from 'react';
import { Plus, Filter, Briefcase, Search, LayoutGrid, List, Sparkles, MapPin } from 'lucide-react';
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
import { PageHeader } from '@/components/shared/PageHeader';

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

export default function CasesPage() {
  const { data, loading } = useQuery(GET_CASES);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const router = useRouter();
  const cases: Case[] = data?.cases ?? [];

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
      header: 'Registry #', 
      sortable: true,
      className: 'w-56',
      render: (c: Case) => (
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-500 font-mono text-[10px] font-black border border-slate-200 shadow-inner group-hover:scale-110 transition-transform">
            {c.case_number.slice(-2)}
          </div>
          <span className="font-mono text-[11px] font-black text-slate-400 tracking-[0.2em] uppercase">
            {c.case_number}
          </span>
        </div>
      )
    },
    { 
      key: 'title', 
      header: 'Matter Title', 
      sortable: true,
      render: (c: Case) => (
        <div className="max-w-[440px] py-1.5">
          <p className="font-black text-slate-900 leading-tight group-hover:text-blue-600 transition-colors truncate tracking-tighter text-lg">
            {c.title}
          </p>
          <div className="flex items-center gap-3 mt-2">
            <span className="text-[10px] text-slate-400 font-black uppercase tracking-[0.15em] flex items-center gap-2">
              <MapPin size={10} strokeWidth={3} className="text-slate-300" />
              {c.court || 'Jurisdiction Pending'}
            </span>
          </div>
        </div>
      ) 
    },
    { 
      key: 'status', 
      header: 'Workflow Phase', 
      sortable: true,
      className: 'w-48',
      render: (c: Case) => <StatusBadge status={c.status} /> 
    },
    { 
      key: 'priority', 
      header: 'Priority', 
      sortable: true,
      className: 'w-40',
      render: (c: Case) => <PriorityBadge priority={c.priority} /> 
    },
    { 
      key: 'opened_at', 
      header: 'Filing Timeline', 
      sortable: true,
      className: 'w-56',
      render: (c: Case) => (
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center gap-2">
             <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-glow" />
             <span className="text-xs font-black text-slate-900 uppercase tracking-tighter">
                {format(new Date(c.opened_at), 'MMM d, yyyy')}
             </span>
          </div>
          <span className="text-[9px] font-black text-slate-300 uppercase tracking-[0.2em] ml-3.5">
            Initial Registration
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
      className="space-y-16 max-w-[1600px] mx-auto pb-24 px-6 sm:px-10 lg:px-12"
    >
      <PageHeader 
        title="Matter Registry"
        subtitle="Matter Management"
        description="Centralized intelligence & lifecycle tracking for active litigation, arbitration, and advisory mandates."
        icon={Briefcase}
        actions={
          <>
            <div className="flex items-center bg-slate-100/50 p-1.5 rounded-[1.5rem] border border-slate-200/50 backdrop-blur-sm mr-2 shadow-inner">
              <button className="p-3 rounded-[1rem] bg-white shadow-premium text-slate-950 transition-all">
                <List size={20} strokeWidth={3} />
              </button>
              <button className="p-3 rounded-[1rem] text-slate-300 hover:text-slate-950 transition-all hover:bg-white/50">
                <LayoutGrid size={20} strokeWidth={2.5} />
              </button>
            </div>
            <Button 
              onClick={() => setIsModalOpen(true)} 
              className="rounded-[1.5rem] bg-slate-950 h-14 px-8 shadow-2xl shadow-slate-200 hover:shadow-premium-hover hover:-translate-y-1 active:translate-y-0 transition-all font-black uppercase tracking-widest text-[10px] gap-3"
            >
              <Sparkles size={18} className="text-blue-400 group-hover:rotate-12 transition-transform" />
              Register Matter
            </Button>
          </>
        }
      />


      {loading ? (
        <motion.div variants={item} className="space-y-8">
          <div className="h-14 w-full max-w-xl bg-slate-100 animate-pulse rounded-2xl shadow-soft" />
          <TableSkeleton rows={10} />
        </motion.div>
      ) : (
        <motion.div variants={item} className="space-y-8">
          <DataTable
            columns={columns}
            data={cases}
            searchKey="title"
            searchPlaceholder="Filter registry by matter title or registry number..."
            onRowClick={c => router.push(`/cases/${c.id}`)}
            emptyMessage="The matter registry is currently silent."
          />
        </motion.div>
      )}

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title="Registry Entry"
        description="Initialize a new legal matter profile in the central firm directory."
        size="lg"
      >
        <CaseForm onSuccess={() => setIsModalOpen(false)} onCancel={() => setIsModalOpen(false)} />
      </Modal>
    </motion.div>
  );
}

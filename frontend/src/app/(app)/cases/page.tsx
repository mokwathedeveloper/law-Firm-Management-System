'use client';
import { useQuery } from '@apollo/client';
import { useRouter } from 'next/navigation';
import { useState, useMemo } from 'react';
import { Plus, Filter, Briefcase } from 'lucide-react';
import { GET_CASES } from '@/lib/graphql';
import { Case } from '@/types';
import { DataTable } from '@/components/ui/DataTable';
import { TableSkeleton } from '@/components/ui/Skeleton';
import { StatusBadge, PriorityBadge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { Modal } from '@/components/ui/Modal';
import { CaseForm } from '@/components/forms/CaseForm';
import { Button } from '@/components/ui/button';

export default function CasesPage() {
  const { data, loading } = useQuery(GET_CASES);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const router = useRouter();
  const cases: Case[] = data?.cases ?? [];

  const columns = useMemo(() => [
    { 
      key: 'case_number', 
      header: 'Registry #', 
      sortable: true,
      className: 'font-mono text-[11px] font-bold text-slate-400 w-32' 
    },
    { 
      key: 'title', 
      header: 'Matter Title', 
      sortable: true,
      render: (c: Case) => (
        <div className="max-w-[300px]">
          <p className="font-bold text-slate-900 leading-tight group-hover:text-accent transition-colors truncate">{c.title}</p>
          <p className="text-[10px] text-slate-400 font-medium mt-0.5 truncate">{c.court || 'Jurisdiction not specified'}</p>
        </div>
      ) 
    },
    { 
      key: 'status', 
      header: 'Workflow Stage', 
      sortable: true,
      render: (c: Case) => <StatusBadge status={c.status} /> 
    },
    { 
      key: 'priority', 
      header: 'Priority', 
      sortable: true,
      render: (c: Case) => <PriorityBadge priority={c.priority} /> 
    },
    { 
      key: 'opened_at', 
      header: 'Filing Date', 
      sortable: true,
      render: (c: Case) => (
        <div className="flex flex-col">
          <span className="text-xs font-bold text-slate-700">{format(new Date(c.opened_at), 'MMM d, yyyy')}</span>
          <span className="text-[10px] text-slate-400 font-medium uppercase tracking-tighter">Opened</span>
        </div>
      ) 
    },
  ], []);

  return (
    <div className="space-y-8 animate-fade-in max-w-[1400px] mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Briefcase size={24} className="text-accent" /> Case Management
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Tracking {cases.length} active litigation matters across the firm.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="gap-2 shadow-sm">
            <Filter size={14} /> Filter
          </Button>
          <Button onClick={() => setIsModalOpen(true)} className="gap-2 shadow-md">
            <Plus size={16} /> New Case
          </Button>
        </div>
      </div>

      {loading ? (
        <TableSkeleton rows={10} />
      ) : (
        <div className="animate-fade-in">
          <DataTable
            columns={columns}
            data={cases}
            searchKey="title"
            searchPlaceholder="Search litigation title..."
            onRowClick={c => router.push(`/cases/${c.id}`)}
            emptyMessage="No cases found in the firm registry."
          />
        </div>
      )}

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title="Register New Case"
        description="Fill in the details to initiate a new case in the system."
      >
        <CaseForm onSuccess={() => setIsModalOpen(false)} onCancel={() => setIsModalOpen(false)} />
      </Modal>
    </div>
  );
}

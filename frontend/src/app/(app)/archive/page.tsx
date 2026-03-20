'use client';
import { useQuery } from '@apollo/client';
import { GET_ARCHIVED_CASES } from '@/lib/graphql';
import { Archive, Search, FileArchive, ArrowUpRight } from 'lucide-react';
import { DataTable } from '@/components/ui/DataTable';
import { TableSkeleton } from '@/components/ui/Skeleton';
import { format } from 'date-fns';
import Link from 'next/link';

export default function ArchivePage() {
  const { data, loading } = useQuery(GET_ARCHIVED_CASES);
  const archived = data?.archivedCases ?? [];

  const columns = [
    { 
      key: 'case', 
      header: 'Case Information', 
      render: (a: any) => (
        <div className="space-y-0.5">
          <p className="text-sm font-bold text-slate-800 tracking-tight">{a.case?.title}</p>
          <p className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">{a.case?.case_number}</p>
        </div>
      ) 
    },
    { 
      key: 'reason', 
      header: 'Reason for Archiving', 
      render: (a: any) => <span className="text-xs text-slate-600 font-medium italic">"{a.reason || 'No reason provided'}"</span> 
    },
    { 
      key: 'archived_at', 
      header: 'Date Archived', 
      render: (a: any) => (
        <div className="flex flex-col">
          <span className="text-xs text-slate-700 font-bold">{format(new Date(a.archived_at), 'MMM d, yyyy')}</span>
          <span className="text-[10px] text-slate-400 font-medium uppercase tracking-tight">{format(new Date(a.archived_at), 'HH:mm')}</span>
        </div>
      ) 
    },
    { 
      key: 'actions', 
      header: '', 
      render: (a: any) => (
        <Link href={`/cases/${a.case_id}`} className="p-2 hover:bg-slate-100 rounded-md transition-colors block w-fit ml-auto">
          <ArrowUpRight size={16} className="text-slate-400 group-hover:text-accent" />
        </Link>
      ) 
    },
  ];

  return (
    <div className="space-y-6 max-w-[1200px] animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-primary tracking-tight flex items-center gap-2">
            <Archive size={24} className="text-slate-400" /> Case Archive
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">Historical records of closed and archived litigation matters.</p>
        </div>
        <div className="relative group">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-accent transition-colors" />
          <input 
            placeholder="Search archive..." 
            className="input pl-9 w-64 bg-slate-50 border-transparent focus:bg-white focus:border-surface-border transition-all shadow-sm"
          />
        </div>
      </div>

      {loading ? (
        <TableSkeleton rows={8} />
      ) : (
        <div className="card p-0 overflow-hidden border-none shadow-elevated bg-white">
          <div className="p-4 bg-slate-50/50 border-b flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Archive Directory</span>
            <span className="px-2 py-0.5 rounded-full bg-slate-100 text-[10px] font-bold text-slate-600">{archived.length} RECORDS</span>
          </div>
          <DataTable
            columns={columns}
            data={archived}
            emptyMessage="The archive is currently empty. No cases have been retired yet."
          />
        </div>
      )}

      {archived.length > 0 && (
        <div className="flex items-center gap-2 p-4 bg-amber-50 border border-amber-100 rounded-lg">
          <FileArchive size={18} className="text-amber-600 shrink-0" />
          <p className="text-xs text-amber-800 font-medium">
            Archived cases are kept for compliance and reference purposes. Some actions may be restricted on archived records.
          </p>
        </div>
      )}
    </div>
  );
}

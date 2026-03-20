'use client';
import { useQuery } from '@apollo/client';
import { GET_TENANT_DOCUMENTS } from '@/lib/graphql';
import { FileText, Search, Filter, Download, ExternalLink } from 'lucide-react';
import { DataTable } from '@/components/ui/DataTable';
import { TableSkeleton } from '@/components/ui/Skeleton';
import { format } from 'date-fns';
import Link from 'next/link';

export default function DocumentsPage() {
  const { data, loading } = useQuery(GET_TENANT_DOCUMENTS);
  const docs = data?.tenantDocuments ?? [];

  const columns = [
    { 
      key: 'name', 
      header: 'File Name', 
      render: (d: any) => (
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded bg-slate-100 flex items-center justify-center text-slate-400">
            <FileText size={16} />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold text-slate-800 truncate tracking-tight">{d.name}</p>
            <p className="text-[10px] text-slate-400 uppercase font-medium">{d.type?.split('/')[1] || 'FILE'}</p>
          </div>
        </div>
      ) 
    },
    { 
      key: 'case', 
      header: 'Related Case', 
      render: (d: any) => (
        d.case ? (
          <Link href={`/cases/${d.case_id}`} className="group space-y-0.5 block">
            <p className="text-[11px] font-bold text-slate-700 group-hover:text-accent transition-colors truncate">{d.case.title}</p>
            <p className="text-[9px] font-mono text-slate-400 uppercase tracking-widest">{d.case.case_number}</p>
          </Link>
        ) : <span className="text-slate-300 text-xs">—</span>
      ) 
    },
    { 
      key: 'size_bytes', 
      header: 'Size', 
      render: (d: any) => <span className="text-xs text-slate-500">{d.size_bytes ? `${(d.size_bytes / 1024 / 1024).toFixed(2)} MB` : '—'}</span> 
    },
    { 
      key: 'created_at', 
      header: 'Uploaded', 
      render: (d: any) => (
        <div className="flex flex-col">
          <span className="text-xs text-slate-700 font-medium">{format(new Date(d.created_at), 'MMM d, yyyy')}</span>
        </div>
      ) 
    },
    { 
      key: 'actions', 
      header: '', 
      render: (d: any) => (
        <div className="flex items-center gap-1 justify-end">
          <button title="Download" className="p-2 hover:bg-slate-100 rounded-md text-slate-400 hover:text-primary transition-all">
            <Download size={14} />
          </button>
          <button title="View Details" className="p-2 hover:bg-slate-100 rounded-md text-slate-400 hover:text-accent transition-all">
            <ExternalLink size={14} />
          </button>
        </div>
      ) 
    },
  ];

  return (
    <div className="space-y-6 max-w-[1200px] animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-primary tracking-tight flex items-center gap-2">
            <FileText size={24} className="text-accent" /> Document Library
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">Central repository for all litigation and firm files.</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative group flex-1 md:flex-initial">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-accent transition-colors" />
            <input 
              placeholder="Search documents..." 
              className="input pl-9 md:w-64 bg-slate-50 border-transparent focus:bg-white focus:border-surface-border transition-all shadow-sm"
            />
          </div>
          <button className="btn-ghost flex items-center gap-1.5 border border-surface-border shadow-sm">
            <Filter size={14} /> Filter
          </button>
        </div>
      </div>

      {loading ? (
        <TableSkeleton rows={10} />
      ) : (
        <div className="card p-0 overflow-hidden border-none shadow-elevated bg-white">
          <div className="p-4 bg-slate-50/50 border-b flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Storage Registry</span>
            <span className="px-2 py-0.5 rounded-full bg-slate-100 text-[10px] font-bold text-slate-600">{docs.length} FILES</span>
          </div>
          <DataTable
            columns={columns}
            data={docs}
            emptyMessage="No documents found in the firm directory. Open a case to start uploading files."
          />
        </div>
      )}
    </div>
  );
}

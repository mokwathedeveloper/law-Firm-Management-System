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
  ExternalLink,
  Ban
} from 'lucide-react';
import { DataTable } from '@/components/ui/DataTable';
import { TableSkeleton } from '@/components/ui/Skeleton';
import { format } from 'date-fns';
import Link from 'next/link';
import { useMemo } from 'react';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

import { PageHeader } from '@/components/shared/PageHeader';

export default function ArchivePage() {
  const { data, loading } = useQuery(GET_ARCHIVED_CASES);
  const archived = data?.archivedCases ?? [];

  const columns = useMemo(() => [
    { 
      key: 'case', 
      header: 'Historical Record', 
      sortable: true,
      render: (a: any) => (
        <div className="flex items-center gap-5 py-2">
          <div className="w-12 h-12 rounded-[1.25rem] bg-slate-50 flex items-center justify-center text-slate-300 border border-slate-100 shrink-0 group-hover:text-blue-600 group-hover:border-blue-100 transition-colors shadow-sm">
            <Database size={20} strokeWidth={2.5} />
          </div>
          <div className="min-w-0">
            <p className="text-[15px] font-black text-slate-900 truncate tracking-tighter uppercase">{a.case?.title}</p>
            <p className="text-[10px] font-mono text-slate-400 font-bold uppercase tracking-[0.2em] mt-1.5">{a.case?.case_number}</p>
          </div>
        </div>
      ) 
    },
    { 
      key: 'reason', 
      header: 'Archival Rationale', 
      render: (a: any) => (
        <div className="max-w-[340px]">
          <span className="text-[11px] text-slate-500 font-bold leading-relaxed italic line-clamp-2">
            "{a.reason || 'Standard system archival procedure.'}"
          </span>
        </div>
      ) 
    },
    { 
      key: 'archived_at', 
      header: 'Registration Date', 
      sortable: true,
      render: (a: any) => (
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center gap-2">
             <div className="w-1.5 h-1.5 rounded-full bg-slate-300" />
             <span className="text-xs font-black text-slate-900 uppercase tracking-tighter">
                {format(new Date(a.archived_at), 'MMM d, yyyy')}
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
      render: (a: any) => (
        <div className="flex justify-end gap-3">
          <Button asChild variant="outline" size="icon" className="h-11 w-11 rounded-2xl border-slate-100 hover:text-blue-600 shadow-sm transition-all">
            <Link href={`/cases/${a.case_id}`}>
              <ArrowUpRight size={18} strokeWidth={2.5} />
            </Link>
          </Button>
          <Button variant="outline" size="icon" className="h-11 w-11 rounded-2xl border-slate-100 shadow-sm transition-all">
            <MoreHorizontal size={18} strokeWidth={2.5} />
          </Button>
        </div>
      ) 
    },
  ], []);

  return (
    <div className="space-y-16 animate-fade-in max-w-[1600px] mx-auto pb-24 px-6 sm:px-10 lg:px-12">
      <PageHeader 
        title="Matter Archives"
        subtitle="Legacy Registry"
        description="Secure historical records of closed litigation, retired advisory mandates, and finalized arbitration matters."
        icon={Archive}
        actions={
          <>
            <div className="relative group hidden sm:block">
              <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-blue-600 transition-colors" />
              <input 
                placeholder="Search legacy records..." 
                className="h-14 pl-12 pr-4 w-64 bg-white/50 border border-slate-200 rounded-[1.25rem] text-sm font-bold placeholder:text-slate-300 focus:ring-4 focus:ring-blue-600/5 focus:border-blue-600 transition-all shadow-sm"
              />
            </div>
            <Button variant="outline" className="gap-2 h-14 rounded-[1.25rem] px-8 border-slate-200 font-black text-[10px] uppercase tracking-widest shadow-sm hover:bg-white hover:shadow-premium transition-all">
              <FileArchive size={16} /> Data Export
            </Button>
          </>
        }
      />


      {/* Compliance Notice */}
      <Card className="border-none bg-slate-900 text-white p-6 relative overflow-hidden rounded-[2rem] shadow-xl">
        <div className="absolute top-0 right-0 w-64 h-64 bg-accent/10 rounded-full blur-3xl -mr-32 -mt-32" />
        <div className="flex items-center gap-6 relative z-10">
          <div className="w-14 h-14 rounded-2xl bg-white/10 flex items-center justify-center text-blue-600 shrink-0 border border-white/5 shadow-inner">
            <ShieldCheck size={28} />
          </div>
          <div className="space-y-1">
            <h3 className="text-sm font-black uppercase tracking-[0.2em] text-blue-600">Archival Compliance Protocol</h3>
            <p className="text-xs text-slate-400 font-medium leading-relaxed max-w-2xl">
              All records in this registry are kept for statutory compliance and professional reference. 
              Write-access is restricted on archived litigation to ensure data integrity and legal non-repudiation.
            </p>
          </div>
          <div className="ml-auto hidden lg:block">
            <Badge variant="outline" className="text-[9px] font-black border-white/10 text-slate-500 h-6 px-3">PROTECTED STORAGE</Badge>
          </div>
        </div>
      </Card>

      {loading ? (
        <TableSkeleton rows={10} />
      ) : (
        <Card className="border-none shadow-premium bg-white overflow-hidden rounded-[2.5rem]">
          <div className="p-1">
            <DataTable
              columns={columns}
              data={archived}
              searchKey="case"
              searchPlaceholder="Filter archives..."
              emptyMessage="The legacy registry is currently clear. No cases have been indexed for archival."
            />
          </div>
        </Card>
      )}
    </div>
  );
}

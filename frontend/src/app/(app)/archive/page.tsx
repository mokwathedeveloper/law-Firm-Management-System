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

export default function ArchivePage() {
  const { data, loading } = useQuery(GET_ARCHIVED_CASES);
  const archived = data?.archivedCases ?? [];

  const columns = useMemo(() => [
    { 
      key: 'case', 
      header: 'Historical Record', 
      sortable: true,
      render: (a: any) => (
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-300 border border-slate-100 shrink-0">
            <Database size={18} />
          </div>
          <div className="min-w-0 pt-0.5">
            <p className="text-[13px] font-black text-slate-900 truncate tracking-tight uppercase tracking-widest">{a.case?.title}</p>
            <p className="text-[10px] font-mono text-slate-400 font-bold uppercase tracking-tighter mt-0.5">{a.case?.case_number}</p>
          </div>
        </div>
      ) 
    },
    { 
      key: 'reason', 
      header: 'Closure Rationale', 
      render: (a: any) => (
        <div className="max-w-[300px]">
          <span className="text-[11px] text-slate-500 font-bold leading-relaxed italic truncate block">
            "{a.reason || 'Standard system archival procedure.'}"
          </span>
        </div>
      ) 
    },
    { 
      key: 'archived_at', 
      header: 'Archival Date', 
      sortable: true,
      render: (a: any) => (
        <div className="flex flex-col">
          <span className="text-xs font-black text-slate-700">{format(new Date(a.archived_at), 'MMM d, yyyy')}</span>
          <span className="text-[9px] text-slate-400 font-black uppercase tracking-tighter mt-0.5 flex items-center gap-1">
            <History size={10} /> {format(new Date(a.archived_at), 'HH:mm')}
          </span>
        </div>
      ) 
    },
    { 
      key: 'actions', 
      header: '', 
      render: (a: any) => (
        <div className="flex justify-end gap-2">
          <Button asChild variant="ghost" size="icon" className="h-9 w-9 text-slate-300 hover:text-accent rounded-xl hover:bg-slate-50 transition-all">
            <Link href={`/cases/${a.case_id}`}>
              <ArrowUpRight size={18} />
            </Link>
          </Button>
          <Button variant="ghost" size="icon" className="h-9 w-9 text-slate-300 hover:text-slate-900 rounded-xl hover:bg-slate-50 transition-all">
            <MoreHorizontal size={18} />
          </Button>
        </div>
      ) 
    },
  ], []);

  return (
    <div className="space-y-8 animate-fade-in max-w-[1400px] mx-auto pb-12">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-3">
            <Archive size={24} className="text-slate-400" /> Case Archives
          </h1>
          <p className="text-slate-500 text-sm mt-1 font-medium">Secure historical records of closed litigation and retired matters.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative group hidden sm:block">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-accent transition-colors" />
            <input 
              placeholder="Search legacy records..." 
              className="h-11 pl-11 pr-4 w-64 bg-white border border-slate-200 rounded-xl text-sm font-bold placeholder:text-slate-300 focus:ring-4 focus:ring-accent/10 focus:border-accent transition-all shadow-sm"
            />
          </div>
          <Button variant="outline" className="gap-2 h-11 rounded-xl px-5 border-slate-200 font-black text-[10px] uppercase tracking-widest shadow-sm hover:bg-slate-50 transition-all text-slate-500">
            <FileArchive size={16} /> Data Export
          </Button>
        </div>
      </div>

      {/* Compliance Notice */}
      <Card className="border-none bg-slate-900 text-white p-6 relative overflow-hidden rounded-[2rem] shadow-xl">
        <div className="absolute top-0 right-0 w-64 h-64 bg-accent/10 rounded-full blur-3xl -mr-32 -mt-32" />
        <div className="flex items-center gap-6 relative z-10">
          <div className="w-14 h-14 rounded-2xl bg-white/10 flex items-center justify-center text-accent shrink-0 border border-white/5 shadow-inner">
            <ShieldCheck size={28} />
          </div>
          <div className="space-y-1">
            <h3 className="text-sm font-black uppercase tracking-[0.2em] text-accent">Archival Compliance Protocol</h3>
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

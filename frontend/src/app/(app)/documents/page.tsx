'use client';
import { useQuery } from '@apollo/client';
import { GET_TENANT_DOCUMENTS, GET_DOCUMENT_SIGNED_URL } from '@/lib/graphql';
import { 
  FileText, 
  Search, 
  Filter, 
  Download, 
  ExternalLink,
  ShieldCheck,
  MoreHorizontal,
  Eye,
  Trash2,
  FileSearch,
  HardDrive
} from 'lucide-react';
import { DataTable } from '@/components/ui/DataTable';
import { TableSkeleton } from '@/components/ui/Skeleton';
import { format } from 'date-fns';
import Link from 'next/link';
import { useMemo } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { apolloClient } from '@/lib/apollo';
import { toast } from 'sonner';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function DocumentsPage() {
  const { data, loading } = useQuery(GET_TENANT_DOCUMENTS);
  const docs = data?.tenantDocuments ?? [];

  const handleAction = async (docId: string, action: 'view' | 'download') => {
    const toastId = toast.loading('Establishing secure tunnel...');
    try {
      const { data } = await apolloClient.query({
        query: GET_DOCUMENT_SIGNED_URL,
        variables: { documentId: docId },
        fetchPolicy: 'no-cache'
      });

      const url = data.documentSignedUrl.url;
      if (action === 'view') {
        window.open(url, '_blank');
      } else {
        const link = window.document.createElement('a');
        link.href = url;
        link.download = ''; 
        window.document.body.appendChild(link);
        link.click();
        window.document.body.removeChild(link);
      }
      toast.dismiss(toastId);
    } catch (err: any) {
      toast.error('Failed to decrypt and access document.', { id: toastId });
    }
  };

  const columns = useMemo(() => [
    { 
      key: 'name', 
      header: 'Legal Instrument', 
      sortable: true,
      render: (d: any) => (
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-slate-900 flex items-center justify-center text-blue-600 shadow-lg shadow-slate-200 shrink-0">
            <FileText size={18} />
          </div>
          <div className="min-w-0">
            <p className="text-[13px] font-black text-slate-900 truncate tracking-tight">{d.name}</p>
            <div className="flex items-center gap-2 mt-0.5">
              <Badge variant="outline" className="text-[8px] px-1.5 h-4 border-slate-100 font-black uppercase text-slate-400">
                {d.type?.split('/')[1] || 'FILE'}
              </Badge>
              {d.size_bytes && (
                <span className="text-[10px] text-slate-400 font-bold">
                  {(d.size_bytes / 1024 / 1024).toFixed(2)} MB
                </span>
              )}
            </div>
          </div>
        </div>
      ) 
    },
    { 
      key: 'case', 
      header: 'Associated Matter', 
      sortable: true,
      render: (d: any) => (
        d.case ? (
          <Link href={`/cases/${d.case_id}`} className="group block max-w-[200px]">
            <p className="text-[11px] font-black text-slate-700 group-hover:text-blue-600 transition-colors truncate uppercase tracking-widest">{d.case.title}</p>
            <p className="text-[10px] font-mono text-slate-400 font-bold uppercase tracking-tighter mt-0.5">{d.case.case_number}</p>
          </Link>
        ) : <span className="text-slate-300 text-xs font-bold italic">— Unlinked —</span>
      ) 
    },
    { 
      key: 'created_at', 
      header: 'Registry Date', 
      sortable: true,
      render: (d: any) => (
        <div className="flex flex-col">
          <span className="text-xs font-bold text-slate-700">{format(new Date(d.created_at), 'MMM d, yyyy')}</span>
          <span className="text-[10px] text-slate-400 font-black uppercase tracking-widest">Filing Date</span>
        </div>
      ) 
    },
    { 
      key: 'actions', 
      header: '', 
      render: (d: any) => (
        <div className="flex justify-end">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-9 w-9 text-slate-400 hover:text-slate-900 rounded-xl hover:bg-slate-50 transition-all">
                <MoreHorizontal size={18} />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48 rounded-2xl shadow-premium border-slate-100 p-1.5 animate-in fade-in zoom-in-95 duration-200">
              <DropdownMenuItem onClick={() => handleAction(d.id, 'view')} className="rounded-xl py-2.5 cursor-pointer font-bold text-xs text-slate-700">
                <Eye className="mr-3 h-4 w-4 text-blue-600" /> Secure Preview
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleAction(d.id, 'download')} className="rounded-xl py-2.5 cursor-pointer font-bold text-xs text-slate-700">
                <Download className="mr-3 h-4 w-4 text-blue-600" /> Master Download
              </DropdownMenuItem>
              <div className="h-px bg-slate-50 my-1" />
              <DropdownMenuItem className="rounded-xl py-2.5 cursor-pointer font-bold text-xs text-red-600 focus:text-red-700 focus:bg-red-50">
                <Trash2 className="mr-3 h-4 w-4" /> Purge from Vault
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      ) 
    },
  ], []);

  return (
    <div className="space-y-8 animate-fade-in max-w-[1400px] mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-3">
            <ShieldCheck size={24} className="text-blue-600" /> Digital Evidence Vault
          </h1>
          <p className="text-slate-500 text-sm mt-1 font-medium">Cross-matter document management and secure legal repository.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative group hidden sm:block">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-blue-600 transition-colors" />
            <input 
              placeholder="Deep search registry..." 
              className="h-11 pl-11 pr-4 w-64 bg-white border border-slate-200 rounded-xl text-sm font-bold placeholder:text-slate-300 focus:ring-4 focus:ring-accent/10 focus:border-accent transition-all shadow-sm"
            />
          </div>
          <Button variant="outline" className="gap-2 h-11 rounded-xl px-5 border-slate-200 font-black text-[10px] uppercase tracking-widest shadow-sm hover:bg-slate-50 transition-all">
            <Filter size={16} /> Filters
          </Button>
        </div>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <Card className="border-none shadow-premium bg-white p-6 flex items-center gap-5">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600 shrink-0 shadow-sm border border-blue-100/50">
            <HardDrive size={24} />
          </div>
          <div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Total Indexed</p>
            <p className="text-2xl font-black text-slate-900">{docs.length} Files</p>
          </div>
        </Card>
        <Card className="border-none shadow-premium bg-white p-6 flex items-center gap-5">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 flex items-center justify-center text-emerald-600 shrink-0 shadow-sm border border-emerald-100/50">
            <ShieldCheck size={24} />
          </div>
          <div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Encrypted Storage</p>
            <p className="text-2xl font-black text-slate-900">100% Secure</p>
          </div>
        </Card>
        <Card className="border-none shadow-premium bg-white p-6 flex items-center gap-5">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 flex items-center justify-center text-amber-600 shrink-0 shadow-sm border border-amber-100/50">
            <FileSearch size={24} />
          </div>
          <div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Registry Coverage</p>
            <p className="text-2xl font-black text-slate-900">Firm-Wide</p>
          </div>
        </Card>
      </div>

      {loading ? (
        <TableSkeleton rows={10} />
      ) : (
        <Card className="border-none shadow-premium bg-white overflow-hidden rounded-[2.5rem]">
          <div className="p-1">
            <DataTable
              columns={columns}
              data={docs}
              searchKey="name"
              searchPlaceholder="Filter registry items..."
              emptyMessage="The firm vault is currently empty. Initialize a case workspace to begin filing documents."
            />
          </div>
        </Card>
      )}
    </div>
  );
}

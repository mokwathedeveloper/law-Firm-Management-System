'use client';
import { useQuery } from '@apollo/client';
import { GET_TENANT_DOCUMENTS, GET_DOCUMENT_SIGNED_URL } from '@/lib/graphql';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { 
  FileText, 
  Search, 
  Filter, 
  Download, 
  ShieldCheck,
  MoreHorizontal,
  Eye,
  Trash2,
  FileSearch,
  HardDrive,
  Activity,
  Plus,
  CloudLightning,
  Lock,
  ExternalLink,
  Zap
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
import { motion } from 'framer-motion';
import { PageHeader } from '@/components/shared/PageHeader';
import { cn } from '@/lib/utils';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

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

export default function DocumentsPage() {
  const { user, loading: userLoading } = useCurrentUser();
  const { data, loading } = useQuery(GET_TENANT_DOCUMENTS, {
    skip: userLoading || !user
  });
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
        <div className="flex items-center gap-6 py-2">
          <div className="w-14 h-14 rounded-[1.5rem] bg-slate-900 flex items-center justify-center text-blue-600 shadow-lg group-hover:scale-110 transition-transform duration-500 border border-white/5 shrink-0">
            <FileText size={22} strokeWidth={2.5} />
          </div>
          <div className="min-w-0">
            <p className="text-xl font-black text-slate-950 truncate tracking-tighter uppercase group-hover:text-blue-600 transition-colors">{d.name}</p>
            <div className="flex items-center gap-3 mt-2">
              <Badge variant="outline" className="badge-organic py-0.5 border-slate-100 text-slate-400">
                {d.type?.split('/')[1] || 'FILE'}
              </Badge>
              {d.size_bytes && (
                <span className="text-[10px] text-slate-400 font-black uppercase tracking-widest">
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
          <Link href={`/cases/${d.case_id}`} className="group block max-w-[280px]">
            <p className="text-[11px] font-black text-slate-700 group-hover:text-blue-600 transition-colors truncate uppercase tracking-[0.2em] leading-tight">{d.case.title}</p>
            <p className="text-[10px] font-mono text-slate-400 font-bold uppercase tracking-tighter mt-1.5">{d.case.case_number}</p>
          </Link>
        ) : <span className="text-slate-300 text-[10px] font-black uppercase tracking-widest italic opacity-50">— UNLINKED —</span>
      ) 
    },
    { 
      key: 'created_at', 
      header: 'Registry Entry', 
      sortable: true,
      render: (d: any) => (
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center gap-2">
             <div className="w-1.5 h-1.5 rounded-full bg-blue-500 shadow-glow" />
             <span className="text-xs font-black text-slate-900 uppercase tracking-tighter">
                {format(new Date(d.created_at), 'MMM d, yyyy')}
             </span>
          </div>
          <span className="text-[9px] font-black text-slate-300 uppercase tracking-[0.2em] ml-3.5">
            Vault Indexing
          </span>
        </div>
      ) 
    },
    { 
      key: 'actions', 
      header: '', 
      render: (d: any) => (
        <div className="flex justify-end gap-4">
          <Button 
            variant="outline" 
            size="icon" 
            onClick={() => handleAction(d.id, 'view')}
            className="h-12 w-12 rounded-xl border-slate-100 text-slate-400 hover:text-blue-600 shadow-sm transition-all"
          >
            <Eye size={20} strokeWidth={2.5} />
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="icon" className="h-12 w-12 rounded-xl text-slate-400 hover:text-slate-900 border-slate-100 shadow-sm transition-all">
                <MoreHorizontal size={22} strokeWidth={2.5} />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-64 rounded-2xl shadow-premium border-slate-100 p-2 animate-in fade-in zoom-in-95 duration-200">
              <DropdownMenuItem onClick={() => handleAction(d.id, 'view')} className="rounded-xl py-3 px-4 cursor-pointer font-black text-[10px] uppercase tracking-widest text-slate-700 focus:bg-slate-50">
                <Eye className="mr-3 h-4 w-4 text-blue-600" /> Secure Preview
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleAction(d.id, 'download')} className="rounded-xl py-3 px-4 cursor-pointer font-black text-[10px] uppercase tracking-widest text-slate-700 focus:bg-slate-50">
                <Download className="mr-3 h-4 w-4 text-blue-600" /> Master Download
              </DropdownMenuItem>
              <div className="h-px bg-slate-50 my-1.5 mx-2" />
              <DropdownMenuItem className="rounded-xl py-3 px-4 cursor-pointer font-black text-[10px] uppercase tracking-widest text-red-600 focus:text-red-700 focus:bg-red-50">
                <Trash2 className="mr-3 h-4 w-4" /> Purge from Vault
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      ) 
    },
  ], []);

  const stats = [
    { label: 'Total Indexed', value: docs.length, icon: HardDrive, color: 'text-blue-600' },
    { label: 'Encrypted Vault', value: '100%', icon: ShieldCheck, color: 'text-emerald-600' },
    { label: 'Registry Sync', value: 'Live', icon: Zap, color: 'text-amber-600' },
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
            <span className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400">Vault Repository</span>
          </div>
          <h1 className="text-5xl sm:text-7xl font-black text-slate-900 tracking-tighter leading-[0.9] flex flex-col">
            <span>Legal</span>
            <span className="text-blue-600 font-serif-organic italic opacity-90">instrument vault.</span>
          </h1>
          <p className="text-slate-500 text-lg font-medium leading-relaxed max-w-lg">
            Encrypted long-term storage for litigation evidence, corporate filings, and high-integrity documentation.
          </p>
        </div>
        
        <div className="flex items-center gap-4">
           <Button className="button-organic min-w-[220px]">
            <CloudLightning size={18} strokeWidth={3} className="mr-2 text-blue-400" />
            Bulk Import
          </Button>
        </div>
      </motion.div>

      {/* Security Protocol Banner */}
      <motion.div variants={item}>
        <div className="card-organic p-10 bg-slate-900 text-white relative overflow-hidden group border-none shadow-2xl">
          <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-blue-600/5 rounded-full blur-[120px] -mr-48 -mt-48 group-hover:bg-blue-600/10 transition-all duration-1000" />
          <div className="flex flex-col md:flex-row items-center gap-10 relative z-10">
            <div className="w-20 h-20 rounded-[2rem] bg-white/10 flex items-center justify-center text-blue-400 shrink-0 border border-white/10 shadow-inner group-hover:rotate-6 transition-transform duration-500">
              <Lock size={40} strokeWidth={2.5} />
            </div>
            <div className="space-y-3 flex-1 text-center md:text-left">
              <h3 className="text-2xl font-black tracking-tight">Security Protocol: AES-256 Enabled</h3>
              <p className="text-slate-400 text-sm font-medium leading-relaxed max-w-3xl">
                Every document in this vault is cryptographically isolated and linked to its respective matter index. Access is strictly audited and recorded in the firm's immutable registry.
              </p>
            </div>
            <Button variant="outline" className="border-white/10 text-white hover:bg-white hover:text-slate-950 rounded-xl h-12 px-8 font-black uppercase text-[10px] tracking-[0.2em] transition-all">
              Audit Vault
            </Button>
          </div>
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

      {/* Main Registry Table */}
      <motion.div variants={item}>
        {loading ? (
          <TableSkeleton rows={10} />
        ) : (
          <div className="card-organic p-1 overflow-hidden border-slate-100 shadow-premium">
            <DataTable
              columns={columns}
              data={docs}
              searchKey="name"
              searchPlaceholder="Deep search registry vault by filename or instrument title..."
              emptyMessage="The firm vault is currently silent. Initialize a case workspace to begin filing documents."
            />
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}

'use client';
import { useState, useRef, useMemo } from 'react';
import { useMutation } from '@apollo/client';
import { Upload, FileText, Download, MoreHorizontal, Eye, Trash2, ShieldCheck, HardDrive, FileUp } from 'lucide-react';
import { Document } from '@/types';
import { UPLOAD_DOCUMENT, GET_CASE_DOCUMENTS, GET_DOCUMENT_SIGNED_URL } from '@/lib/graphql';
import { apolloClient } from '@/lib/apollo';
import { supabase } from '@/lib/supabase';
import { DataTable } from '@/components/ui/DataTable';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function DocumentsTable({ documents, caseId }: { documents: Document[]; caseId: string }) {
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploadDocument] = useMutation(UPLOAD_DOCUMENT, { 
    refetchQueries: [{ query: GET_CASE_DOCUMENTS, variables: { caseId } }] 
  });

  const handleAction = async (docId: string, action: 'view' | 'download') => {
    const toastId = toast.loading('Establishing secure link...');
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
      toast.error('Failed to access secure document.', { id: toastId });
    }
  };

  const ALLOWED_TYPES = [
    'application/pdf', 
    'image/jpeg', 
    'image/png', 
    'application/msword', 
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ];
  const MAX_BYTES = 20 * 1024 * 1024; // 20MB

  const handleUpload = async (file: File) => {
    if (!ALLOWED_TYPES.includes(file.type)) return toast.error('Format restricted. Use PDF, Image, or Word files.');
    if (file.size > MAX_BYTES) return toast.error('Volume limit exceeded (20MB max).');
    
    setUploading(true);
    const toastId = toast.loading('Vault synchronization in progress...');
    
    try {
      const path = `${caseId}/${Date.now()}-${file.name}`;
      const { error } = await supabase.storage.from('case-documents').upload(path, file);
      if (error) throw error;
      
      await uploadDocument({ 
        variables: { 
          input: { 
            case_id: caseId, 
            name: file.name, 
            storage_path: path, 
            size_bytes: file.size,
            type: file.type 
          } 
        } 
      });
      
      toast.success('Instrument filed successfully', { id: toastId });
    } catch (err: any) {
      toast.error(`Registry sync failed: ${err.message}`, { id: toastId });
    } finally {
      setUploading(false);
    }
  };

  const columns = useMemo(() => [
    { 
      key: 'name', 
      header: 'Legal Instrument', 
      sortable: true,
      render: (d: Document) => (
        <div className="flex items-center gap-4 py-1">
          <div className="w-10 h-10 rounded-xl bg-slate-900 flex items-center justify-center text-accent shadow-lg shrink-0">
            <FileText size={18} />
          </div>
          <div className="min-w-0">
            <p className="text-[13px] font-black text-slate-900 truncate tracking-tight">{d.name}</p>
            <div className="flex items-center gap-2 mt-0.5">
              <Badge variant="outline" className="text-[8px] px-1.5 h-4 border-slate-100 font-black uppercase text-slate-400">
                {d.type?.split('/')[1] || 'FILE'}
              </Badge>
              {d.size_bytes && (
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest opacity-60">
                  {(d.size_bytes / 1024 / 1024).toFixed(2)} MB
                </span>
              )}
            </div>
          </div>
        </div>
      )
    },
    { 
      key: 'created_at', 
      header: 'Registry Date', 
      sortable: true,
      render: (d: Document) => (
        <div className="flex flex-col pt-1">
          <span className="text-xs font-black text-slate-700">{format(new Date(d.created_at), 'MMM d, yyyy')}</span>
          <span className="text-[9px] text-slate-400 font-black uppercase tracking-widest mt-0.5">Time: {format(new Date(d.created_at), 'HH:mm')}</span>
        </div>
      ) 
    },
    { 
      key: 'actions', 
      header: '', 
      render: (d: Document) => (
        <div className="flex justify-end">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-9 w-9 text-slate-300 hover:text-slate-900 rounded-xl hover:bg-slate-50 transition-all">
                <MoreHorizontal size={18} />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48 rounded-2xl shadow-premium border-slate-100 p-1.5 animate-in fade-in zoom-in-95 duration-200">
              <DropdownMenuItem onClick={() => handleAction(d.id, 'view')} className="rounded-xl py-2.5 cursor-pointer font-bold text-xs text-slate-700">
                <Eye className="mr-3 h-4 w-4 text-accent" /> Secure Preview
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleAction(d.id, 'download')} className="rounded-xl py-2.5 cursor-pointer font-bold text-xs text-slate-700">
                <Download className="mr-3 h-4 w-4 text-accent" /> Master Download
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
  ], [handleAction]);

  return (
    <div className="space-y-8 animate-fade-in pb-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-2">
        <div className="space-y-1">
          <h3 className="text-sm font-black text-slate-900 uppercase tracking-[0.2em] flex items-center gap-2">
            <ShieldCheck size={16} className="text-accent" /> Litigation Vault
          </h3>
          <p className="text-[11px] text-slate-400 font-medium tracking-tight">Secured digital storage for all matter-related filings.</p>
        </div>
        <div className="flex gap-2">
          <input 
            ref={inputRef} 
            type="file" 
            className="hidden" 
            onChange={e => e.target.files?.[0] && handleUpload(e.target.files[0])} 
          />
          <Button 
            onClick={() => inputRef.current?.click()} 
            disabled={uploading}
            variant="accent"
            className="h-11 rounded-xl px-6 font-black uppercase text-[10px] tracking-widest shadow-xl transition-all hover:-translate-y-0.5 active:translate-y-0"
          >
            {uploading ? (
              <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin mr-3" /> Syncing...</>
            ) : (
              <><FileUp size={18} className="mr-2" /> File Document</>
            )}
          </Button>
        </div>
      </div>
      
      <div className="bg-white rounded-[2.5rem] border border-slate-100/60 shadow-premium overflow-hidden">
        <div className="p-1">
          <DataTable 
            columns={columns} 
            data={documents} 
            searchKey="name"
            searchPlaceholder="Filter registry..."
            emptyMessage="The case vault is currently empty. Initialize filing to begin." 
          />
        </div>
      </div>
    </div>
  );
}

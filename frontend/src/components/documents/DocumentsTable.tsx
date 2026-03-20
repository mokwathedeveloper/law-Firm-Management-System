'use client';
import { useState, useRef } from 'react';
import { useMutation } from '@apollo/client';
import { Upload, FileText, Download, MoreHorizontal, Eye, Trash2 } from 'lucide-react';
import { Document } from '@/types';
import { UPLOAD_DOCUMENT, GET_CASE_DOCUMENTS, GET_DOCUMENT_SIGNED_URL } from '@/lib/graphql';
import { apolloClient } from '@/lib/apollo';
import { supabase } from '@/lib/supabase';
import { DataTable } from '@/components/ui/DataTable';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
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
    const toastId = toast.loading('Generating secure access...');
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
      toast.error('Failed to access document securely.', { id: toastId });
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
    if (!ALLOWED_TYPES.includes(file.type)) return toast.error('File type not allowed. Use PDF, JPG, PNG or DOCX.');
    if (file.size > MAX_BYTES) return toast.error('File too large. Maximum size is 20MB.');
    
    setUploading(true);
    const toastId = toast.loading('Uploading document...');
    
    try {
      const path = `cases/${caseId}/documents/${Date.now()}-${file.name}`;
      const { error } = await supabase.storage.from('law-firm-docs').upload(path, file);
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
      
      toast.success('Document uploaded successfully', { id: toastId });
    } catch (err: any) {
      toast.error(`Upload failed: ${err.message}`, { id: toastId });
    } finally {
      setUploading(false);
    }
  };

  const columns = [
    { 
      key: 'name', 
      header: 'Document Name', 
      sortable: true,
      render: (d: Document) => (
        <div className="flex items-center gap-3">
          <div className="p-2 rounded bg-slate-100 text-slate-500">
            <FileText size={16} />
          </div>
          <span className="font-bold text-slate-900 leading-tight">{d.name}</span>
        </div>
      )
    },
    { 
      key: 'type', 
      header: 'File Type', 
      render: (d: Document) => (
        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
          {d.type?.split('/')[1] || 'FILE'}
        </span>
      ) 
    },
    { 
      key: 'size_bytes', 
      header: 'Size', 
      sortable: true,
      render: (d: Document) => (
        <span className="text-xs text-slate-500 font-medium">
          {d.size_bytes ? `${(d.size_bytes / 1024 / 1024).toFixed(2)} MB` : '—'}
        </span>
      ) 
    },
    { 
      key: 'created_at', 
      header: 'Upload Date', 
      sortable: true,
      render: (d: Document) => (
        <span className="text-xs text-slate-500 font-medium">
          {format(new Date(d.created_at), 'MMM d, yyyy')}
        </span>
      ) 
    },
    { 
      key: 'actions', 
      header: '', 
      render: (d: Document) => (
        <div className="flex justify-end">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400">
                <MoreHorizontal size={16} />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-40">
              <DropdownMenuItem onClick={() => handleAction(d.id, 'view')} className="cursor-pointer">
                <Eye className="mr-2 h-4 w-4" /> View
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleAction(d.id, 'download')} className="cursor-pointer">
                <Download className="mr-2 h-4 w-4" /> Download
              </DropdownMenuItem>
              <DropdownMenuItem className="cursor-pointer text-red-600 focus:text-red-600 focus:bg-red-50">
                <Trash2 className="mr-2 h-4 w-4" /> Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      ) 
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between px-1">
        <h3 className="text-sm font-black text-slate-700 uppercase tracking-widest">Litigation Files</h3>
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
            className="bg-accent text-primary-foreground font-bold shadow-md h-9"
          >
            {uploading ? (
              <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2" /> Uploading...</>
            ) : (
              <><Upload size={16} className="mr-2" /> Upload Document</>
            )}
          </Button>
        </div>
      </div>
      
      <div className="bg-white rounded-2xl border shadow-sm p-1">
        <DataTable 
          columns={columns} 
          data={documents} 
          searchKey="name"
          searchPlaceholder="Filter files..."
          emptyMessage="This case has no registered documents yet." 
        />
      </div>
    </div>
  );
}

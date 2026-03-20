'use client';
import { useMutation, useQuery } from '@apollo/client';
import { useState } from 'react';
import { UPLOAD_DOCUMENT, GET_CASES } from '@/lib/graphql';
import { Loader2, Upload, FileCheck, ShieldCheck } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

interface ServiceProofFormProps {
  onSuccess: () => void;
  onCancel: () => void;
  initialCaseId?: string;
  taskTitle?: string;
}

export function ServiceProofForm({ onSuccess, onCancel, initialCaseId, taskTitle }: ServiceProofFormProps) {
  const { data: casesData } = useQuery(GET_CASES);
  const [uploadDocument] = useMutation(UPLOAD_DOCUMENT);

  const [formData, setFormData] = useState({
    case_id: initialCaseId || '',
    name: taskTitle ? `Affidavit of Service - ${taskTitle}` : 'Affidavit of Service',
  });
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;

    setUploading(true);
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Math.random()}.${fileExt}`;
      const filePath = `documents/${formData.case_id}/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('law-firm-docs')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      await uploadDocument({
        variables: {
          input: {
            case_id: formData.case_id,
            name: formData.name,
            storage_path: filePath,
            type: file.type,
            size_bytes: file.size,
          },
        },
      });

      toast.success('Document uploaded successfully');
      onSuccess();
    } catch (err: any) {
      toast.error(`Upload failed: ${err.message}`);
    } finally {
      setUploading(false);
    }
  };

  const cases: any[] = casesData?.cases ?? [];

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="case">Related Case</Label>
        <select
          id="case"
          required
          disabled={!!initialCaseId}
          className="input appearance-none bg-background disabled:opacity-60 transition-all"
          value={formData.case_id}
          onChange={e => setFormData({ ...formData, case_id: e.target.value })}
        >
          <option value="">Select Case</option>
          {cases.map(c => (
            <option key={c.id} value={c.id}>{c.case_number} - {c.title}</option>
          ))}
        </select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="name">Document Name</Label>
        <Input
          id="name"
          required
          value={formData.name}
          onChange={e => setFormData({ ...formData, name: e.target.value })}
        />
      </div>

      <div className="space-y-2">
        <Label>Upload Affidavit / Proof</Label>
        <div 
          className={cn(
            "mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-dashed rounded-xl transition-all bg-slate-50/50",
            file ? "border-emerald-200 bg-emerald-50/20" : "border-slate-200 hover:border-accent/50"
          )}
        >
          <div className="space-y-1 text-center">
            {file ? (
              <div className="flex flex-col items-center animate-fade-in">
                <div className="p-3 bg-emerald-100 rounded-full text-emerald-600 mb-2">
                  <FileCheck size={24} />
                </div>
                <p className="text-sm font-bold text-slate-900">{file.name}</p>
                <p className="text-[10px] text-slate-500 uppercase font-bold mt-1">Ready for filing</p>
                <button 
                  type="button" 
                  onClick={() => setFile(null)} 
                  className="text-xs text-red-500 font-bold mt-3 hover:underline"
                >
                  Remove file
                </button>
              </div>
            ) : (
              <div className="animate-fade-in">
                <Upload className="mx-auto h-10 w-10 text-slate-400 mb-2" />
                <div className="flex text-sm text-slate-600 justify-center">
                  <label className="relative cursor-pointer bg-transparent rounded-md font-bold text-accent hover:text-amber-600 focus-within:outline-none">
                    <span>Upload a file</span>
                    <input type="file" className="sr-only" onChange={e => setFile(e.target.files?.[0] || null)} />
                  </label>
                  <p className="pl-1">or drag and drop</p>
                </div>
                <p className="text-[10px] text-slate-400 font-medium mt-1">PDF, PNG, JPG up to 10MB</p>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-end gap-3 pt-6 border-t mt-8">
        <Button type="button" variant="ghost" onClick={onCancel}>Cancel</Button>
        <Button 
          type="submit" 
          disabled={uploading || !file} 
          className="min-w-[160px] shadow-lg bg-accent text-primary-foreground"
        >
          {uploading ? (
            <><Loader2 size={18} className="animate-spin mr-2" /> Processing...</>
          ) : (
            <><ShieldCheck size={16} className="mr-2" /> Finish Upload</>
          )}
        </Button>
      </div>
    </form>
  );
}

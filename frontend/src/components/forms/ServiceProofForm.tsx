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

import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";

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
    if (!file || !formData.case_id) return;

    setUploading(true);
    try {
      const path = `${formData.case_id}/${Date.now()}-${file.name}`;

      const { error: uploadError } = await supabase.storage
        .from('case-documents')
        .upload(path, file);

      if (uploadError) throw uploadError;

      await uploadDocument({
        variables: {
          input: {
            case_id: formData.case_id,
            name: formData.name,
            storage_path: path,
            type: file.type,
            size_bytes: file.size,
          },
        },
      });

      toast.success('Affidavit filed in system vault');
      onSuccess();
    } catch (err: any) {
      toast.error(`Upload failed: ${err.message}`);
    } finally {
      setUploading(false);
    }
  };

  const cases: any[] = casesData?.cases ?? [];

  return (
    <form onSubmit={handleSubmit} className="space-y-6 animate-fade-in">
      <div className="space-y-2">
        <Label htmlFor="case" className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2 px-1">
          <ShieldCheck size={12} className="text-accent" /> Targeted Case File
        </Label>
        <Select 
          disabled={!!initialCaseId}
          onValueChange={(val) => setFormData({ ...formData, case_id: val })}
          value={formData.case_id}
        >
          <SelectTrigger>
            <SelectValue placeholder="Select Case Registry" />
          </SelectTrigger>
          <SelectContent>
            {cases.map(c => (
              <SelectItem key={c.id} value={c.id}>{c.case_number} - {c.title}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="name" className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2 px-1">
          Registry Label
        </Label>
        <Input
          id="name"
          required
          placeholder="e.g. Affidavit of Service"
          value={formData.name}
          onChange={e => setFormData({ ...formData, name: e.target.value })}
        />
      </div>

      <div className="space-y-2">
        <Label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2 px-1">
          Digital Filing
        </Label>
        <div 
          className={cn(
            "mt-1 flex justify-center px-6 pt-10 pb-10 border-2 border-dashed rounded-[2rem] transition-all duration-300",
            file ? "border-emerald-200 bg-emerald-50/20 shadow-inner" : "border-slate-100 bg-slate-50/30 hover:border-accent/30 hover:bg-slate-50/50"
          )}
        >
          <div className="space-y-1 text-center">
            {file ? (
              <div className="flex flex-col items-center animate-fade-in">
                <div className="p-4 bg-emerald-500 text-white rounded-2xl shadow-lg shadow-emerald-100 mb-4 scale-110">
                  <FileCheck size={28} />
                </div>
                <p className="text-sm font-black text-slate-900">{file.name}</p>
                <p className="text-[10px] text-emerald-600 uppercase font-black tracking-widest mt-1">Ready for registry</p>
                <button 
                  type="button" 
                  onClick={() => setFile(null)} 
                  className="text-[10px] text-red-500 font-black uppercase tracking-widest mt-6 hover:underline"
                >
                  Discard File
                </button>
              </div>
            ) : (
              <div className="animate-fade-in">
                <div className="w-16 h-16 bg-white rounded-2xl shadow-premium flex items-center justify-center mx-auto mb-4 border border-slate-50">
                  <Upload className="h-8 w-8 text-slate-200" />
                </div>
                <div className="flex text-sm text-slate-600 justify-center">
                  <label className="relative cursor-pointer bg-transparent rounded-md font-black text-accent hover:text-slate-900 transition-colors focus-within:outline-none">
                    <span>Select Document</span>
                    <input type="file" className="sr-only" onChange={e => setFile(e.target.files?.[0] || null)} />
                  </label>
                  <p className="pl-1 font-medium">or drag here</p>
                </div>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter mt-2 px-10">Valid: PDF, Evidence Media up to 10MB</p>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="flex flex-col-reverse sm:flex-row items-center justify-end gap-3 pt-6 border-t border-slate-100 mt-8">
        <Button type="button" variant="ghost" onClick={onCancel} className="w-full sm:w-auto font-bold text-slate-500">
          Cancel
        </Button>
        <Button 
          type="submit" 
          disabled={uploading || !file || !formData.case_id} 
          variant="accent"
          className="w-full sm:min-w-[200px] h-11 text-xs uppercase tracking-widest font-black shadow-xl"
        >
          {uploading ? (
            <><Loader2 size={16} className="animate-spin mr-2" /> Uploading...</>
          ) : (
            <><ShieldCheck size={16} className="mr-2" /> File in Registry</>
          )}
        </Button>
      </div>
    </form>
  );
}

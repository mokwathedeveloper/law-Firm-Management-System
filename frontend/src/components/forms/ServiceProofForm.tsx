'use client';
import { useMutation, useQuery } from '@apollo/client';
import { useState } from 'react';
import { UPLOAD_DOCUMENT, GET_CASES } from '@/lib/graphql';
import { Upload, FileCheck, Briefcase, FileText, ShieldCheck, Trash2, Sparkles, CloudLightning } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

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

const formContainer = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05
    }
  }
};

const formItem = {
  hidden: { y: 10, opacity: 0 },
  show: { y: 0, opacity: 1, transition: { type: 'spring', stiffness: 100 } }
};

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

      toast.success('Document Vaulted', {
        description: 'The legal instrument has been successfully synchronized with the case registry.',
        icon: <CheckCircle2 className="text-emerald-500" size={18} />,
        className: "rounded-[2rem] border-slate-100 bg-white shadow-premium p-6 font-medium"
      });
      onSuccess();
    } catch (err: any) {
      toast.error(`Vault Error: ${err.message}`);
    } finally {
      setUploading(false);
    }
  };

  const cases: any[] = casesData?.cases ?? [];

  const labelClasses = "text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 flex items-center gap-2 mb-3 ml-1";

  return (
    <div className="max-w-2xl mx-auto w-full">
      <motion.form 
        variants={formContainer}
        initial="hidden"
        animate="show"
        onSubmit={handleSubmit} 
        className="space-y-10 py-4"
      >
        <div className="space-y-10">
          <motion.div variants={formItem} className="space-y-1">
            <Label htmlFor="case" className={labelClasses}>Targeted Case File</Label>
            <Select 
              disabled={!!initialCaseId}
              onValueChange={(val) => setFormData({ ...formData, case_id: val })}
              value={formData.case_id}
            >
              <SelectTrigger className="input-organic">
                <div className="flex items-center gap-3">
                   <Briefcase size={18} strokeWidth={2.5} className="text-slate-300" />
                   <SelectValue placeholder="Select Case Registry" />
                </div>
              </SelectTrigger>
              <SelectContent className="rounded-[1.5rem] border-slate-100 shadow-premium max-h-[400px] p-2 bg-white/90 backdrop-blur-xl">
                {cases.map(c => (
                  <SelectItem key={c.id} value={c.id} className="rounded-xl py-3 px-4 mb-1 focus:bg-slate-50">
                    <div className="flex flex-col">
                      <span className="font-black text-slate-900 tracking-tight uppercase text-[10px]">{c.case_number}</span>
                      <span className="text-[11px] text-slate-400 truncate max-w-[240px] font-bold uppercase tracking-tight mt-1">{c.title}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </motion.div>

          <motion.div variants={formItem} className="space-y-1">
            <Label htmlFor="name" className={labelClasses}>Registry Label</Label>
            <div className="relative group">
              <FileText className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-blue-600 transition-colors" size={18} />
              <Input
                id="name"
                required
                className="input-organic pl-12"
                placeholder="e.g. Affidavit of Service"
                value={formData.name}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
              />
            </div>
          </motion.div>

          <motion.div variants={formItem} className="space-y-1">
            <Label className={labelClasses}>Digital Filing</Label>
            <div 
              className={cn(
                "mt-4 flex justify-center px-10 pt-16 pb-16 border-2 border-dashed rounded-[2.5rem] transition-all duration-700",
                file ? "border-emerald-200 bg-emerald-50/10 shadow-inner" : "border-slate-100 bg-slate-50/30 hover:border-blue-200 hover:bg-white hover:shadow-premium"
              )}
            >
              <AnimatePresence mode="wait">
                {file ? (
                  <motion.div 
                    key="file-ready"
                    initial={{ opacity: 0, scale: 0.95, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: -10 }}
                    className="flex flex-col items-center text-center"
                  >
                    <div className="w-20 h-20 bg-slate-950 text-white rounded-[1.5rem] shadow-2xl mb-6 relative group/icon overflow-hidden flex items-center justify-center">
                      <div className="absolute inset-0 bg-gradient-to-br from-blue-500/20 to-transparent" />
                      <FileCheck size={32} strokeWidth={2.5} className="relative z-10" />
                    </div>
                    <p className="text-lg font-black text-slate-950 truncate max-w-[320px] tracking-tighter uppercase">{file.name}</p>
                    <div className="flex items-center gap-3 mt-3">
                       <Badge className="badge-organic bg-emerald-50 text-emerald-600 border-emerald-100">Ready for Sync</Badge>
                       <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{(file.size / 1024 / 1024).toFixed(2)} MB</span>
                    </div>
                    <Button 
                      type="button" 
                      variant="ghost"
                      onClick={() => setFile(null)} 
                      className="text-rose-500 hover:text-rose-600 hover:bg-rose-50 mt-10 rounded-xl font-black uppercase tracking-widest text-[9px] h-10 px-6 gap-3 border border-transparent hover:border-rose-100 transition-all"
                    >
                      <Trash2 size={14} strokeWidth={3} />
                      Discard Instrument
                    </Button>
                  </motion.div>
                ) : (
                  <motion.div 
                    key="upload-prompt"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="text-center group cursor-pointer w-full"
                  >
                    <div className="w-20 h-20 bg-white rounded-[1.5rem] shadow-sm flex items-center justify-center mx-auto mb-6 border border-slate-100 group-hover:scale-110 group-hover:rotate-3 transition-all duration-500 relative overflow-hidden group-hover:shadow-premium">
                      <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-transparent" />
                      <CloudLightning className="h-10 w-10 text-slate-200 relative z-10 group-hover:text-blue-500 transition-colors" strokeWidth={1.5} />
                    </div>
                    <div className="flex flex-col gap-3">
                      <label className="relative cursor-pointer bg-transparent rounded-md font-black text-slate-900 group-hover:text-blue-600 transition-all text-[11px] uppercase tracking-[0.3em]">
                        <span>Select Legal Instrument</span>
                        <input type="file" className="sr-only" onChange={e => setFile(e.target.files?.[0] || null)} />
                      </label>
                      <p className="text-sm text-slate-400 font-medium tracking-tight">Drop Affidavit PDF or Evidence Media into Vault</p>
                    </div>
                    <div className="mt-10 flex items-center justify-center gap-4">
                       <span className="h-px w-8 bg-slate-100" />
                       <p className="text-[9px] text-slate-300 font-black uppercase tracking-widest">Secure Vault Protocol v4.2</p>
                       <span className="h-px w-8 bg-slate-100" />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </div>

        <motion.div variants={formItem} className="flex flex-col sm:flex-row items-center justify-end gap-6 pt-10 border-t border-slate-100 mt-10">
          <Button 
            type="button" 
            variant="ghost" 
            onClick={onCancel} 
            className="w-full sm:w-auto font-black uppercase text-[10px] tracking-widest"
          >
            Cancel Operation
          </Button>
          <Button 
            type="submit" 
            loading={uploading}
            disabled={!file || !formData.case_id}
            icon={ShieldCheck}
            className="button-organic w-full sm:min-w-[240px]"
          >
            Commit to Registry
          </Button>
        </motion.div>
      </motion.form>
    </div>
  );
}

import { CheckCircle2 } from 'lucide-react';

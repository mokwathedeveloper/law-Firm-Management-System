'use client';
import { useMutation, useQuery } from '@apollo/client';
import { useState } from 'react';
import { UPLOAD_DOCUMENT, GET_CASES } from '@/lib/graphql';
import { Upload, FileCheck, Briefcase, FileText, ShieldCheck, Trash2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';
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
  show: { y: 0, opacity: 1 }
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
        className: "rounded-3xl border-slate-100 bg-white shadow-premium p-6 font-medium"
      });
      onSuccess();
    } catch (err: any) {
      toast.error(`Vault Error: ${err.message}`);
    } finally {
      setUploading(false);
    }
  };

  const cases: any[] = casesData?.cases ?? [];

  const inputClasses = "h-14 rounded-[1.25rem] border-slate-200 bg-white/50 backdrop-blur-sm focus:bg-white focus:ring-4 focus:ring-slate-900/5 focus:border-slate-900 transition-all duration-300 font-semibold placeholder:text-slate-400 placeholder:font-medium shadow-sm";
  const labelClasses = "text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 flex items-center gap-3 mb-3 ml-1";

  return (
    <motion.form 
      variants={formContainer}
      initial="hidden"
      animate="show"
      onSubmit={handleSubmit} 
      className="space-y-10 py-6"
    >
      <div className="space-y-10">
        <motion.div variants={formItem} className="space-y-2">
          <Label htmlFor="case" className={labelClasses}>Targeted Case File</Label>
          <Select 
            disabled={!!initialCaseId}
            onValueChange={(val) => setFormData({ ...formData, case_id: val })}
            value={formData.case_id}
          >
            <SelectTrigger className={inputClasses}>
              <div className="flex items-center gap-3">
                 <Briefcase size={18} strokeWidth={2.5} className="text-slate-400" />
                 <SelectValue placeholder="Select Case Registry" />
              </div>
            </SelectTrigger>
            <SelectContent className="rounded-2xl border-slate-100 shadow-premium max-h-[400px] p-2">
              {cases.map(c => (
                <SelectItem key={c.id} value={c.id} className="rounded-xl py-3 font-semibold mb-1">
                  <div className="flex flex-col">
                    <span className="font-black text-slate-900 tracking-tight uppercase text-xs">{c.case_number}</span>
                    <span className="text-[10px] text-slate-400 truncate max-w-[240px] font-bold">{c.title}</span>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </motion.div>

        <motion.div variants={formItem} className="space-y-2">
          <Label htmlFor="name" className={labelClasses}>Registry Label</Label>
          <Input
            id="name"
            required
            icon={FileText}
            placeholder="e.g. Affidavit of Service"
            value={formData.name}
            onChange={e => setFormData({ ...formData, name: e.target.value })}
          />
        </motion.div>

        <motion.div variants={formItem} className="space-y-2">
          <Label className={labelClasses}>Digital Filing</Label>
          <div 
            className={cn(
              "mt-3 flex justify-center px-10 pt-16 pb-16 border-2 border-dashed rounded-[2.5rem] transition-all duration-700",
              file ? "border-emerald-200 bg-emerald-50/20 shadow-glow" : "border-slate-100 bg-white/40 hover:border-slate-900/10 hover:bg-white hover:shadow-premium"
            )}
          >
            <AnimatePresence mode="wait">
              {file ? (
                <motion.div 
                  key="file-ready"
                  initial={{ opacity: 0, scale: 0.9, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9, y: -10 }}
                  className="flex flex-col items-center text-center"
                >
                  <div className="p-6 bg-slate-950 text-white rounded-[1.5rem] shadow-2xl mb-6 relative group/icon overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-br from-blue-500/20 to-transparent" />
                    <FileCheck size={40} strokeWidth={2.5} className="relative z-10 group-hover/icon:scale-110 transition-transform" />
                  </div>
                  <p className="text-lg font-black text-slate-900 truncate max-w-[320px] tracking-tight">{file.name}</p>
                  <p className="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-600 mt-3 animate-pulse">Ready for Registry Synchronization</p>
                  <Button 
                    type="button" 
                    variant="ghost"
                    size="sm"
                    onClick={() => setFile(null)} 
                    className="text-rose-500 hover:text-rose-600 hover:bg-rose-50 mt-10 rounded-[1.25rem] font-black uppercase tracking-widest text-[9px] h-10 px-6 gap-2 border border-transparent hover:border-rose-100 transition-all"
                  >
                    <Trash2 size={14} strokeWidth={3} />
                    Discard Legal Instrument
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
                  <div className="w-24 h-24 bg-white rounded-[2rem] shadow-premium flex items-center justify-center mx-auto mb-8 border border-slate-100 group-hover:scale-110 group-hover:rotate-6 transition-all duration-500 relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-transparent" />
                    <Upload className="h-12 w-12 text-slate-300 relative z-10 group-hover:text-blue-500 transition-colors" strokeWidth={1.5} />
                  </div>
                  <div className="flex flex-col gap-3">
                    <label className="relative cursor-pointer bg-transparent rounded-md font-black text-slate-900 hover:text-blue-600 transition-all text-[11px] uppercase tracking-[0.25em]">
                      <span>Select Legal Instrument</span>
                      <input type="file" className="sr-only" onChange={e => setFile(e.target.files?.[0] || null)} />
                    </label>
                    <p className="text-sm text-slate-400 font-bold tracking-tight">Drop Affidavit PDF or Evidence Media</p>
                  </div>
                  <p className="text-[9px] text-slate-300 font-black uppercase tracking-[0.3em] mt-8">Secure Vault Limit: 10MB</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>

      <motion.div variants={formItem} className="flex flex-col sm:flex-row items-center justify-end gap-6 pt-10 border-t border-slate-100 mt-12">
        <Button 
          type="button" 
          variant="ghost" 
          onClick={onCancel} 
          className="w-full sm:w-auto h-14 px-10 font-black uppercase text-[10px] tracking-[0.2em]"
        >
          Cancel Operation
        </Button>
        <Button 
          type="submit" 
          loading={uploading}
          disabled={!file || !formData.case_id}
          icon={ShieldCheck}
          className="w-full sm:min-w-[280px] h-14 uppercase tracking-[0.2em] text-[10px]"
        >
          Commit to Registry
        </Button>
      </motion.div>
    </motion.form>
  );
}

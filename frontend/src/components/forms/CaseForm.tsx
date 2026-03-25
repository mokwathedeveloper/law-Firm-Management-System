'use client';
import { useMutation, useQuery } from '@apollo/client';
import { useState } from 'react';
import { CREATE_CASE, GET_CASES, GET_CLIENTS, GET_TEAM_MEMBERS } from '@/lib/graphql';
import { CasePriority, Client, User } from '@/types';
import { Loader2, Briefcase, Hash, User as UserIcon, MapPin, ShieldAlert, Scale, Sparkles, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { cn } from '@/lib/utils';

interface CaseFormProps {
  onSuccess: () => void;
  onCancel: () => void;
}

import { ProfessionalLoader } from '@/components/ui/ProfessionalLoader';
import { ModernFormIcon } from '@/components/ui/ModernFormIcon';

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

export function CaseForm({ onSuccess, onCancel }: CaseFormProps) {
  const { data: clientsData } = useQuery(GET_CLIENTS);
  const { data: teamData } = useQuery(GET_TEAM_MEMBERS);
  const [createCase, { loading: submitting }] = useMutation(CREATE_CASE, {
    refetchQueries: [{ query: GET_CASES }],
    onCompleted: () => {
      toast.success('Matter Registered', {
        description: 'The legal matter has been successfully entered into the registry.',
        icon: <CheckCircle2 className="text-emerald-500" size={18} />,
        className: "rounded-3xl border-slate-100 bg-white shadow-premium p-6 font-medium"
      });
      onSuccess();
    },
    onError: (error) => toast.error(`Registry Error: ${error.message}`),
  });

  const [formData, setFormData] = useState({
    title: '',
    case_number: '',
    client_id: '',
    court: '',
    assigned_lawyer_id: '',
    priority: 'MEDIUM' as CasePriority,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.case_number) return toast.error('Please fill in required fields.');
    
    await createCase({
      variables: {
        input: {
          ...formData,
          client_id: formData.client_id || undefined,
          assigned_lawyer_id: formData.assigned_lawyer_id || undefined,
        },
      },
    });
  };

  const clients: Client[] = clientsData?.clients ?? [];
  const lawyers: User[] = (teamData?.teamMembers ?? []).filter((u: User) => u.role === 'lawyer' || u.role === 'admin');

  const inputClasses = "h-11 rounded-xl border-slate-200 bg-white/50 backdrop-blur-sm focus:bg-white focus:ring-4 focus:ring-slate-900/5 focus:border-slate-900 transition-all duration-300 text-sm font-semibold placeholder:text-slate-400 placeholder:font-medium shadow-sm";
  const labelClasses = "text-[9px] font-black uppercase tracking-[0.2em] text-slate-400 flex items-center gap-2 mb-2 ml-1";

  return (
    <motion.form 
      variants={formContainer}
      initial="hidden"
      animate="show"
      onSubmit={handleSubmit} 
      className="space-y-8 py-4"
    >
      <div className="space-y-8">
        {/* Core Info Group */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <motion.div variants={formItem} className="space-y-1.5">
            <Label htmlFor="title" className={labelClasses}>Matter Title</Label>
            <Input
              id="title"
              required
              icon={Scale}
              placeholder="e.g. Republic vs. John Doe"
              value={formData.title}
              onChange={e => setFormData({ ...formData, title: e.target.value })}
            />
          </motion.div>
          <motion.div variants={formItem} className="space-y-1.5">
            <Label htmlFor="case_number" className={labelClasses}>Registry Number</Label>
            <Input
              id="case_number"
              required
              icon={Hash}
              className="font-mono font-bold uppercase tracking-widest bg-slate-50/50"
              placeholder="e.g. MIL-CIV-123-2024"
              value={formData.case_number}
              onChange={e => setFormData({ ...formData, case_number: e.target.value.toUpperCase() })}
            />
          </motion.div>
        </div>

        {/* Client & Court Group */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <motion.div variants={formItem} className="space-y-1.5">
            <Label htmlFor="client" className={labelClasses}>Client / Petitioner</Label>
            <Select 
              onValueChange={(val) => setFormData({ ...formData, client_id: val })}
              value={formData.client_id}
            >
              <SelectTrigger className={inputClasses}>
                <div className="flex items-center gap-3">
                   <UserIcon size={16} strokeWidth={2.5} className="text-slate-400" />
                   <SelectValue placeholder="Select Client (Optional)" />
                </div>
              </SelectTrigger>
              <SelectContent className="rounded-xl border-slate-100 shadow-premium p-2">
                {clients.map(c => (
                  <SelectItem key={c.id} value={c.id} className="rounded-lg py-2 text-sm font-semibold text-slate-700">
                    {c.full_name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </motion.div>
          <motion.div variants={formItem} className="space-y-1.5">
            <Label htmlFor="court" className={labelClasses}>Court / Jurisdiction</Label>
            <Input
              id="court"
              icon={MapPin}
              placeholder="e.g. Milimani Commercial Court"
              value={formData.court}
              onChange={e => setFormData({ ...formData, court: e.target.value })}
            />
          </motion.div>
        </div>

        {/* Assignment & Priority Group */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <motion.div variants={formItem} className="space-y-1.5">
            <Label htmlFor="lawyer" className={labelClasses}>Lead Counsel</Label>
            <Select 
              onValueChange={(val) => setFormData({ ...formData, assigned_lawyer_id: val })}
              value={formData.assigned_lawyer_id}
            >
              <SelectTrigger className={inputClasses}>
                <div className="flex items-center gap-3">
                   <Briefcase size={16} strokeWidth={2.5} className="text-slate-400" />
                   <SelectValue placeholder="Assign Lead Counsel" />
                </div>
              </SelectTrigger>
              <SelectContent className="rounded-xl border-slate-100 shadow-premium p-2">
                {lawyers.map(l => (
                  <SelectItem key={l.id} value={l.id} className="rounded-lg py-2 text-sm font-semibold text-slate-700">
                    {l.full_name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </motion.div>
          <motion.div variants={formItem} className="space-y-1.5">
            <Label htmlFor="priority" className={labelClasses}>Priority Level</Label>
            <Select 
              onValueChange={(val) => setFormData({ ...formData, priority: val as CasePriority })}
              value={formData.priority}
            >
              <SelectTrigger className={inputClasses}>
                <div className="flex items-center gap-3">
                   <ShieldAlert size={16} strokeWidth={2.5} className="text-slate-400" />
                   <SelectValue placeholder="Select Priority" />
                </div>
              </SelectTrigger>
              <SelectContent className="rounded-xl border-slate-100 shadow-premium p-2">
                <SelectItem value="LOW" className="rounded-lg py-2 text-slate-500 font-black uppercase text-[9px] tracking-widest">Low Priority</SelectItem>
                <SelectItem value="MEDIUM" className="rounded-lg py-2 text-blue-600 font-black uppercase text-[9px] tracking-widest">Medium Priority</SelectItem>
                <SelectItem value="HIGH" className="rounded-lg py-2 text-amber-600 font-black uppercase text-[9px] tracking-widest">High Priority</SelectItem>
                <SelectItem value="URGENT" className="rounded-lg py-2 text-red-600 font-black uppercase text-[9px] tracking-widest">Urgent / Immediate</SelectItem>
              </SelectContent>
            </Select>
          </motion.div>
        </div>
      </div>

      <motion.div variants={formItem} className="flex flex-col sm:flex-row items-center justify-end gap-4 pt-8 border-t border-slate-100 mt-8">
        <Button 
          type="button" 
          variant="ghost" 
          onClick={onCancel} 
          className="w-full sm:w-auto h-11 px-8 font-black uppercase text-[9px] tracking-[0.2em]"
        >
          Discard Changes
        </Button>
        <Button 
          type="submit" 
          loading={submitting}
          icon={Sparkles}
          className="w-full sm:min-w-[240px] h-11 uppercase tracking-[0.2em] text-[9px]"
        >
          Initialize Registration
        </Button>
      </motion.div>
    </motion.form>
  );
}



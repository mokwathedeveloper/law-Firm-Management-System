'use client';
import { useMutation, useQuery } from '@apollo/client';
import { useState } from 'react';
import { CREATE_CASE, GET_CASES, GET_CLIENTS, GET_TEAM_MEMBERS } from '@/lib/graphql';
import { CasePriority, Client, User } from '@/types';
import { Briefcase, Hash, User as UserIcon, MapPin, ShieldAlert, Scale, Sparkles, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { motion } from 'framer-motion';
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

export function CaseForm({ onSuccess, onCancel }: CaseFormProps) {
  const { data: clientsData } = useQuery(GET_CLIENTS);
  const { data: teamData } = useQuery(GET_TEAM_MEMBERS);
  const [createCase, { loading: submitting }] = useMutation(CREATE_CASE, {
    refetchQueries: [{ query: GET_CASES }],
    onCompleted: () => {
      toast.success('Matter Registered', {
        description: 'The legal matter has been successfully entered into the registry.',
        icon: <CheckCircle2 className="text-emerald-500" size={18} />,
        className: "rounded-[2rem] border-slate-100 bg-white shadow-premium p-6 font-medium"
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
          {/* Core Info Group */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <motion.div variants={formItem} className="space-y-1">
              <Label htmlFor="title" className={labelClasses}>Matter Title</Label>
              <div className="relative group">
                <Scale className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-blue-600 transition-colors" size={18} />
                <Input
                  id="title"
                  required
                  placeholder="e.g. Republic vs. John Doe"
                  className="input-organic pl-12"
                  value={formData.title}
                  onChange={e => setFormData({ ...formData, title: e.target.value })}
                />
              </div>
            </motion.div>
            <motion.div variants={formItem} className="space-y-1">
              <Label htmlFor="case_number" className={labelClasses}>Registry Number</Label>
              <div className="relative group">
                <Hash className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-blue-600 transition-colors" size={18} />
                <Input
                  id="case_number"
                  required
                  className="input-organic pl-12 font-mono font-bold uppercase tracking-wider"
                  placeholder="e.g. MIL-CIV-123-2024"
                  value={formData.case_number}
                  onChange={e => setFormData({ ...formData, case_number: e.target.value.toUpperCase() })}
                />
              </div>
            </motion.div>
          </div>

          {/* Client & Court Group */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <motion.div variants={formItem} className="space-y-1">
              <Label htmlFor="client" className={labelClasses}>Client / Petitioner</Label>
              <Select 
                onValueChange={(val) => setFormData({ ...formData, client_id: val })}
                value={formData.client_id}
              >
                <SelectTrigger className="input-organic">
                  <div className="flex items-center gap-3">
                     <UserIcon size={18} strokeWidth={2.5} className="text-slate-300" />
                     <SelectValue placeholder="Select Client (Optional)" />
                  </div>
                </SelectTrigger>
                <SelectContent className="rounded-[1.5rem] border-slate-100 shadow-premium p-2 bg-white/90 backdrop-blur-xl">
                  {clients.map(c => (
                    <SelectItem key={c.id} value={c.id} className="rounded-xl py-3 px-4 text-sm font-black uppercase tracking-tight text-slate-700 focus:bg-slate-50">
                      {c.full_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </motion.div>
            <motion.div variants={formItem} className="space-y-1">
              <Label htmlFor="court" className={labelClasses}>Court / Jurisdiction</Label>
              <div className="relative group">
                <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-blue-600 transition-colors" size={18} />
                <Input
                  id="court"
                  className="input-organic pl-12"
                  placeholder="e.g. Milimani Commercial Court"
                  value={formData.court}
                  onChange={e => setFormData({ ...formData, court: e.target.value })}
                />
              </div>
            </motion.div>
          </div>

          {/* Assignment & Priority Group */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <motion.div variants={formItem} className="space-y-1">
              <Label htmlFor="lawyer" className={labelClasses}>Lead Counsel</Label>
              <Select 
                onValueChange={(val) => setFormData({ ...formData, assigned_lawyer_id: val })}
                value={formData.assigned_lawyer_id}
              >
                <SelectTrigger className="input-organic">
                  <div className="flex items-center gap-3">
                     <Briefcase size={18} strokeWidth={2.5} className="text-slate-300" />
                     <SelectValue placeholder="Assign Lead Counsel" />
                  </div>
                </SelectTrigger>
                <SelectContent className="rounded-[1.5rem] border-slate-100 shadow-premium p-2 bg-white/90 backdrop-blur-xl">
                  {lawyers.map(l => (
                    <SelectItem key={l.id} value={l.id} className="rounded-xl py-3 px-4 text-sm font-black uppercase tracking-tight text-slate-700 focus:bg-slate-50">
                      {l.full_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </motion.div>
            <motion.div variants={formItem} className="space-y-1">
              <Label htmlFor="priority" className={labelClasses}>Priority Level</Label>
              <Select 
                onValueChange={(val) => setFormData({ ...formData, priority: val as CasePriority })}
                value={formData.priority}
              >
                <SelectTrigger className="input-organic">
                  <div className="flex items-center gap-3">
                     <ShieldAlert size={18} strokeWidth={2.5} className="text-slate-300" />
                     <SelectValue placeholder="Select Priority" />
                  </div>
                </SelectTrigger>
                <SelectContent className="rounded-[1.5rem] border-slate-100 shadow-premium p-2 bg-white/90 backdrop-blur-xl">
                  <SelectItem value="LOW" className="rounded-xl py-3 text-slate-500 font-black uppercase text-[10px] tracking-[0.2em] focus:bg-slate-50">Low Priority</SelectItem>
                  <SelectItem value="MEDIUM" className="rounded-xl py-3 text-blue-600 font-black uppercase text-[10px] tracking-[0.2em] focus:bg-blue-50">Medium Priority</SelectItem>
                  <SelectItem value="HIGH" className="rounded-xl py-3 text-amber-600 font-black uppercase text-[10px] tracking-[0.2em] focus:bg-amber-50">High Priority</SelectItem>
                  <SelectItem value="URGENT" className="rounded-xl py-3 text-red-600 font-black uppercase text-[10px] tracking-[0.2em] focus:bg-red-50">Urgent / Immediate</SelectItem>
                </SelectContent>
              </Select>
            </motion.div>
          </div>
        </div>

        <motion.div variants={formItem} className="flex flex-col sm:flex-row items-center justify-end gap-6 pt-10 border-t border-slate-100 mt-10">
          <Button 
            type="button" 
            variant="ghost" 
            onClick={onCancel} 
            className="w-full sm:w-auto font-black uppercase text-[10px] tracking-widest"
          >
            Discard Changes
          </Button>
          <Button 
            type="submit" 
            loading={submitting}
            icon={Sparkles}
            className="button-organic w-full sm:min-w-[240px]"
          >
            Initialize Registration
          </Button>
        </motion.div>
      </motion.form>
    </div>
  );
}

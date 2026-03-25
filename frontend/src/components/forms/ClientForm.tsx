'use client';
import { useMutation } from '@apollo/client';
import { useState } from 'react';
import { CREATE_CLIENT, GET_CLIENTS } from '@/lib/graphql';
import { Mail, Phone, Building2, StickyNote, User as UserIcon, Sparkles, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { ProfessionalLoader } from '@/components/ui/ProfessionalLoader';
import { ModernFormIcon } from '@/components/ui/ModernFormIcon';

interface ClientFormProps {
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
  show: { y: 0, opacity: 1 }
};

export function ClientForm({ onSuccess, onCancel }: ClientFormProps) {
  const [createClient, { loading: submitting }] = useMutation(CREATE_CLIENT, {
    refetchQueries: [{ query: GET_CLIENTS }],
    onCompleted: () => {
      toast.success('Client Registered', {
        description: 'The client has been successfully added to the firm registry.',
        icon: <CheckCircle2 className="text-emerald-500" size={18} />,
        className: "rounded-3xl border-slate-100 bg-white shadow-premium p-6 font-medium"
      });
      onSuccess();
    },
    onError: (error) => toast.error(`Registry Error: ${error.message}`),
  });

  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    phone: '',
    company: '',
    notes: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.full_name) return toast.error('Full name is required.');
    
    await createClient({
      variables: {
        input: {
          ...formData,
          email: formData.email || undefined,
          phone: formData.phone || undefined,
          company: formData.company || undefined,
          notes: formData.notes || undefined,
        },
      },
    });
  };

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
        <motion.div variants={formItem} className="space-y-1.5">
          <Label htmlFor="full_name" className={labelClasses}>Full Name / Primary Contact</Label>
          <Input
            id="full_name"
            required
            icon={UserIcon}
            placeholder="e.g. Jane Doe"
            value={formData.full_name}
            onChange={e => setFormData({ ...formData, full_name: e.target.value })}
          />
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <motion.div variants={formItem} className="space-y-1.5">
            <Label htmlFor="email" className={labelClasses}>Email Address</Label>
            <Input
              id="email"
              type="email"
              icon={Mail}
              placeholder="e.g. jane@example.com"
              value={formData.email}
              onChange={e => setFormData({ ...formData, email: e.target.value })}
            />
          </motion.div>
          <motion.div variants={formItem} className="space-y-1.5">
            <Label htmlFor="phone" className={labelClasses}>Phone Number</Label>
            <Input
              id="phone"
              icon={Phone}
              placeholder="e.g. +254 700 000000"
              value={formData.phone}
              onChange={e => setFormData({ ...formData, phone: e.target.value })}
            />
          </motion.div>
        </div>

        <motion.div variants={formItem} className="space-y-1.5">
          <Label htmlFor="company" className={labelClasses}>Company / Organization</Label>
          <Input
            id="company"
            icon={Building2}
            placeholder="e.g. ABC Corporation"
            value={formData.company}
            onChange={e => setFormData({ ...formData, company: e.target.value })}
          />
        </motion.div>

        <motion.div variants={formItem} className="space-y-1.5">
          <Label htmlFor="notes" className={labelClasses}>Internal Client Notes</Label>
          <div className="relative group w-full">
            <div className="absolute left-4 top-4 text-slate-400 group-focus-within:text-blue-600 transition-colors pointer-events-none">
              <StickyNote size={16} strokeWidth={2.5} />
            </div>
            <textarea
              id="notes"
              className="flex min-h-[120px] w-full rounded-xl border border-slate-200 bg-white/50 backdrop-blur-sm pl-11 pr-6 py-3 text-sm shadow-sm placeholder:text-slate-400 focus:bg-white focus:ring-4 focus:ring-blue-600/5 focus:border-blue-600/20 transition-all duration-300 outline-none resize-none font-semibold"
              placeholder="Add any additional details about the client relationship..."
              value={formData.notes}
              onChange={e => setFormData({ ...formData, notes: e.target.value })}
            />
          </div>
        </motion.div>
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
          Register Client
        </Button>
      </motion.div>
    </motion.form>
  );
}


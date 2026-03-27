'use client';
import { useMutation } from '@apollo/client';
import { useState } from 'react';
import { CREATE_CLIENT, GET_CLIENTS } from '@/lib/graphql';
import { Mail, Phone, Building2, StickyNote, User as UserIcon, Sparkles, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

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
  show: { y: 0, opacity: 1, transition: { type: 'spring', stiffness: 100 } }
};

export function ClientForm({ onSuccess, onCancel }: ClientFormProps) {
  const [createClient, { loading: submitting }] = useMutation(CREATE_CLIENT, {
    refetchQueries: [{ query: GET_CLIENTS }],
    onCompleted: () => {
      toast.success('Client Registered', {
        description: 'The client has been successfully added to the firm registry.',
        icon: <CheckCircle2 className="text-emerald-500" size={18} />,
        className: "rounded-[2rem] border-slate-100 bg-white shadow-premium p-6 font-medium"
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
            <Label htmlFor="full_name" className={labelClasses}>Full Name / Primary Contact</Label>
            <div className="relative group">
              <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-blue-600 transition-colors" size={18} />
              <Input
                id="full_name"
                required
                className="input-organic pl-12"
                placeholder="e.g. Jane Doe"
                value={formData.full_name}
                onChange={e => setFormData({ ...formData, full_name: e.target.value })}
              />
            </div>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <motion.div variants={formItem} className="space-y-1">
              <Label htmlFor="email" className={labelClasses}>Email Address</Label>
              <div className="relative group">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-blue-600 transition-colors" size={18} />
                <Input
                  id="email"
                  type="email"
                  className="input-organic pl-12"
                  placeholder="e.g. jane@example.com"
                  value={formData.email}
                  onChange={e => setFormData({ ...formData, email: e.target.value })}
                />
              </div>
            </motion.div>
            <motion.div variants={formItem} className="space-y-1">
              <Label htmlFor="phone" className={labelClasses}>Phone Number</Label>
              <div className="relative group">
                <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-blue-600 transition-colors" size={18} />
                <Input
                  id="phone"
                  className="input-organic pl-12"
                  placeholder="e.g. +254 700 000000"
                  value={formData.phone}
                  onChange={e => setFormData({ ...formData, phone: e.target.value })}
                />
              </div>
            </motion.div>
          </div>

          <motion.div variants={formItem} className="space-y-1">
            <Label htmlFor="company" className={labelClasses}>Company / Organization</Label>
            <div className="relative group">
              <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-blue-600 transition-colors" size={18} />
              <Input
                id="company"
                className="input-organic pl-12"
                placeholder="e.g. ABC Corporation"
                value={formData.company}
                onChange={e => setFormData({ ...formData, company: e.target.value })}
              />
            </div>
          </motion.div>

          <motion.div variants={formItem} className="space-y-1">
            <Label htmlFor="notes" className={labelClasses}>Internal Client Notes</Label>
            <div className="relative group w-full">
              <div className="absolute left-4 top-4 text-slate-300 group-focus-within:text-blue-600 transition-colors pointer-events-none">
                <StickyNote size={18} strokeWidth={2} />
              </div>
              <textarea
                id="notes"
                className="flex min-h-[140px] w-full rounded-[1.5rem] border border-slate-200/60 bg-white/40 backdrop-blur-md pl-12 pr-6 py-4 text-sm shadow-inner-soft placeholder:text-slate-400 focus:bg-white focus:ring-8 focus:ring-slate-900/5 focus:border-slate-300 transition-all duration-500 outline-none resize-none font-medium text-slate-700"
                placeholder="Add any additional details about the client relationship..."
                value={formData.notes}
                onChange={e => setFormData({ ...formData, notes: e.target.value })}
              />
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
            Discard Changes
          </Button>
          <Button 
            type="submit" 
            loading={submitting}
            icon={Sparkles}
            className="button-organic w-full sm:min-w-[240px]"
          >
            Register Client
          </Button>
        </motion.div>
      </motion.form>
    </div>
  );
}

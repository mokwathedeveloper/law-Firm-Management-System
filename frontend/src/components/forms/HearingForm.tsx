'use client';
import { useMutation, useQuery } from '@apollo/client';
import { useState } from 'react';
import { SCHEDULE_HEARING, GET_UPCOMING_HEARINGS, GET_CASES } from '@/lib/graphql';
import { Case } from '@/types';
import { Calendar, MapPin, Briefcase, Scale, StickyNote, Sparkles, CheckCircle2 } from 'lucide-react';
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
import { ProfessionalLoader } from '@/components/ui/ProfessionalLoader';
import { ModernFormIcon } from '@/components/ui/ModernFormIcon';

interface HearingFormProps {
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

export function HearingForm({ onSuccess, onCancel }: HearingFormProps) {
  const { data: casesData } = useQuery(GET_CASES);
  const [scheduleHearing, { loading: submitting }] = useMutation(SCHEDULE_HEARING, {
    refetchQueries: [{ query: GET_UPCOMING_HEARINGS }],
    onCompleted: () => {
      toast.success('Hearing Scheduled', {
        description: 'The judicial session has been successfully added to the calendar.',
        icon: <CheckCircle2 className="text-emerald-500" size={18} />,
        className: "rounded-3xl border-slate-100 bg-white shadow-premium p-6 font-medium"
      });
      onSuccess();
    },
    onError: (error) => toast.error(`Scheduling Error: ${error.message}`),
  });

  const [formData, setFormData] = useState({
    case_id: '',
    title: '',
    court: '',
    scheduled_at: '',
    notes: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.case_id || !formData.title || !formData.scheduled_at) {
      return toast.error('Please fill in all required fields.');
    }

    const scheduledDate = new Date(formData.scheduled_at);
    const now = new Date();
    
    if (scheduledDate.getTime() < now.getTime() - 300000) {
      return toast.error('Cannot schedule a hearing in the past.');
    }

    await scheduleHearing({
      variables: {
        input: {
          ...formData,
          scheduled_at: scheduledDate.toISOString(),
        },
      },
    });
  };

  const cases: Case[] = casesData?.cases ?? [];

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
          <Label htmlFor="case" className={labelClasses}>Related Case Matter</Label>
          <Select 
            onValueChange={(val) => {
              const selectedCase = cases.find(c => c.id === val);
              setFormData({ 
                ...formData, 
                case_id: val,
                court: selectedCase?.court || formData.court 
              });
            }}
            value={formData.case_id}
          >
            <SelectTrigger className={inputClasses}>
              <div className="flex items-center gap-3">
                 <Briefcase size={18} strokeWidth={2.5} className="text-slate-400" />
                 <SelectValue placeholder="Select Case Matter" />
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
          <Label htmlFor="title" className={labelClasses}>Hearing Title / Purpose</Label>
          <Input
            id="title"
            required
            icon={Scale}
            placeholder="e.g. Mention, Submissions, Ruling"
            value={formData.title}
            onChange={e => setFormData({ ...formData, title: e.target.value })}
          />
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          <motion.div variants={formItem} className="space-y-2">
            <Label htmlFor="court" className={labelClasses}>Court / Registry</Label>
            <Input
              id="court"
              required
              icon={MapPin}
              placeholder="e.g. Milimani Court 4"
              value={formData.court}
              onChange={e => setFormData({ ...formData, court: e.target.value })}
            />
          </motion.div>
          <motion.div variants={formItem} className="space-y-2">
            <Label htmlFor="scheduled_at" className={labelClasses}>Date & Time</Label>
            <Input
              id="scheduled_at"
              required
              type="datetime-local"
              icon={Calendar}
              value={formData.scheduled_at}
              onChange={e => setFormData({ ...formData, scheduled_at: e.target.value })}
              className="font-bold uppercase tracking-widest"
            />
          </motion.div>
        </div>

        <motion.div variants={formItem} className="space-y-2">
          <Label htmlFor="notes" className={labelClasses}>Administrative Notes</Label>
          <div className="relative group w-full">
            <div className="absolute left-4 top-5 text-slate-400 group-focus-within:text-blue-600 transition-colors pointer-events-none">
              <StickyNote size={18} strokeWidth={2.5} />
            </div>
            <textarea
              id="notes"
              className="flex min-h-[140px] w-full rounded-[1.5rem] border border-slate-200 bg-white/50 backdrop-blur-sm pl-12 pr-6 py-4 text-base shadow-sm placeholder:text-slate-400 focus:bg-white focus:ring-4 focus:ring-blue-600/5 focus:border-blue-600/20 transition-all duration-300 outline-none resize-none font-semibold"
              placeholder="Add any specific instructions for the hearing..."
              value={formData.notes}
              onChange={e => setFormData({ ...formData, notes: e.target.value })}
            />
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
          Discard Changes
        </Button>
        <Button 
          type="submit" 
          loading={submitting}
          icon={Sparkles}
          className="w-full sm:min-w-[280px] h-14 uppercase tracking-[0.2em] text-[10px]"
        >
          Schedule Session
        </Button>
      </motion.div>
    </motion.form>
  );
}


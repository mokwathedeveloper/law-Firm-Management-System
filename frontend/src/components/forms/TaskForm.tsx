'use client';
import { useMutation, useQuery } from '@apollo/client';
import { useState } from 'react';
import { ASSIGN_TASK, GET_TASKS, GET_CASES, GET_TEAM_MEMBERS } from '@/lib/graphql';
import { CasePriority, TaskType, User } from '@/types';
import { Calendar, Briefcase, User as UserIcon, ShieldAlert, AlignLeft, ListTodo, Sparkles, CheckCircle2 } from 'lucide-react';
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

interface TaskFormProps {
  onSuccess: () => void;
  onCancel: () => void;
  initialCaseId?: string;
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

export function TaskForm({ onSuccess, onCancel, initialCaseId }: TaskFormProps) {
  const { data: casesData } = useQuery(GET_CASES);
  const { data: teamData } = useQuery(GET_TEAM_MEMBERS);
  const [assignTask, { loading: submitting }] = useMutation(ASSIGN_TASK, {
    refetchQueries: [{ query: GET_TASKS }],
    onCompleted: () => {
      toast.success('Task Assigned', {
        description: 'The task has been successfully added to the docket.',
        icon: <CheckCircle2 className="text-emerald-500" size={18} />,
        className: "rounded-3xl border-slate-100 bg-white shadow-premium p-6 font-medium"
      });
      onSuccess();
    },
    onError: (error) => toast.error(`Docket Error: ${error.message}`),
  });

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    case_id: initialCaseId || '',
    assignee_id: '',
    priority: 'MEDIUM' as CasePriority,
    type: 'GENERAL' as TaskType,
    due_date: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.assignee_id) return toast.error('Required fields missing.');
    
    await assignTask({
      variables: {
        input: {
          ...formData,
          due_date: formData.due_date ? new Date(formData.due_date).toISOString() : undefined,
        },
      },
    });
  };

  const cases: any[] = casesData?.cases ?? [];
  const members: User[] = teamData?.teamMembers ?? [];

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
          <Label htmlFor="title" className={labelClasses}>Task Description</Label>
          <Input
            id="title"
            required
            icon={ListTodo}
            placeholder="e.g. Draft Statement of Defence"
            value={formData.title}
            onChange={e => setFormData({ ...formData, title: e.target.value })}
          />
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <motion.div variants={formItem} className="space-y-1.5">
            <Label htmlFor="case" className={labelClasses}>Case Matter</Label>
            <Select 
              disabled={!!initialCaseId}
              onValueChange={(val) => setFormData({ ...formData, case_id: val })}
              value={formData.case_id}
            >
              <SelectTrigger className={inputClasses}>
                <div className="flex items-center gap-3">
                   <Briefcase size={16} strokeWidth={2.5} className="text-slate-400" />
                   <SelectValue placeholder="Select Related Matter" />
                </div>
              </SelectTrigger>
              <SelectContent className="rounded-xl border-slate-100 shadow-premium max-h-[400px] p-2">
                {cases.map(c => (
                  <SelectItem key={c.id} value={c.id} className="rounded-lg py-2 font-semibold mb-1">
                    <div className="flex flex-col">
                      <span className="font-black text-slate-900 tracking-tight uppercase text-[11px]">{c.case_number}</span>
                      <span className="text-[9px] text-slate-400 truncate max-w-[240px] font-bold">{c.title}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </motion.div>
          <motion.div variants={formItem} className="space-y-1.5">
            <Label htmlFor="type" className={labelClasses}>Work Category</Label>
            <Select 
              onValueChange={(val) => setFormData({ ...formData, type: val as TaskType })}
              value={formData.type}
            >
              <SelectTrigger className={inputClasses}>
                <div className="flex items-center gap-3">
                   <ShieldAlert size={16} strokeWidth={2.5} className="text-slate-400" />
                   <SelectValue placeholder="Task Type" />
                </div>
              </SelectTrigger>
              <SelectContent className="rounded-xl border-slate-100 shadow-premium p-2">
                <SelectItem value="GENERAL" className="rounded-lg py-2 text-sm font-semibold mb-1">General Administrative</SelectItem>
                <SelectItem value="FILING" className="rounded-lg py-2 text-sm font-semibold mb-1">Registry Filing</SelectItem>
                <SelectItem value="DRAFTING" className="rounded-lg py-2 text-sm font-semibold mb-1">Document Drafting</SelectItem>
                <SelectItem value="COURT_ATTENDANCE" className="rounded-lg py-2 text-sm font-semibold mb-1">Court Attendance</SelectItem>
                <SelectItem value="DOCUMENT_SERVICE" className="rounded-lg py-2 text-sm font-semibold mb-1">Service of Process</SelectItem>
                <SelectItem value="CLIENT_MEETING" className="rounded-lg py-2 text-sm font-semibold mb-1">Client Consultation</SelectItem>
              </SelectContent>
            </Select>
          </motion.div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <motion.div variants={formItem} className="space-y-1.5">
            <Label htmlFor="assignee" className={labelClasses}>Lead Assignee</Label>
            <Select 
              onValueChange={(val) => setFormData({ ...formData, assignee_id: val })}
              value={formData.assignee_id}
            >
              <SelectTrigger className={inputClasses}>
                <div className="flex items-center gap-3">
                   <UserIcon size={16} strokeWidth={2.5} className="text-slate-400" />
                   <SelectValue placeholder="Select Team Member" />
                </div>
              </SelectTrigger>
              <SelectContent className="rounded-xl border-slate-100 shadow-premium p-2">
                {members.map(m => (
                  <SelectItem key={m.id} value={m.id} className="rounded-lg py-2 text-sm font-semibold mb-1">
                    <div className="flex items-center gap-2">
                       <span className="text-slate-900">{m.full_name}</span>
                       <span className="text-[8px] font-black uppercase tracking-widest text-slate-400">({m.role.replace('_', ' ')})</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </motion.div>
          <motion.div variants={formItem} className="space-y-1.5">
            <Label htmlFor="priority" className={labelClasses}>Urgency Level</Label>
            <Select 
              onValueChange={(val) => setFormData({ ...formData, priority: val as CasePriority })}
              value={formData.priority}
            >
              <SelectTrigger className={inputClasses}>
                <div className="flex items-center gap-3">
                   <ShieldAlert size={16} strokeWidth={2.5} className="text-slate-400" />
                   <SelectValue placeholder="Priority" />
                </div>
              </SelectTrigger>
              <SelectContent className="rounded-xl border-slate-100 shadow-premium p-2">
                <SelectItem value="LOW" className="rounded-lg py-2 text-slate-500 font-black uppercase text-[9px] tracking-widest">Low Priority</SelectItem>
                <SelectItem value="MEDIUM" className="rounded-lg py-2 text-blue-600 font-black uppercase text-[9px] tracking-widest">Normal Priority</SelectItem>
                <SelectItem value="HIGH" className="rounded-lg py-2 text-amber-600 font-black uppercase text-[9px] tracking-widest">High Priority</SelectItem>
                <SelectItem value="URGENT" className="rounded-lg py-2 text-red-600 font-black uppercase text-[9px] tracking-widest">Urgent / Immediate</SelectItem>
              </SelectContent>
            </Select>
          </motion.div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <motion.div variants={formItem} className="space-y-1.5">
            <Label htmlFor="due_date" className={labelClasses}>Final Deadline</Label>
            <Input
              id="due_date"
              type="date"
              icon={Calendar}
              value={formData.due_date}
              onChange={e => setFormData({ ...formData, due_date: e.target.value })}
              className="font-bold uppercase tracking-widest"
            />
          </motion.div>
        </div>

        <motion.div variants={formItem} className="space-y-1.5">
          <Label htmlFor="description" className={labelClasses}>Assignment Instructions</Label>
          <div className="relative group w-full">
            <div className="absolute left-4 top-4 text-slate-400 group-focus-within:text-blue-600 transition-colors pointer-events-none">
              <AlignLeft size={16} strokeWidth={2.5} />
            </div>
            <textarea
              id="description"
              className="flex min-h-[120px] w-full rounded-xl border border-slate-200 bg-white/50 backdrop-blur-sm pl-11 pr-6 py-3 text-sm shadow-sm placeholder:text-slate-400 focus:bg-white focus:ring-4 focus:ring-blue-600/5 focus:border-blue-600/20 transition-all duration-300 outline-none resize-none font-semibold"
              placeholder="Provide specific instructions or details for the assignee..."
              value={formData.description}
              onChange={e => setFormData({ ...formData, description: e.target.value })}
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
          Assign Docket
        </Button>
      </motion.div>
    </motion.form>
  );
}


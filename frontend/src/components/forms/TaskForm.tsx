'use client';
import { useMutation, useQuery } from '@apollo/client';
import { useState } from 'react';
import { ASSIGN_TASK, GET_TASKS, GET_CASES, GET_TEAM_MEMBERS } from '@/lib/graphql';
import { CasePriority, TaskType, User } from '@/types';
import { Calendar, Briefcase, User as UserIcon, ShieldAlert, AlignLeft, ListTodo, Sparkles, CheckCircle2, Clock } from 'lucide-react';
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
  show: { y: 0, opacity: 1, transition: { type: 'spring', stiffness: 100 } }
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
        className: "rounded-[2rem] border-slate-100 bg-white shadow-premium p-6 font-medium"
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
            <Label htmlFor="title" className={labelClasses}>Task Description</Label>
            <div className="relative group">
              <ListTodo className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-blue-600 transition-colors" size={18} />
              <Input
                id="title"
                required
                className="input-organic pl-12"
                placeholder="e.g. Draft Statement of Defence"
                value={formData.title}
                onChange={e => setFormData({ ...formData, title: e.target.value })}
              />
            </div>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <motion.div variants={formItem} className="space-y-1">
              <Label htmlFor="case" className={labelClasses}>Case Matter</Label>
              <Select 
                disabled={!!initialCaseId}
                onValueChange={(val) => setFormData({ ...formData, case_id: val })}
                value={formData.case_id}
              >
                <SelectTrigger className="input-organic">
                  <div className="flex items-center gap-3">
                     <Briefcase size={18} strokeWidth={2.5} className="text-slate-300" />
                     <SelectValue placeholder="Select Related Matter" />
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
              <Label htmlFor="type" className={labelClasses}>Work Category</Label>
              <Select 
                onValueChange={(val) => setFormData({ ...formData, type: val as TaskType })}
                value={formData.type}
              >
                <SelectTrigger className="input-organic">
                  <div className="flex items-center gap-3">
                     <ShieldAlert size={18} strokeWidth={2.5} className="text-slate-300" />
                     <SelectValue placeholder="Task Type" />
                  </div>
                </SelectTrigger>
                <SelectContent className="rounded-[1.5rem] border-slate-100 shadow-premium p-2 bg-white/90 backdrop-blur-xl">
                  <SelectItem value="GENERAL" className="rounded-xl py-3 px-4 mb-1 text-sm font-black uppercase tracking-tight text-slate-700 focus:bg-slate-50">General Administrative</SelectItem>
                  <SelectItem value="FILING" className="rounded-xl py-3 px-4 mb-1 text-sm font-black uppercase tracking-tight text-slate-700 focus:bg-slate-50">Registry Filing</SelectItem>
                  <SelectItem value="DRAFTING" className="rounded-xl py-3 px-4 mb-1 text-sm font-black uppercase tracking-tight text-slate-700 focus:bg-slate-50">Document Drafting</SelectItem>
                  <SelectItem value="COURT_ATTENDANCE" className="rounded-xl py-3 px-4 mb-1 text-sm font-black uppercase tracking-tight text-slate-700 focus:bg-slate-50">Court Attendance</SelectItem>
                  <SelectItem value="DOCUMENT_SERVICE" className="rounded-xl py-3 px-4 mb-1 text-sm font-black uppercase tracking-tight text-slate-700 focus:bg-slate-50">Service of Process</SelectItem>
                  <SelectItem value="CLIENT_MEETING" className="rounded-xl py-3 px-4 mb-1 text-sm font-black uppercase tracking-tight text-slate-700 focus:bg-slate-50">Client Consultation</SelectItem>
                </SelectContent>
              </Select>
            </motion.div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <motion.div variants={formItem} className="space-y-1">
              <Label htmlFor="assignee" className={labelClasses}>Lead Assignee</Label>
              <Select 
                onValueChange={(val) => setFormData({ ...formData, assignee_id: val })}
                value={formData.assignee_id}
              >
                <SelectTrigger className="input-organic">
                  <div className="flex items-center gap-3">
                     <UserIcon size={18} strokeWidth={2.5} className="text-slate-300" />
                     <SelectValue placeholder="Select Team Member" />
                  </div>
                </SelectTrigger>
                <SelectContent className="rounded-[1.5rem] border-slate-100 shadow-premium p-2 bg-white/90 backdrop-blur-xl">
                  {members.map(m => (
                    <SelectItem key={m.id} value={m.id} className="rounded-xl py-3 px-4 mb-1 text-sm font-black uppercase tracking-tight text-slate-700 focus:bg-slate-50">
                      <div className="flex items-center gap-2">
                         <span className="text-slate-900">{m.full_name}</span>
                         <span className="text-[9px] font-black uppercase tracking-widest text-slate-400 opacity-50">({m.role.replace('_', ' ')})</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </motion.div>
            <motion.div variants={formItem} className="space-y-1">
              <Label htmlFor="priority" className={labelClasses}>Urgency Level</Label>
              <Select 
                onValueChange={(val) => setFormData({ ...formData, priority: val as CasePriority })}
                value={formData.priority}
              >
                <SelectTrigger className="input-organic">
                  <div className="flex items-center gap-3">
                     <ShieldAlert size={18} strokeWidth={2.5} className="text-slate-300" />
                     <SelectValue placeholder="Priority" />
                  </div>
                </SelectTrigger>
                <SelectContent className="rounded-[1.5rem] border-slate-100 shadow-premium p-2 bg-white/90 backdrop-blur-xl">
                  <SelectItem value="LOW" className="rounded-xl py-3 px-4 mb-1 text-slate-500 font-black uppercase text-[10px] tracking-[0.2em] focus:bg-slate-50">Low Priority</SelectItem>
                  <SelectItem value="MEDIUM" className="rounded-xl py-3 px-4 mb-1 text-blue-600 font-black uppercase text-[10px] tracking-[0.2em] focus:bg-blue-50">Normal Priority</SelectItem>
                  <SelectItem value="HIGH" className="rounded-xl py-3 px-4 mb-1 text-amber-600 font-black uppercase text-[10px] tracking-[0.2em] focus:bg-amber-50">High Priority</SelectItem>
                  <SelectItem value="URGENT" className="rounded-xl py-3 px-4 mb-1 text-red-600 font-black uppercase text-[10px] tracking-[0.2em] focus:bg-red-50">Urgent / Immediate</SelectItem>
                </SelectContent>
              </Select>
            </motion.div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <motion.div variants={formItem} className="space-y-1">
              <Label htmlFor="due_date" className={labelClasses}>Final Deadline</Label>
              <div className="relative group">
                <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-blue-600 transition-colors" size={18} />
                <Input
                  id="due_date"
                  type="date"
                  value={formData.due_date}
                  onChange={e => setFormData({ ...formData, due_date: e.target.value })}
                  className="input-organic pl-12 font-black uppercase tracking-widest"
                />
              </div>
            </motion.div>
          </div>

          <motion.div variants={formItem} className="space-y-1">
            <Label htmlFor="description" className={labelClasses}>Assignment Instructions</Label>
            <div className="relative group w-full">
              <div className="absolute left-4 top-4 text-slate-300 group-focus-within:text-blue-600 transition-colors pointer-events-none">
                <AlignLeft size={18} strokeWidth={2} />
              </div>
              <textarea
                id="description"
                className="flex min-h-[140px] w-full rounded-[1.5rem] border border-slate-200/60 bg-white/40 backdrop-blur-md pl-12 pr-6 py-4 text-sm shadow-inner-soft placeholder:text-slate-400 focus:bg-white focus:ring-8 focus:ring-slate-900/5 focus:border-slate-300 transition-all duration-500 outline-none resize-none font-medium text-slate-700"
                placeholder="Provide specific instructions or details for the assignee..."
                value={formData.description}
                onChange={e => setFormData({ ...formData, description: e.target.value })}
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
            Assign Docket
          </Button>
        </motion.div>
      </motion.form>
    </div>
  );
}

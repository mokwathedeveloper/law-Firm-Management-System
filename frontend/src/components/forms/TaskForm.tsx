'use client';
import { useMutation, useQuery } from '@apollo/client';
import { useState } from 'react';
import { ASSIGN_TASK, GET_TASKS, GET_CASES, GET_TEAM_MEMBERS } from '@/lib/graphql';
import { CasePriority, TaskType, User } from '@/types';
import { Loader2, Calendar, ClipboardCheck, Briefcase, User as UserIcon, ShieldAlert, AlignLeft, ListTodo } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";

interface TaskFormProps {
  onSuccess: () => void;
  onCancel: () => void;
  initialCaseId?: string;
}

export function TaskForm({ onSuccess, onCancel, initialCaseId }: TaskFormProps) {
  const { data: casesData } = useQuery(GET_CASES);
  const { data: teamData } = useQuery(GET_TEAM_MEMBERS);
  const [assignTask, { loading: submitting }] = useMutation(ASSIGN_TASK, {
    refetchQueries: [{ query: GET_TASKS }],
    onCompleted: () => {
      toast.success('Task assigned successfully');
      onSuccess();
    },
    onError: (error) => toast.error(`Error: ${error.message}`),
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

  return (
    <form onSubmit={handleSubmit} className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="space-y-2.5">
        <Label htmlFor="title" className="text-xs font-bold uppercase tracking-widest text-slate-500 flex items-center gap-2">
          <ListTodo size={14} className="text-accent" /> Task Description
        </Label>
        <Input
          id="title"
          required
          className="h-11 bg-slate-50/50 border-slate-200 focus:bg-white transition-all"
          placeholder="e.g. Draft Statement of Defence"
          value={formData.title}
          onChange={e => setFormData({ ...formData, title: e.target.value })}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-2.5">
          <Label htmlFor="case" className="text-xs font-bold uppercase tracking-widest text-slate-500 flex items-center gap-2">
            <Briefcase size={14} className="text-accent" /> Related Case Matter
          </Label>
          <Select 
            disabled={!!initialCaseId}
            onValueChange={(val) => setFormData({ ...formData, case_id: val })}
            value={formData.case_id}
          >
            <SelectTrigger className="h-11 bg-slate-50/50 border-slate-200 focus:bg-white transition-all">
              <SelectValue placeholder="Select Case" />
            </SelectTrigger>
            <SelectContent>
              {cases.map(c => (
                <SelectItem key={c.id} value={c.id}>{c.case_number} - {c.title}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2.5">
          <Label htmlFor="type" className="text-xs font-bold uppercase tracking-widest text-slate-500 flex items-center gap-2">
            <ShieldAlert size={14} className="text-accent" /> Work Category
          </Label>
          <Select 
            onValueChange={(val) => setFormData({ ...formData, type: val as TaskType })}
            value={formData.type}
          >
            <SelectTrigger className="h-11 bg-slate-50/50 border-slate-200 focus:bg-white transition-all">
              <SelectValue placeholder="Task Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="GENERAL">General Administrative</SelectItem>
              <SelectItem value="FILING">Registry Filing</SelectItem>
              <SelectItem value="DRAFTING">Document Drafting</SelectItem>
              <SelectItem value="COURT_ATTENDANCE">Court Attendance</SelectItem>
              <SelectItem value="DOCUMENT_SERVICE">Service of Process</SelectItem>
              <SelectItem value="CLIENT_MEETING">Client Consultation</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-2.5">
          <Label htmlFor="assignee" className="text-xs font-bold uppercase tracking-widest text-slate-500 flex items-center gap-2">
            <UserIcon size={14} className="text-accent" /> Assignee
          </Label>
          <Select 
            onValueChange={(val) => setFormData({ ...formData, assignee_id: val })}
            value={formData.assignee_id}
          >
            <SelectTrigger className="h-11 bg-slate-50/50 border-slate-200 focus:bg-white transition-all">
              <SelectValue placeholder="Select Team Member" />
            </SelectTrigger>
            <SelectContent>
              {members.map(m => (
                <SelectItem key={m.id} value={m.id}>{m.full_name} ({m.role.replace('_', ' ')})</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2.5">
          <Label htmlFor="priority" className="text-xs font-bold uppercase tracking-widest text-slate-500 flex items-center gap-2">
            <ShieldAlert size={14} className="text-accent" /> Urgency
          </Label>
          <Select 
            onValueChange={(val) => setFormData({ ...formData, priority: val as CasePriority })}
            value={formData.priority}
          >
            <SelectTrigger className="h-11 bg-slate-50/50 border-slate-200 focus:bg-white transition-all">
              <SelectValue placeholder="Priority" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="LOW">Low Priority</SelectItem>
              <SelectItem value="MEDIUM">Normal Priority</SelectItem>
              <SelectItem value="HIGH">High Priority</SelectItem>
              <SelectItem value="URGENT">Urgent / Immediate</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-2.5">
        <Label htmlFor="due_date" className="text-xs font-bold uppercase tracking-widest text-slate-500 flex items-center gap-2">
          <Calendar size={14} className="text-accent" /> Final Deadline
        </Label>
        <Input
          id="due_date"
          type="date"
          className="h-11 bg-slate-50/50 border-slate-200 focus:bg-white transition-all"
          value={formData.due_date}
          onChange={e => setFormData({ ...formData, due_date: e.target.value })}
        />
      </div>

      <div className="space-y-2.5">
        <Label htmlFor="description" className="text-xs font-bold uppercase tracking-widest text-slate-500 flex items-center gap-2">
          <AlignLeft size={14} className="text-accent" /> Assignment Instructions
        </Label>
        <textarea
          id="description"
          className="input min-h-[120px] py-3 bg-slate-50/50 border-slate-200 focus:bg-white transition-all resize-none text-sm"
          placeholder="Provide specific instructions or details for the assignee..."
          value={formData.description}
          onChange={e => setFormData({ ...formData, description: e.target.value })}
        />
      </div>

      <div className="flex items-center justify-end gap-4 pt-8 border-t border-slate-100 mt-10">
        <Button type="button" variant="ghost" onClick={onCancel} className="font-bold text-slate-500">
          Cancel
        </Button>
        <Button type="submit" disabled={submitting} className="min-w-[180px] h-11 shadow-xl bg-accent text-primary-foreground font-black uppercase tracking-widest text-[10px] hover:shadow-accent/20 transition-all active:scale-95">
          {submitting ? (
            <><Loader2 size={18} className="animate-spin mr-2" /> Assigning...</>
          ) : (
            <><ClipboardCheck size={16} className="mr-2" /> Confirm Assignment</>
          )}
        </Button>
      </div>
    </form>
  );
}

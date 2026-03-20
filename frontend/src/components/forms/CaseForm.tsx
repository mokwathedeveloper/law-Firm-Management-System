'use client';
import { useMutation, useQuery } from '@apollo/client';
import { useState } from 'react';
import { CREATE_CASE, GET_CASES, GET_CLIENTS, GET_TEAM_MEMBERS } from '@/lib/graphql';
import { CasePriority, Client, User } from '@/types';
import { Loader2, Briefcase, Hash, User as UserIcon, MapPin, ShieldAlert, Scale } from 'lucide-react';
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

interface CaseFormProps {
  onSuccess: () => void;
  onCancel: () => void;
}

export function CaseForm({ onSuccess, onCancel }: CaseFormProps) {
  const { data: clientsData } = useQuery(GET_CLIENTS);
  const { data: teamData } = useQuery(GET_TEAM_MEMBERS);
  const [createCase, { loading: submitting }] = useMutation(CREATE_CASE, {
    refetchQueries: [{ query: GET_CASES }],
    onCompleted: () => {
      toast.success('Case matter registered successfully');
      onSuccess();
    },
    onError: (error) => toast.error(`Error: ${error.message}`),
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

  return (
    <form onSubmit={handleSubmit} className="space-y-6 animate-fade-in">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <Label htmlFor="title" className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2 px-1">
            <Scale size={12} className="text-accent" /> Matter Title
          </Label>
          <Input
            id="title"
            required
            placeholder="e.g. Republic vs. John Doe"
            value={formData.title}
            onChange={e => setFormData({ ...formData, title: e.target.value })}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="case_number" className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2 px-1">
            <Hash size={12} className="text-accent" /> Registry Number
          </Label>
          <Input
            id="case_number"
            required
            className="font-mono font-bold uppercase placeholder:normal-case"
            placeholder="e.g. MIL-CIV-123-2024"
            value={formData.case_number}
            onChange={e => setFormData({ ...formData, case_number: e.target.value.toUpperCase() })}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <Label htmlFor="client" className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2 px-1">
            <UserIcon size={12} className="text-accent" /> Client / Petitioner
          </Label>
          <Select 
            onValueChange={(val) => setFormData({ ...formData, client_id: val })}
            value={formData.client_id}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select Client (Optional)" />
            </SelectTrigger>
            <SelectContent>
              {clients.map(c => (
                <SelectItem key={c.id} value={c.id}>{c.full_name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="court" className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2 px-1">
            <MapPin size={12} className="text-accent" /> Court / Jurisdiction
          </Label>
          <Input
            id="court"
            placeholder="e.g. Milimani Commercial Court"
            value={formData.court}
            onChange={e => setFormData({ ...formData, court: e.target.value })}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <Label htmlFor="lawyer" className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2 px-1">
            <Briefcase size={12} className="text-accent" /> Assigned Lead Counsel
          </Label>
          <Select 
            onValueChange={(val) => setFormData({ ...formData, assigned_lawyer_id: val })}
            value={formData.assigned_lawyer_id}
          >
            <SelectTrigger>
              <SelectValue placeholder="Assign Lead Counsel" />
            </SelectTrigger>
            <SelectContent>
              {lawyers.map(l => (
                <SelectItem key={l.id} value={l.id}>{l.full_name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="priority" className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2 px-1">
            <ShieldAlert size={12} className="text-accent" /> Priority Level
          </Label>
          <Select 
            onValueChange={(val) => setFormData({ ...formData, priority: val as CasePriority })}
            value={formData.priority}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select Priority" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="LOW">Low Priority</SelectItem>
              <SelectItem value="MEDIUM">Medium Priority</SelectItem>
              <SelectItem value="HIGH">High Priority</SelectItem>
              <SelectItem value="URGENT">Urgent / Immediate</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="flex flex-col-reverse sm:flex-row items-center justify-end gap-3 pt-6 border-t border-slate-100 mt-8">
        <Button type="button" variant="ghost" onClick={onCancel} className="w-full sm:w-auto font-bold text-slate-500 hover:text-slate-900">
          Cancel
        </Button>
        <Button type="submit" disabled={submitting} variant="accent" className="w-full sm:min-w-[200px] h-11 text-xs uppercase tracking-widest font-black">
          {submitting ? (
            <><Loader2 size={16} className="animate-spin mr-2" /> Initializing...</>
          ) : (
            <><Briefcase size={16} className="mr-2" /> Open Case Registry</>
          )}
        </Button>
      </div>
    </form>
  );
}

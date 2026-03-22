'use client';
import { useMutation, useQuery } from '@apollo/client';
import { useState } from 'react';
import { SCHEDULE_HEARING, GET_UPCOMING_HEARINGS, GET_CASES } from '@/lib/graphql';
import { Case } from '@/types';
import { Loader2, Calendar, MapPin, Briefcase, Scale, StickyNote } from 'lucide-react';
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

interface HearingFormProps {
  onSuccess: () => void;
  onCancel: () => void;
}

export function HearingForm({ onSuccess, onCancel }: HearingFormProps) {
  const { data: casesData } = useQuery(GET_CASES);
  const [scheduleHearing, { loading: submitting }] = useMutation(SCHEDULE_HEARING, {
    refetchQueries: [{ query: GET_UPCOMING_HEARINGS }],
    onCompleted: () => {
      toast.success('Hearing scheduled successfully');
      onSuccess();
    },
    onError: (error) => toast.error(`Error: ${error.message}`),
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
    
    // Allow for a 5-minute grace period for clock skew
    if (scheduledDate.getTime() < now.getTime() - 300000) {
      return toast.error('Cannot schedule a hearing in the past. Please select a future date and time.');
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

  return (
    <form onSubmit={handleSubmit} className="space-y-6 animate-fade-in">
      <div className="space-y-2">
        <Label htmlFor="case" className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2 px-1">
          <Briefcase size={12} className="text-accent" /> Related Case Matter
        </Label>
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
          <SelectTrigger>
            <SelectValue placeholder="Select Case Matter" />
          </SelectTrigger>
          <SelectContent>
            {cases.map(c => (
              <SelectItem key={c.id} value={c.id}>{c.case_number} - {c.title}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="title" className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2 px-1">
          <Scale size={12} className="text-accent" /> Hearing Title / Purpose
        </Label>
        <Input
          id="title"
          required
          placeholder="e.g. Mention, Submissions, Ruling"
          value={formData.title}
          onChange={e => setFormData({ ...formData, title: e.target.value })}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <Label htmlFor="court" className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2 px-1">
            <MapPin size={12} className="text-accent" /> Court / Registry
          </Label>
          <Input
            id="court"
            required
            placeholder="e.g. Milimani Court 4"
            value={formData.court}
            onChange={e => setFormData({ ...formData, court: e.target.value })}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="scheduled_at" className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2 px-1">
            <Calendar size={12} className="text-accent" /> Date & Time
          </Label>
          <Input
            id="scheduled_at"
            required
            type="datetime-local"
            value={formData.scheduled_at}
            onChange={e => setFormData({ ...formData, scheduled_at: e.target.value })}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="notes" className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2 px-1">
          <StickyNote size={12} className="text-accent" /> Notes (Optional)
        </Label>
        <textarea
          id="notes"
          className="flex min-h-[100px] w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm shadow-sm placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent/10 focus-visible:border-accent disabled:cursor-not-allowed disabled:opacity-50 transition-all duration-200 resize-none font-medium"
          placeholder="Add any specific instructions for the hearing..."
          value={formData.notes}
          onChange={e => setFormData({ ...formData, notes: e.target.value })}
        />
      </div>

      <div className="flex flex-col-reverse sm:flex-row items-center justify-end gap-3 pt-6 border-t border-slate-100 mt-8">
        <Button type="button" variant="ghost" onClick={onCancel} className="w-full sm:w-auto font-bold text-slate-500">
          Cancel
        </Button>
        <Button type="submit" disabled={submitting} variant="accent" className="w-full sm:min-w-[200px] h-11 text-xs uppercase tracking-widest font-black">
          {submitting ? (
            <><Loader2 size={16} className="animate-spin mr-2" /> Processing...</>
          ) : (
            <><Calendar size={16} className="mr-2" /> Schedule Hearing</>
          )}
        </Button>
      </div>
    </form>
  );
}

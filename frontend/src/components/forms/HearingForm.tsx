'use client';
import { useMutation, useQuery } from '@apollo/client';
import { useState } from 'react';
import { SCHEDULE_HEARING, GET_UPCOMING_HEARINGS, GET_CASES } from '@/lib/graphql';
import { Case } from '@/types';
import { Loader2, Calendar, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';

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
    await scheduleHearing({
      variables: {
        input: {
          ...formData,
          scheduled_at: new Date(formData.scheduled_at).toISOString(),
        },
      },
    });
  };

  const cases: Case[] = casesData?.cases ?? [];

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="case">Related Case</Label>
        <select
          id="case"
          required
          className="input appearance-none bg-background transition-all"
          value={formData.case_id}
          onChange={e => {
            const selectedCase = cases.find(c => c.id === e.target.value);
            setFormData({ 
              ...formData, 
              case_id: e.target.value,
              court: selectedCase?.court || formData.court 
            });
          }}
        >
          <option value="">Select Case</option>
          {cases.map(c => (
            <option key={c.id} value={c.id}>{c.case_number} - {c.title}</option>
          ))}
        </select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="title">Hearing Title / Purpose</Label>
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
          <Label htmlFor="court">Court / Registry</Label>
          <div className="relative">
            <Input
              id="court"
              required
              className="pl-10"
              placeholder="e.g. Milimani Court 4"
              value={formData.court}
              onChange={e => setFormData({ ...formData, court: e.target.value })}
            />
            <MapPin size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="scheduled_at">Schedule Date & Time</Label>
          <div className="relative">
            <Input
              id="scheduled_at"
              required
              type="datetime-local"
              className="pl-10"
              value={formData.scheduled_at}
              onChange={e => setFormData({ ...formData, scheduled_at: e.target.value })}
            />
            <Calendar size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="notes">Notes (Optional)</Label>
        <textarea
          id="notes"
          className="input min-h-[100px] py-3 bg-background resize-none"
          placeholder="Add any specific instructions for the hearing..."
          value={formData.notes}
          onChange={e => setFormData({ ...formData, notes: e.target.value })}
        />
      </div>

      <div className="flex items-center justify-end gap-3 pt-6 border-t mt-8">
        <Button type="button" variant="ghost" onClick={onCancel}>Cancel</Button>
        <Button type="submit" disabled={submitting} className="min-w-[160px] shadow-lg bg-accent text-primary-foreground">
          {submitting ? <Loader2 size={18} className="animate-spin mr-2" /> : <Calendar size={16} className="mr-2" />}
          Schedule Hearing
        </Button>
      </div>
    </form>
  );
}

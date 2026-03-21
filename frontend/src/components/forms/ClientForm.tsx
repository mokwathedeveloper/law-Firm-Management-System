'use client';
import { useMutation } from '@apollo/client';
import { useState } from 'react';
import { CREATE_CLIENT, GET_CLIENTS } from '@/lib/graphql';
import { Loader2, UserPlus, Mail, Phone, Building2, StickyNote, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';

interface ClientFormProps {
  onSuccess: () => void;
  onCancel: () => void;
}

export function ClientForm({ onSuccess, onCancel }: ClientFormProps) {
  const [createClient, { loading: submitting }] = useMutation(CREATE_CLIENT, {
    refetchQueries: [{ query: GET_CLIENTS }],
    onCompleted: () => {
      toast.success('Client registered successfully');
      onSuccess();
    },
    onError: (error) => toast.error(`Error: ${error.message}`),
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

  return (
    <form onSubmit={handleSubmit} className="space-y-6 animate-fade-in">
      <div className="space-y-2">
        <Label htmlFor="full_name" className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2 px-1">
          <User size={12} className="text-accent" /> Full Name / Primary Contact
        </Label>
        <Input
          id="full_name"
          required
          placeholder="e.g. Jane Doe"
          value={formData.full_name}
          onChange={e => setFormData({ ...formData, full_name: e.target.value })}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <Label htmlFor="email" className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2 px-1">
            <Mail size={12} className="text-accent" /> Email Address
          </Label>
          <Input
            id="email"
            type="email"
            placeholder="e.g. jane@example.com"
            value={formData.email}
            onChange={e => setFormData({ ...formData, email: e.target.value })}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="phone" className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2 px-1">
            <Phone size={12} className="text-accent" /> Phone Number
          </Label>
          <Input
            id="phone"
            placeholder="e.g. +254 700 000000"
            value={formData.phone}
            onChange={e => setFormData({ ...formData, phone: e.target.value })}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="company" className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2 px-1">
          <Building2 size={12} className="text-accent" /> Company / Organization
        </Label>
        <Input
          id="company"
          placeholder="e.g. ABC Corporation"
          value={formData.company}
          onChange={e => setFormData({ ...formData, company: e.target.value })}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="notes" className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2 px-1">
          <StickyNote size={12} className="text-accent" /> Internal Client Notes
        </Label>
        <textarea
          id="notes"
          className="flex min-h-[100px] w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm shadow-sm placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent/10 focus-visible:border-accent disabled:cursor-not-allowed disabled:opacity-50 transition-all duration-200 resize-none font-medium"
          placeholder="Add any additional details about the client relationship..."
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
            <><UserPlus size={16} className="mr-2" /> Register Client</>
          )}
        </Button>
      </div>
    </form>
  );
}

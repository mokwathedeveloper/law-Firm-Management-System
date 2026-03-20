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
    <form onSubmit={handleSubmit} className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="space-y-2.5">
        <Label htmlFor="full_name" className="text-xs font-bold uppercase tracking-widest text-slate-500 flex items-center gap-2">
          <User size={14} className="text-accent" /> Full Name / Primary Contact
        </Label>
        <Input
          id="full_name"
          required
          className="h-11 bg-slate-50/50 border-slate-200 focus:bg-white transition-all"
          placeholder="e.g. Jane Doe"
          value={formData.full_name}
          onChange={e => setFormData({ ...formData, full_name: e.target.value })}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-2.5">
          <Label htmlFor="email" className="text-xs font-bold uppercase tracking-widest text-slate-500 flex items-center gap-2">
            <Mail size={14} className="text-accent" /> Email Address
          </Label>
          <Input
            id="email"
            type="email"
            className="h-11 bg-slate-50/50 border-slate-200 focus:bg-white transition-all"
            placeholder="e.g. jane@example.com"
            value={formData.email}
            onChange={e => setFormData({ ...formData, email: e.target.value })}
          />
        </div>
        <div className="space-y-2.5">
          <Label htmlFor="phone" className="text-xs font-bold uppercase tracking-widest text-slate-500 flex items-center gap-2">
            <Phone size={14} className="text-accent" /> Phone Number
          </Label>
          <Input
            id="phone"
            className="h-11 bg-slate-50/50 border-slate-200 focus:bg-white transition-all"
            placeholder="e.g. +254 700 000000"
            value={formData.phone}
            onChange={e => setFormData({ ...formData, phone: e.target.value })}
          />
        </div>
      </div>

      <div className="space-y-2.5">
        <Label htmlFor="company" className="text-xs font-bold uppercase tracking-widest text-slate-500 flex items-center gap-2">
          <Building2 size={14} className="text-accent" /> Company / Organization
        </Label>
        <Input
          id="company"
          className="h-11 bg-slate-50/50 border-slate-200 focus:bg-white transition-all"
          placeholder="e.g. ABC Corporation"
          value={formData.company}
          onChange={e => setFormData({ ...formData, company: e.target.value })}
        />
      </div>

      <div className="space-y-2.5">
        <Label htmlFor="notes" className="text-xs font-bold uppercase tracking-widest text-slate-500 flex items-center gap-2">
          <StickyNote size={14} className="text-accent" /> Internal Client Notes
        </Label>
        <textarea
          id="notes"
          className="input min-h-[120px] py-3 bg-slate-50/50 border-slate-200 focus:bg-white transition-all resize-none text-sm"
          placeholder="Add any additional details about the client relationship or specific preferences..."
          value={formData.notes}
          onChange={e => setFormData({ ...formData, notes: e.target.value })}
        />
      </div>

      <div className="flex items-center justify-end gap-4 pt-8 border-t border-slate-100 mt-10">
        <Button type="button" variant="ghost" onClick={onCancel} className="font-bold text-slate-500">
          Cancel
        </Button>
        <Button type="submit" disabled={submitting} className="min-w-[180px] h-11 shadow-xl bg-accent text-primary-foreground font-black uppercase tracking-widest text-[10px] hover:shadow-accent/20 transition-all active:scale-95">
          {submitting ? (
            <><Loader2 size={18} className="animate-spin mr-2" /> Processing...</>
          ) : (
            <><UserPlus size={16} className="mr-2" /> Register Client</>
          )}
        </Button>
      </div>
    </form>
  );
}

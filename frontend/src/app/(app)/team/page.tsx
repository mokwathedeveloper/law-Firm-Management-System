'use client';
import { useQuery, useMutation } from '@apollo/client';
import { GET_TEAM_MEMBERS, UPDATE_USER_ROLE, CREATE_USER } from '@/lib/graphql';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { ALL_ROLES, ROLE_META, Role } from '@/types';
import { Users, Mail, Calendar, UserPlus, Shield, ExternalLink, MoreVertical, Loader2, User as UserIcon, Lock, CheckCircle2, Sparkles } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface Member {
  id: string;
  email: string;
  full_name?: string;
  role: Role;
  avatar_url?: string;
  created_at: string;
}

function getInitials(name?: string, email?: string) {
  if (name) return name.split(' ').map(p => p[0]).join('').slice(0, 2).toUpperCase();
  return (email ?? '?')[0].toUpperCase();
}

import { PageHeader } from '@/components/shared/PageHeader';

export default function TeamPage() {
  const { user, can } = useCurrentUser();
  const { data, loading } = useQuery<{ teamMembers: Member[] }>(GET_TEAM_MEMBERS);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    password: '',
    role: 'lawyer' as Role,
    password_reset_required: true,
  });

  const [createUser, { loading: creating }] = useMutation(CREATE_USER, {
    refetchQueries: [{ query: GET_TEAM_MEMBERS }],
    onCompleted: () => {
      toast.success('Member Onboarded', {
        description: 'New firm personnel has been successfully added to the registry.',
        icon: <CheckCircle2 className="text-emerald-500" size={18} />,
        className: "rounded-3xl border-slate-100 bg-white shadow-premium p-6 font-medium"
      });
      setIsModalOpen(false);
      setFormData({ full_name: '', email: '', password: '', role: 'lawyer', password_reset_required: true });
    },
    onError: (err) => toast.error(`Registry Error: ${err.message}`),
  });

  const [updateRole] = useMutation(UPDATE_USER_ROLE, {
    refetchQueries: [{ query: GET_TEAM_MEMBERS }],
    onCompleted: () => toast.success('Security Clearance Updated'),
    onError: () => toast.error('Access modification failed'),
  });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    await createUser({ variables: { input: formData } });
  };

  const canManage = can('team:manage');
  const members = data?.teamMembers ?? [];

  return (
    <div className="space-y-16 max-w-[1600px] mx-auto pb-24 px-6 sm:px-10 lg:px-12">
      <PageHeader 
        title="Personnel Registry"
        subtitle="Firm Administration"
        description="Manage security clearance, assignment roles, and system access for all firm personnel."
        icon={Users}
        actions={
          canManage && (
            <Button 
              onClick={() => setIsModalOpen(true)}
              className="rounded-[1.5rem] bg-slate-950 h-14 px-8 shadow-2xl shadow-slate-200 hover:shadow-premium-hover hover:-translate-y-1 active:translate-y-0 transition-all font-black uppercase tracking-widest text-[10px] gap-3"
            >
              <UserPlus size={18} strokeWidth={3} />
              Onboard Personnel
            </Button>
          )
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">

        {loading ? (
          Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-64 rounded-3xl bg-slate-100/50 animate-pulse border border-slate-100" />
          ))
        ) : (
          members.map(member => (
            <div key={member.id} className="group relative bg-white rounded-[2rem] border border-slate-200/60 shadow-sm hover:shadow-premium transition-all duration-300 overflow-hidden flex flex-col">
              <div className="p-6 pb-4">
                <div className="flex items-start justify-between mb-6">
                  <div className="flex items-center gap-4">
                    {member.avatar_url ? (
                      <img src={member.avatar_url} alt="" className="w-14 h-14 rounded-2xl object-cover ring-4 ring-slate-50 shadow-sm" />
                    ) : (
                      <div className="w-14 h-14 rounded-2xl bg-slate-900 text-blue-600 flex items-center justify-center text-lg font-black shadow-lg">
                        {getInitials(member.full_name, member.email)}
                      </div>
                    )}
                    <div className="min-w-0 pt-1">
                      <p className="text-base font-black text-slate-900 truncate leading-tight">
                        {member.full_name || member.email.split('@')[0]}
                      </p>
                      <p className="text-xs text-slate-400 flex items-center gap-1.5 mt-1 truncate font-medium">
                        <Mail size={12} className="text-blue-600/60" />
                        {member.email}
                      </p>
                    </div>
                  </div>
                  <button className="p-2 text-slate-300 hover:text-slate-900 hover:bg-slate-50 rounded-xl transition-all">
                    <MoreVertical size={18} />
                  </button>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between px-1">
                    <span className="text-[9px] font-black text-slate-300 uppercase tracking-[0.2em]">Assignment Role</span>
                    <span className="text-[10px] text-slate-400 flex items-center gap-1.5 font-bold">
                      <Calendar size={12} className="text-blue-600/40" /> Joined {format(new Date(member.created_at), 'MMM yyyy')}
                    </span>
                  </div>
                  
                  {canManage && member.id !== user?.id ? (
                    <Select
                      value={member.role}
                      onValueChange={val =>
                        updateRole({ variables: { input: { user_id: member.id, role: val } } })
                      }
                    >
                      <SelectTrigger className="h-11 bg-slate-50/50 border-slate-100 hover:bg-white hover:border-slate-200 transition-all font-bold text-xs rounded-xl">
                        <div className="flex items-center gap-2">
                          <Shield size={14} className="text-blue-600" />
                          <SelectValue />
                        </div>
                      </SelectTrigger>
                      <SelectContent>
                        {(ALL_ROLES as readonly string[]).map(r => (
                          <SelectItem key={r} value={r} className="text-xs font-bold">{ROLE_META[r as Role].label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  ) : (
                    <div className={cn(
                      'px-4 py-3 rounded-xl flex items-center gap-2.5 border border-transparent shadow-sm',
                      ROLE_META[member.role].color.includes('bg-slate-900') ? 'bg-slate-900 text-white' : 'bg-slate-50 text-slate-900 border-slate-100'
                    )}>
                      <Shield size={14} className="text-blue-600" />
                      <span className="text-xs font-black uppercase tracking-widest">{ROLE_META[member.role].label}</span>
                      {member.id === user?.id && <span className="ml-auto text-[8px] font-black uppercase tracking-widest bg-accent/20 text-blue-600 px-1.5 py-0.5 rounded-md">YOU</span>}
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-auto px-6 py-4 bg-slate-50/50 border-t border-slate-100 flex items-center justify-between group-hover:bg-slate-50 transition-colors">
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider italic truncate max-w-[200px]">
                  {ROLE_META[member.role].description}
                </span>
                <button className="text-blue-600 hover:text-slate-900 transition-colors">
                  <ExternalLink size={16} />
                </button>
              </div>
            </div>
          ))
        )}

        {!loading && members.length === 0 && (
          <div className="col-span-full py-24 text-center bg-slate-50/50 rounded-[3rem] border-2 border-dashed border-slate-200">
            <div className="w-20 h-20 bg-white rounded-3xl shadow-premium flex items-center justify-center mx-auto mb-6">
              <Users size={40} className="text-slate-200" />
            </div>
            <h3 className="text-xl font-black text-slate-900">Directory is Empty</h3>
            <p className="text-sm text-slate-500 mt-2 max-w-xs mx-auto font-medium">Start building your legal firm by adding partners, lawyers, and staff members.</p>
            {canManage && <Button onClick={() => setIsModalOpen(true)} variant="accent" className="mt-8 px-8 shadow-xl">Register First Member</Button>}
          </div>
        )}
      </div>

      {/* Add Member Modal */}
      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title="Personnel Onboarding"
        description="Initialize a new internal account for legal staff or firm administrators."
        size="lg"
      >
        <form onSubmit={handleCreate} className="space-y-10 pt-6">
          <div className="space-y-2">
            <Label htmlFor="full_name" className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Legal Full Name</Label>
            <Input
              id="full_name"
              required
              icon={UserIcon}
              placeholder="e.g. Adv. John Doe"
              value={formData.full_name}
              onChange={e => setFormData({ ...formData, full_name: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Professional Email</Label>
              <Input
                id="email"
                type="email"
                required
                icon={Mail}
                placeholder="name@firm.com"
                value={formData.email}
                onChange={e => setFormData({ ...formData, email: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="role" className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">System Role</Label>
              <Select 
                value={formData.role} 
                onValueChange={val => setFormData({ ...formData, role: val as Role })}
              >
                <SelectTrigger className="h-14 rounded-2xl border-slate-200 bg-white/50 backdrop-blur-sm">
                  <div className="flex items-center gap-3">
                    <Shield size={18} strokeWidth={2.5} className="text-slate-400" />
                    <SelectValue />
                  </div>
                </SelectTrigger>
                <SelectContent className="rounded-2xl border-slate-100 shadow-premium p-2">
                  {(ALL_ROLES as readonly string[]).filter(r => r !== 'super_admin').map(r => (
                    <SelectItem key={r} value={r} className="rounded-xl py-3 font-semibold text-slate-700">
                      {ROLE_META[r as Role].label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-4">
            <Label htmlFor="password" title="Initial security key for the user" className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1 flex items-center gap-2">
              Initial Security Key
            </Label>
            <Input
              id="password"
              type="password"
              required
              icon={Lock}
              placeholder="Minimum 6 characters"
              value={formData.password}
              onChange={e => setFormData({ ...formData, password: e.target.value })}
            />
            
            <div 
              className="flex items-center gap-4 p-4 rounded-2xl bg-slate-50/50 border border-slate-100 cursor-pointer group hover:bg-white hover:border-blue-600/20 transition-all duration-300"
              onClick={() => setFormData({ ...formData, password_reset_required: !formData.password_reset_required })}
            >
              <div className={cn(
                "w-10 h-6 rounded-full transition-all flex items-center px-1 shrink-0",
                formData.password_reset_required ? "bg-slate-900" : "bg-slate-200"
              )}>
                <div className={cn(
                  "w-4 h-4 bg-white rounded-full shadow-sm transition-all duration-300 transform",
                  formData.password_reset_required ? "translate-x-4" : "translate-x-0"
                )} />
              </div>
              <div className="flex flex-col">
                <p className="text-xs font-black text-slate-900 leading-tight">Force Security Key Rotation</p>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tight mt-0.5">Mandate password change on first login</p>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-6 pt-10 border-t border-slate-100 mt-12">
            <Button type="button" variant="ghost" onClick={() => setIsModalOpen(false)} className="font-black uppercase text-[10px] tracking-widest">
              Cancel Operation
            </Button>
            <Button 
              type="submit" 
              loading={creating} 
              icon={Sparkles}
              className="min-w-[240px] uppercase tracking-widest text-[10px]"
            >
              Register Personnel
            </Button>
          </div>
        </form>
      </Modal>

    </div>
  );
}

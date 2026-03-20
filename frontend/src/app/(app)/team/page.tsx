'use client';
import { useQuery, useMutation } from '@apollo/client';
import { GET_TEAM_MEMBERS, UPDATE_USER_ROLE } from '@/lib/graphql';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { ALL_ROLES, ROLE_META, Role } from '@/types';
import { Users, Mail, Calendar, UserPlus, Shield, ExternalLink, MoreVertical } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

interface Member {
  id: string;
  email: string;
  full_name?: string;
  role: Role;
  avatar_url?: string;
  created_at: string;
}

function initials(name?: string, email?: string) {
  if (name) return name.split(' ').map(p => p[0]).join('').slice(0, 2).toUpperCase();
  return (email ?? '?')[0].toUpperCase();
}

export default function TeamPage() {
  const { user, can } = useCurrentUser();
  const { data, loading } = useQuery<{ teamMembers: Member[] }>(GET_TEAM_MEMBERS);
  const [updateRole] = useMutation(UPDATE_USER_ROLE, {
    refetchQueries: [{ query: GET_TEAM_MEMBERS }],
    onCompleted: () => toast.success('Role updated successfully'),
    onError: () => toast.error('Failed to update role'),
  });

  const canManage = can('team:manage');

  const copyInvite = () => {
    const link = `${window.location.origin}/register?tenant_id=${user?.tenant_id}`;
    navigator.clipboard.writeText(link);
    toast.success('Invite link copied to clipboard!');
  };

  const members = data?.teamMembers ?? [];

  return (
    <div className="space-y-6 max-w-[1200px] animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-primary tracking-tight">Firm Directory</h1>
          <p className="text-sm text-slate-500 mt-0.5">Manage your legal team and system access levels.</p>
        </div>
        
        {canManage && (
          <button 
            onClick={copyInvite}
            className="btn-primary flex items-center gap-2 shadow-md"
          >
            <UserPlus size={16} />
            Invite Member
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {loading ? (
          Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="card h-48 animate-pulse bg-slate-100/50" />
          ))
        ) : (
          members.map(member => (
            <div key={member.id} className="card group hover:shadow-elevated transition-all duration-200 flex flex-col justify-between overflow-hidden p-0 border-none shadow-md">
              <div className="p-5">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-4">
                    {member.avatar_url ? (
                      <img src={member.avatar_url} alt="" className="w-12 h-12 rounded-full object-cover ring-2 ring-slate-100" />
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-primary text-white flex items-center justify-center text-sm font-bold shadow-inner">
                        {initials(member.full_name, member.email)}
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-primary truncate leading-tight">
                        {member.full_name || member.email.split('@')[0]}
                      </p>
                      <p className="text-[11px] text-slate-400 flex items-center gap-1 mt-1 truncate">
                        <Mail size={10} />
                        {member.email}
                      </p>
                    </div>
                  </div>
                  <button className="text-slate-300 hover:text-slate-600 transition-colors">
                    <MoreVertical size={16} />
                  </button>
                </div>

                <div className="mt-6 flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">System Role</span>
                    <span className="text-[10px] text-slate-400 flex items-center gap-1 font-medium">
                      <Calendar size={10} /> Joined {format(new Date(member.created_at), 'MMM yyyy')}
                    </span>
                  </div>
                  
                  {canManage && member.id !== user?.id ? (
                    <div className="relative mt-1">
                      <Shield className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                      <select
                        value={member.role}
                        onChange={e =>
                          updateRole({ variables: { input: { user_id: member.id, role: e.target.value } } })
                        }
                        className="input pl-9 py-2 text-xs font-bold appearance-none bg-slate-50 border-transparent focus:bg-white focus:border-slate-200"
                      >
                        {(ALL_ROLES as readonly string[]).map(r => (
                          <option key={r} value={r}>{ROLE_META[r as Role].label}</option>
                        ))}
                      </select>
                    </div>
                  ) : (
                    <div className={cn(
                      'mt-1 px-3 py-2 rounded-lg flex items-center gap-2 border',
                      ROLE_META[member.role].color.replace('bg-', 'bg-').replace('text-', 'text-')
                    )}>
                      <Shield size={14} />
                      <span className="text-xs font-bold">{ROLE_META[member.role].label}</span>
                      {member.id === user?.id && <span className="ml-auto text-[8px] font-black uppercase tracking-tighter opacity-60">(YOU)</span>}
                    </div>
                  )}
                </div>
              </div>

              <div className="px-5 py-3 bg-slate-50/50 border-t flex items-center justify-between group-hover:bg-slate-50 transition-colors">
                <span className="text-[10px] text-slate-500 font-medium italic truncate">
                  {ROLE_META[member.role].description}
                </span>
                <button className="text-accent hover:text-amber-600">
                  <ExternalLink size={14} />
                </button>
              </div>
            </div>
          ))
        )}

        {!loading && members.length === 0 && (
          <div className="col-span-full py-20 text-center card border-dashed bg-slate-50/50">
            <Users size={48} className="mx-auto mb-4 text-slate-300" />
            <h3 className="text-lg font-bold text-slate-700">No team members yet</h3>
            <p className="text-sm text-slate-500 mt-1 max-w-xs mx-auto">Start building your legal firm by inviting partners, lawyers, and staff.</p>
            <button onClick={copyInvite} className="mt-6 btn-primary mx-auto">Generate Invite Link</button>
          </div>
        )}
      </div>
    </div>
  );
}

'use client';
import { useState, useEffect } from 'react';
import { useQuery, useMutation } from '@apollo/client';
import { GET_ME, UPDATE_PROFILE } from '@/lib/graphql';
import { RoleBadge } from '@/components/ui/badge';
import { Role, ROLE_META } from '@/types';
import { CheckCircle, UserCircle, Building, Settings as SettingsIcon, Globe, Shield } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

interface Me {
  id: string;
  email: string;
  full_name?: string;
  role: Role;
  avatar_url?: string;
}

export default function SettingsPage() {
  const { data, loading } = useQuery<{ me: Me }>(GET_ME);
  const [updateProfile, { loading: saving }] = useMutation(UPDATE_PROFILE, {
    refetchQueries: [{ query: GET_ME }],
  });

  const [fullName, setFullName] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');

  useEffect(() => {
    if (data?.me) {
      setFullName(data.me.full_name ?? '');
      setAvatarUrl(data.me.avatar_url ?? '');
    }
  }, [data]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    try {
      await updateProfile({ variables: { input: { full_name: fullName, avatar_url: avatarUrl || undefined } } });
      toast.success('Profile updated successfully');
    } catch {
      toast.error('Failed to update profile');
    }
  }

  const me = data?.me;

  return (
    <div className="space-y-6 max-w-[800px] animate-fade-in">
      <div>
        <h1 className="text-xl font-bold text-primary tracking-tight flex items-center gap-2">
          <SettingsIcon size={24} className="text-accent" /> Preferences & Settings
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">Manage your personal profile and system preferences.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-6">
          {/* Profile Section */}
          <div className="card shadow-elevated border-none p-6">
            <h3 className="text-sm font-bold text-slate-700 uppercase tracking-widest mb-6 flex items-center gap-2 border-b pb-3">
              <UserCircle size={16} className="text-slate-400" /> Personal Profile
            </h3>

            {loading ? (
              <div className="animate-pulse space-y-4">
                <div className="flex gap-4 items-center">
                  <div className="w-16 h-16 bg-slate-100 rounded-full" />
                  <div className="space-y-2">
                    <div className="h-4 w-32 bg-slate-100 rounded" />
                    <div className="h-3 w-24 bg-slate-100 rounded" />
                  </div>
                </div>
                <div className="h-10 bg-slate-100 rounded mt-4" />
                <div className="h-10 bg-slate-100 rounded" />
              </div>
            ) : (
              <form onSubmit={handleSave} className="space-y-5">
                <div className="flex items-center gap-5 bg-slate-50/50 p-4 rounded-xl border border-slate-100">
                  {avatarUrl ? (
                    <img src={avatarUrl} alt="" className="w-16 h-16 rounded-full object-cover shadow-md ring-2 ring-white" />
                  ) : (
                    <div className="w-16 h-16 rounded-full bg-primary text-white flex items-center justify-center text-xl font-bold shadow-md ring-2 ring-white">
                      {(fullName || me?.email || '?')[0].toUpperCase()}
                    </div>
                  )}
                  <div>
                    <p className="text-base font-bold text-primary tracking-tight">{me?.full_name || 'Set your name'}</p>
                    <p className="text-xs text-slate-500 font-medium">{me?.email}</p>
                    <div className="mt-2">
                      {me && (
                        <span className={cn(
                          'px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-widest',
                          ROLE_META[me.role].color.replace('bg-', 'bg-').replace('text-', 'text-').replace('600', '100').replace('700', '100')
                        )}>
                          {ROLE_META[me.role].label}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Full Legal Name</label>
                    <input
                      className="input font-medium"
                      value={fullName}
                      onChange={e => setFullName(e.target.value)}
                      placeholder="e.g. Jane Doe"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Profile Picture URL</label>
                    <input
                      className="input font-mono text-xs"
                      value={avatarUrl}
                      onChange={e => setAvatarUrl(e.target.value)}
                      placeholder="https://example.com/avatar.jpg"
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <button type="submit" disabled={saving} className="btn-primary min-w-[140px]">
                    {saving ? 'Saving...' : 'Save Profile'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>

        <div className="space-y-6">
          {/* Workspace Settings */}
          <div className="card shadow-md border-none p-6 bg-slate-50/50">
            <h3 className="text-sm font-bold text-slate-700 uppercase tracking-widest mb-4 flex items-center gap-2">
              <Building size={16} className="text-slate-400" /> Firm Workspace
            </h3>
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Firm Name</label>
                <input className="input bg-white shadow-sm" defaultValue="LexDesk Legal" disabled />
                <p className="text-[9px] text-slate-400">Only firm admins can change this.</p>
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest flex items-center gap-1">
                  <Globe size={10} /> Timezone
                </label>
                <select className="input appearance-none bg-white shadow-sm text-xs font-medium">
                  <option>Africa/Nairobi (EAT)</option>
                  <option>UTC (GMT+0)</option>
                </select>
              </div>
            </div>
          </div>

          <div className="card shadow-md border-none p-5 bg-amber-50 border-amber-100">
            <h3 className="text-xs font-bold text-amber-800 uppercase tracking-widest mb-2 flex items-center gap-2">
              <Shield size={14} /> Security
            </h3>
            <p className="text-[10px] text-amber-700 mb-3 leading-relaxed font-medium">
              Your account is secured with role-based access control. Contact your Managing Partner to request permission changes.
            </p>
            <button className="text-[10px] font-bold uppercase tracking-widest text-amber-600 hover:text-amber-800 transition-colors">
              View Audit Logs
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

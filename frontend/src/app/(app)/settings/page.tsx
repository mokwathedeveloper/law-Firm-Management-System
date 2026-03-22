'use client';
import { useState, useEffect } from 'react';
import { useQuery, useMutation } from '@apollo/client';
import { GET_ME, UPDATE_PROFILE, DELETE_ACCOUNT } from '@/lib/graphql';
import { RoleBadge } from '@/components/ui/badge';
import { Role, ROLE_META } from '@/types';
import { 
  CheckCircle, 
  UserCircle, 
  Building, 
  Settings as SettingsIcon, 
  Globe, 
  Shield, 
  Camera, 
  Fingerprint, 
  Mail,
  Bell,
  Activity,
  ShieldCheck,
  Building2,
  ExternalLink,
  ChevronRight,
  ShieldAlert,
  Trash2,
  AlertTriangle,
  X
} from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';

interface Me {
  id: string;
  email: string;
  full_name?: string;
  role: Role;
  avatar_url?: string;
}

export default function SettingsPage() {
  const router = useRouter();
  const { data, loading } = useQuery<{ me: Me }>(GET_ME);
  const [updateProfile, { loading: saving }] = useMutation(UPDATE_PROFILE, {
    refetchQueries: [{ query: GET_ME }],
  });

  const [deleteAccount, { loading: deleting }] = useMutation(DELETE_ACCOUNT);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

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
      toast.success('Your profile identity has been updated.');
    } catch {
      toast.error('Identity update failed. Please try again.');
    }
  }

  async function handleDeleteAccount() {
    try {
      const { data: deleteData } = await deleteAccount();
      if (deleteData?.deleteAccount) {
        toast.success('Account permanently deleted. Signing out...');
        await supabase.auth.signOut();
        router.push('/login');
      }
    } catch (err: any) {
      toast.error(err.message || 'Failed to delete account');
      setShowDeleteConfirm(false);
    }
  }

  const me = data?.me;

  return (
    <div className="space-y-8 animate-fade-in max-w-[1400px] mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-3">
            <SettingsIcon size={24} className="text-accent" /> System Preferences
          </h1>
          <p className="text-slate-500 text-sm mt-1 font-medium">Configure your professional identity and workspace behavior.</p>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant="outline" className="gap-1.5 px-3 py-1 border-slate-100 bg-white text-[10px] font-black uppercase tracking-widest shadow-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            Authenticated
          </Badge>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Main Settings Area */}
        <div className="lg:col-span-8 space-y-8">
          <Card className="border-none shadow-premium bg-white rounded-[2.5rem] overflow-hidden">
            <div className="p-8 border-b border-slate-50 flex items-center justify-between">
              <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2">
                <UserCircle size={14} className="text-accent" /> Professional Identity
              </h3>
              <Badge variant="outline" className="text-[9px] font-black uppercase border-slate-100">Profile Data</Badge>
            </div>

            <CardContent className="p-8">
              {loading ? (
                <div className="space-y-8 animate-pulse">
                  <div className="flex items-center gap-6">
                    <div className="w-20 h-20 bg-slate-100 rounded-3xl" />
                    <div className="space-y-2">
                      <div className="h-4 w-48 bg-slate-100 rounded" />
                      <div className="h-3 w-32 bg-slate-50 rounded" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-6">
                    <div className="h-12 bg-slate-50 rounded-xl" />
                    <div className="h-12 bg-slate-50 rounded-xl" />
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSave} className="space-y-10">
                  {/* Identity Overview */}
                  <div className="flex flex-col sm:flex-row items-center gap-8 p-6 rounded-[2rem] bg-slate-50/50 border border-slate-100">
                    <div className="relative group">
                      <Avatar className="h-24 w-24 rounded-3xl border-4 border-white shadow-xl group-hover:scale-105 transition-transform duration-500">
                        <AvatarImage src={avatarUrl} className="rounded-3xl" />
                        <AvatarFallback className="bg-slate-900 text-accent text-2xl font-black rounded-3xl">
                          {(fullName || me?.email || '?')[0].toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <button type="button" className="absolute -bottom-2 -right-2 p-2 bg-white rounded-xl shadow-lg border border-slate-100 text-slate-400 hover:text-accent transition-colors">
                        <Camera size={16} />
                      </button>
                    </div>
                    <div className="text-center sm:text-left min-w-0">
                      <h4 className="text-xl font-black text-slate-900 tracking-tight leading-none">{me?.full_name || 'Legal Professional'}</h4>
                      <p className="text-sm text-slate-400 font-bold mt-2 flex items-center justify-center sm:justify-start gap-2">
                        <Mail size={14} className="opacity-50" /> {me?.email}
                      </p>
                      <div className="mt-4 flex flex-wrap justify-center sm:justify-start gap-2">
                        {me && (
                          <Badge className="bg-slate-900 text-accent px-3 py-1 h-6 text-[9px] font-black uppercase tracking-widest shadow-lg shadow-slate-200">
                            {ROLE_META[me.role].label}
                          </Badge>
                        )}
                        <Badge variant="outline" className="border-slate-200 text-slate-400 font-black text-[9px] h-6 px-3 uppercase tracking-widest">Master Account</Badge>
                      </div>
                    </div>
                  </div>

                  {/* Form Fields */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-2">
                      <Label htmlFor="fullName" className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Legal Designation</Label>
                      <Input
                        id="fullName"
                        className="font-bold text-slate-700"
                        value={fullName}
                        onChange={e => setFullName(e.target.value)}
                        placeholder="e.g. Adv. Jane Doe"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="avatarUrl" className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Profile Media URL</Label>
                      <Input
                        id="avatarUrl"
                        className="font-mono text-xs font-bold text-slate-500"
                        value={avatarUrl}
                        onChange={e => setAvatarUrl(e.target.value)}
                        placeholder="https://images.firm.com/profiles/me.jpg"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end pt-4">
                    <Button type="submit" disabled={saving} variant="accent" className="min-w-[200px] h-12 shadow-xl font-black text-xs uppercase tracking-widest rounded-xl">
                      {saving ? 'Synchronizing...' : 'Update Identity'}
                    </Button>
                  </div>
                </form>
              )}
            </CardContent>
          </Card>

          {/* Communication Preferences */}
          <Card className="border-none shadow-premium bg-white rounded-[2.5rem] overflow-hidden">
            <div className="p-8 border-b border-slate-50 flex items-center justify-between">
              <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2">
                <Bell size={14} className="text-accent" /> Alert Protocols
              </h3>
            </div>
            <CardContent className="p-8 space-y-6">
              {[
                { id: 'case_updates', label: 'Case Lifecycle Changes', desc: 'Notify me when matter status transitions between workflow stages.', active: true },
                { id: 'task_assigned', label: 'Workload Assignments', desc: 'Instant alerts for new legal tasks and responsibility delegations.', active: true },
                { id: 'hearing_reminders', label: 'Judicial Calendar Sync', desc: 'Critical alerts for upcoming court appearances and formal sessions.', active: false },
              ].map((pref) => (
                <div key={pref.id} className="flex items-start justify-between p-4 rounded-2xl hover:bg-slate-50 transition-colors group">
                  <div className="space-y-1">
                    <p className="text-sm font-black text-slate-900 leading-tight">{pref.label}</p>
                    <p className="text-xs text-slate-400 font-medium max-w-md">{pref.desc}</p>
                  </div>
                  <div className={cn(
                    "w-10 h-6 rounded-full transition-all flex items-center px-1 shrink-0 cursor-pointer",
                    pref.active ? "bg-slate-900" : "bg-slate-200"
                  )}>
                    <div className={cn(
                      "w-4 h-4 bg-white rounded-full shadow-sm transition-all",
                      pref.active ? "translate-x-4" : "translate-x-0"
                    )} />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar Info Area */}
        <div className="lg:col-span-4 space-y-8">
          {/* Security Summary */}
          <Card className="border-none shadow-premium bg-slate-900 text-white rounded-[2.5rem] overflow-hidden">
            <CardContent className="p-8">
              <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/5 flex items-center justify-center text-accent mb-6 shadow-inner">
                <Fingerprint size={24} />
              </div>
              <h3 className="text-lg font-black text-white leading-none">Access Control</h3>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-2">Firm Security Protocol</p>
              
              <div className="mt-8 space-y-4">
                <div className="p-4 rounded-2xl bg-white/5 border border-white/5 flex items-center gap-4 group hover:bg-white/[0.08] transition-all cursor-default">
                  <ShieldCheck className="text-accent" size={18} />
                  <div>
                    <p className="text-xs font-black text-white uppercase tracking-tight">Active Firewall</p>
                    <p className="text-[10px] text-slate-500 font-medium">Tenant Isolation Verified</p>
                  </div>
                </div>
                <div className="p-4 rounded-2xl bg-white/5 border border-white/5 flex items-center gap-4 group hover:bg-white/[0.08] transition-all cursor-default">
                  <ShieldAlert className="text-amber-500" size={18} />
                  <div className="flex-1">
                    <p className="text-xs font-black text-white uppercase tracking-tight">Access Level</p>
                    <p className="text-[10px] text-slate-500 font-medium">Master Authority</p>
                  </div>
                  <ChevronRight size={14} className="text-slate-700" />
                </div>
              </div>

              <div className="mt-8 space-y-3">
                <Button variant="outline" className="w-full border-white/10 text-white hover:bg-white/5 rounded-xl h-11 text-[10px] font-black uppercase tracking-widest">
                  Review Audit Logs
                </Button>

                {/* Account Deletion (Play Store / App Store Requirement) */}
                {!showDeleteConfirm ? (
                  <Button 
                    variant="ghost" 
                    onClick={() => setShowDeleteConfirm(true)}
                    className="w-full text-red-400 hover:text-red-500 hover:bg-red-500/5 rounded-xl h-11 text-[10px] font-black uppercase tracking-widest gap-2"
                  >
                    <Trash2 size={14} /> Delete My Account
                  </Button>
                ) : (
                  <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/20 space-y-4 animate-in fade-in zoom-in duration-200">
                    <div className="flex items-start gap-3">
                      <AlertTriangle className="text-red-500 shrink-0" size={16} />
                      <p className="text-[10px] font-bold text-red-200 leading-tight">
                        This will permanently delete your professional identity and all associated profile data. This action is irreversible.
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button 
                        size="sm"
                        disabled={deleting}
                        onClick={handleDeleteAccount}
                        className="flex-1 bg-red-600 hover:bg-red-700 text-white text-[9px] font-black uppercase tracking-widest h-8"
                      >
                        {deleting ? 'Deleting...' : 'Confirm'}
                      </Button>
                      <Button 
                        size="sm"
                        variant="ghost"
                        onClick={() => setShowDeleteConfirm(false)}
                        className="px-2 text-slate-400 hover:text-white h-8"
                      >
                        <X size={14} />
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Legal Information (Compliance) */}
          <Card className="border-none shadow-premium bg-white rounded-[2.5rem] overflow-hidden">
             <div className="p-6 border-b border-slate-50">
               <h3 className="text-[9px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                 <Shield size={12} className="text-accent" /> Compliance & Legal
               </h3>
             </div>
             <CardContent className="p-6 space-y-4">
                <a href="/privacy" className="flex items-center justify-between group hover:bg-slate-50 p-2 rounded-lg transition-all">
                  <span className="text-[11px] font-bold text-slate-600 group-hover:text-slate-900">Privacy Policy</span>
                  <ExternalLink size={12} className="text-slate-300 group-hover:text-accent" />
                </a>
                <a href="/terms" className="flex items-center justify-between group hover:bg-slate-50 p-2 rounded-lg transition-all">
                  <span className="text-[11px] font-bold text-slate-600 group-hover:text-slate-900">Terms of Service</span>
                  <ExternalLink size={12} className="text-slate-300 group-hover:text-accent" />
                </a>
             </CardContent>
          </Card>

          {/* Firm Stats Area */}
          <Card className="border-none shadow-premium bg-white rounded-[2.5rem] overflow-hidden">
            <CardContent className="p-8 space-y-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-50 rounded-xl">
                  <Building2 size={18} className="text-blue-600" />
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">Authorized Firm</p>
                  <p className="text-sm font-black text-slate-900 mt-1 truncate">LexDesk Legal Group</p>
                </div>
              </div>
              <div className="h-px bg-slate-50" />
              <div className="flex items-center gap-3">
                <div className="p-2 bg-emerald-50 rounded-xl">
                  <Globe size={18} className="text-emerald-600" />
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">Primary Registry</p>
                  <p className="text-sm font-black text-slate-900 mt-1">Milimani, Nairobi (EAT)</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

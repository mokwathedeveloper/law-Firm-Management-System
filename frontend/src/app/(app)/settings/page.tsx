'use client';
import { useState, useEffect } from 'react';
import { useQuery, useMutation } from '@apollo/client';
import { GET_ME, UPDATE_PROFILE, DELETE_ACCOUNT } from '@/lib/graphql';
import { RoleBadge, Badge } from '@/components/ui/badge';
import { 
  User, 
  Mail, 
  Shield, 
  Settings as SettingsIcon, 
  Trash2, 
  Camera, 
  CheckCircle2, 
  Lock,
  Globe,
  Bell,
  Fingerprint,
  Zap,
  Sparkles,
  ShieldCheck,
  Scale,
  Key,
  Database
} from 'lucide-react';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { useRouter } from 'next/navigation';

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.05 }
  }
};

const item = {
  hidden: { y: 20, opacity: 0 },
  show: { y: 0, opacity: 1, transition: { type: 'spring', stiffness: 100, damping: 20 } }
};

export default function SettingsPage() {
  const router = useRouter();
  const { user, loading: userLoading, refreshUser } = useCurrentUser();
  const { data, loading: fetching } = useQuery(GET_ME, {
    skip: userLoading || !user
  });
  const [updateProfile, { loading: updating }] = useMutation(UPDATE_PROFILE);
  const [deleteAccount] = useMutation(DELETE_ACCOUNT);

  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    avatar_url: ''
  });

  useEffect(() => {
    if (data?.me) {
      setFormData({
        full_name: data.me.full_name || '',
        email: data.me.email || '',
        avatar_url: data.me.avatar_url || ''
      });
    }
  }, [data]);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateProfile({ variables: { input: { full_name: formData.full_name, avatar_url: formData.avatar_url } } });
      toast.success('Identity intelligence synchronized');
      await refreshUser();
    } catch (err: any) {
      toast.error(`Sync failure: ${err.message}`);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Permanent destruction of your firm identity? This operation is immutable.')) return;
    try {
      await deleteAccount();
      toast.success('Identity purged. Session terminated.');
      window.location.href = '/login';
    } catch (err: any) {
      toast.error(`Purge failure: ${err.message}`);
    }
  };

  if (fetching) return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center gap-6">
      <div className="w-16 h-16 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin" />
      <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400">Syncing Identity Data...</p>
    </div>
  );

  return (
    <motion.div 
      variants={container}
      initial="hidden"
      animate="show"
      className="space-y-16 pb-24 pt-4 px-4 sm:px-6 lg:px-8 max-w-[1600px] mx-auto"
    >
      {/* Editorial Header */}
      <motion.div variants={item} className="flex flex-col lg:flex-row lg:items-end justify-between gap-10">
        <div className="space-y-4 max-w-2xl">
          <div className="flex items-center gap-3">
            <span className="h-px w-12 bg-slate-300" />
            <span className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400">Account Identity</span>
          </div>
          <h1 className="text-5xl sm:text-7xl font-black text-slate-900 tracking-tighter leading-[0.9] flex flex-col">
            <span>Registry</span>
            <span className="text-blue-600 font-serif-organic italic opacity-90">identity setup.</span>
          </h1>
          <p className="text-slate-500 text-lg font-medium leading-relaxed max-w-lg">
            Manage your firm credentials, security protocols, and operational preferences.
          </p>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Main Settings Area */}
        <div className="lg:col-span-8 space-y-12">
          <motion.div variants={item} className="card-organic p-10 bg-white border-slate-100 shadow-premium">
            <div className="flex items-center justify-between mb-12">
               <div>
                 <h3 className="text-lg font-black text-slate-900 tracking-tight">Identity Intelligence</h3>
                 <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Profile Synchronization</p>
               </div>
               <Badge className="badge-organic bg-blue-50 text-blue-600 border-blue-100">Live Identity</Badge>
            </div>

            <form onSubmit={handleUpdate} className="space-y-10">
              <div className="flex flex-col md:flex-row items-center gap-10 pb-10 border-b border-slate-50">
                <div className="relative group">
                  <Avatar className="h-28 w-28 rounded-[2.5rem] border-4 border-white shadow-xl group-hover:scale-105 transition-transform duration-500">
                    <AvatarImage src={formData.avatar_url} />
                    <AvatarFallback className="bg-slate-950 text-blue-500 text-xl font-black uppercase">
                      {formData.full_name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
                    </AvatarFallback>
                  </Avatar>
                  <button type="button" className="absolute -bottom-2 -right-2 w-10 h-10 bg-white rounded-xl shadow-lg border border-slate-100 flex items-center justify-center text-slate-400 hover:text-blue-600 transition-all">
                    <Camera size={18} strokeWidth={2.5} />
                  </button>
                </div>
                <div className="space-y-2 text-center md:text-left">
                  <h4 className="text-xl font-black text-slate-950 uppercase tracking-tighter">{formData.full_name || 'Anonymous Counsel'}</h4>
                  <div className="flex items-center justify-center md:justify-start gap-3">
                    {data?.me && (
                      <>
                        <RoleBadge role={data.me.role} className="badge-organic py-1 px-4 border-slate-100" />
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{data.me.email}</span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                <div className="space-y-3">
                  <Label htmlFor="full_name" className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Professional Identity</Label>
                  <div className="relative group">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-blue-600 transition-colors" size={18} />
                    <Input
                      id="full_name"
                      className="input-organic pl-12 font-bold"
                      value={formData.full_name}
                      onChange={e => setFormData({ ...formData, full_name: e.target.value })}
                    />
                  </div>
                </div>
                <div className="space-y-3">
                  <Label htmlFor="email" className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Secure Email Gateway</Label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                    <Input
                      id="email"
                      disabled
                      className="input-organic pl-12 bg-slate-50/50 text-slate-400 cursor-not-allowed"
                      value={formData.email}
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-6">
                <Button 
                  type="submit" 
                  disabled={updating}
                  className="button-organic min-w-[200px]"
                >
                  {updating ? 'Synchronizing...' : 'Update Identity'}
                </Button>
              </div>
            </form>
          </motion.div>

          {/* Security Protocols */}
          <motion.div variants={item} className="card-organic p-10 bg-white border-slate-100">
             <div className="flex items-center justify-between mb-12">
                <div>
                  <h3 className="text-lg font-black text-slate-900 tracking-tight">Security Protocols</h3>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Access & Encryption Management</p>
                </div>
                <div className="w-12 h-12 rounded-[1.25rem] bg-blue-50 flex items-center justify-center text-blue-600 shadow-inner">
                   <Shield size={24} strokeWidth={2.5} />
                </div>
             </div>

             <div className="space-y-8">
                <div className="flex items-center justify-between p-6 rounded-3xl bg-slate-50 border border-slate-100 group hover:border-blue-100 transition-all">
                   <div className="flex items-center gap-6">
                      <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center shadow-sm text-slate-400 group-hover:text-blue-600 transition-colors">
                         <Key size={20} />
                      </div>
                      <div>
                         <p className="text-sm font-black text-slate-900 uppercase tracking-widest">Master Security Key</p>
                         <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Last synchronized 14 days ago</p>
                      </div>
                   </div>
                   <Button variant="ghost" onClick={() => router.push('/settings/password')} className="h-10 px-6 rounded-xl text-[10px] font-black uppercase tracking-widest text-blue-600 hover:bg-white hover:shadow-sm">
                      Establish New Key
                   </Button>
                </div>

                <div className="flex items-center justify-between p-6 rounded-3xl bg-slate-50 border border-slate-100 group hover:border-emerald-100 transition-all">
                   <div className="flex items-center gap-6">
                      <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center shadow-sm text-slate-400 group-hover:text-emerald-600 transition-colors">
                         <Fingerprint size={20} />
                      </div>
                      <div>
                         <p className="text-sm font-black text-slate-900 uppercase tracking-widest">Biometric Intelligence</p>
                         <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Registry authentication enabled</p>
                      </div>
                   </div>
                   <Badge className="badge-organic bg-emerald-50 text-emerald-600 border-emerald-100">Synchronized</Badge>
                </div>
             </div>
          </motion.div>

          {/* Danger Zone */}
          <motion.div variants={item} className="card-organic p-10 bg-rose-50/30 border-rose-100">
             <div className="flex items-center gap-6 mb-8">
                <div className="w-12 h-12 rounded-[1.25rem] bg-rose-100 flex items-center justify-center text-rose-600 shadow-inner">
                   <Trash2 size={24} strokeWidth={2.5} />
                </div>
                <div>
                  <h3 className="text-lg font-black text-rose-900 tracking-tight">Identity Termination</h3>
                  <p className="text-[10px] font-black text-rose-400 uppercase tracking-widest mt-1">Registry Data Destruction</p>
                </div>
             </div>
             <p className="text-xs text-rose-600/70 font-medium leading-relaxed mb-8 max-w-2xl">
                Terminating your identity will immediately revoke all registry access and initiate an archival purge of your personal credentials. Firm matter documentation will remain immutable.
             </p>
             <Button onClick={handleDelete} variant="ghost" className="h-12 px-8 rounded-xl bg-white border border-rose-100 text-[10px] font-black uppercase tracking-[0.2em] text-rose-600 hover:bg-rose-600 hover:text-white transition-all shadow-sm">
                Purge Identity Intelligence
             </Button>
          </motion.div>
        </div>

        {/* Intelligence Sidebar */}
        <div className="lg:col-span-4 space-y-12">
          {/* Security Banner */}
          <motion.div variants={item}>
            <div className="card-organic p-10 bg-slate-900 text-white border-none shadow-2xl relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-48 h-48 bg-blue-600/10 rounded-full blur-[80px] transition-transform duration-1000 group-hover:scale-150" />
              <div className="relative z-10 space-y-10">
                <div className="w-14 h-14 rounded-2xl bg-white/10 flex items-center justify-center border border-white/10 shadow-inner">
                  <ShieldCheck size={28} className="text-blue-400" />
                </div>
                <div className="space-y-4">
                  <h3 className="text-2xl font-black tracking-tighter">Identity Integrity</h3>
                  <p className="text-sm text-slate-400 font-medium leading-relaxed">
                    Your firm profile is cryptographically linked to the master registry. Every synchronization is audit-logged for high-stakes accountability.
                  </p>
                </div>
                <div className="pt-8 border-t border-white/5 space-y-6">
                   <div className="flex items-center justify-between">
                      <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Protocol Version</span>
                      <span className="text-[10px] font-black text-blue-400 uppercase tracking-widest">v4.2 (AES-256)</span>
                   </div>
                   <div className="flex items-center justify-between">
                      <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Sync Integrity</span>
                      <span className="text-[10px] font-black text-emerald-400 uppercase tracking-widest">Optimal</span>
                   </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Firm Context */}
          <motion.div variants={item} className="space-y-8">
             <div className="flex items-center gap-3 px-2">
                <Scale size={18} className="text-blue-600" />
                <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Firm Environment</h3>
             </div>
             
             <div className="space-y-4">
                <div className="card-organic p-8 flex flex-col gap-6 bg-white border-slate-100">
                   <div className="flex items-center gap-5">
                      <div className="w-12 h-12 rounded-2xl bg-slate-50 flex items-center justify-center shadow-inner text-slate-400">
                         <Globe size={20} />
                      </div>
                      <div>
                         <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Master Instance</p>
                         <p className="text-sm font-black text-slate-900 tracking-tight uppercase">Milimani High Registry</p>
                      </div>
                   </div>
                   <div className="flex items-center gap-5">
                      <div className="w-12 h-12 rounded-2xl bg-slate-50 flex items-center justify-center shadow-inner text-slate-400">
                         <Database size={20} />
                      </div>
                      <div>
                         <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Registry Sync</p>
                         <p className="text-sm font-black text-slate-900 tracking-tight uppercase">Operational (24/7)</p>
                      </div>
                   </div>
                </div>
             </div>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}

'use client';
import { useQuery, useMutation } from '@apollo/client';
import { GET_TEAM_MEMBERS, UPDATE_USER_ROLE, CREATE_USER } from '@/lib/graphql';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { ALL_ROLES, ROLE_META } from '@/types';
import { 
  UsersRound, 
  Plus, 
  ShieldCheck, 
  Mail, 
  MoreHorizontal,
  TrendingUp,
  Activity,
  UserPlus,
  Sparkles,
  Search,
  Shield,
  Briefcase,
  Zap,
  CheckCircle2,
  Lock
} from 'lucide-react';
import { useState, useMemo } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { DataTable } from '@/components/ui/DataTable';
import { RoleBadge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger,
  DropdownMenuLabel,
  DropdownMenuSeparator
} from '@/components/ui/dropdown-menu';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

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

export default function TeamPage() {
  const { user: currentUser, loading: userLoading } = useCurrentUser();
  const { data, loading } = useQuery(GET_TEAM_MEMBERS, {
    skip: userLoading || !currentUser
  });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ email: '', full_name: '', role: 'lawyer', password: '' });

  const [createUser, { loading: creating }] = useMutation(CREATE_USER, {
    refetchQueries: [{ query: GET_TEAM_MEMBERS }],
    onCompleted: () => {
      toast.success('Personnel indexed successfully');
      setIsModalOpen(false);
      setFormData({ email: '', full_name: '', role: 'lawyer', password: '' });
    },
    onError: (err) => toast.error(`Registration failed: ${err.message}`),
  });

  const [updateRole] = useMutation(UPDATE_USER_ROLE, {
    refetchQueries: [{ query: GET_TEAM_MEMBERS }],
    onCompleted: () => toast.success('Personnel credentials updated'),
  });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    await createUser({ variables: { input: formData } });
  };

  const members = data?.teamMembers ?? [];

  const columns = useMemo(() => [
    {
      key: 'full_name',
      header: 'Firm Personnel',
      sortable: true,
      render: (m: any) => (
        <div className="flex items-center gap-6 py-2">
          <Avatar className="h-16 w-16 rounded-[1.5rem] border-4 border-white shadow-premium shrink-0 group-hover:scale-110 group-hover:rotate-3 transition-all duration-500">
            <AvatarImage src={m.avatar_url} />
            <AvatarFallback className="bg-slate-900 text-blue-500 text-[12px] font-black uppercase">
              {m.full_name?.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2)}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="text-xl font-black text-slate-950 leading-none truncate group-hover:text-blue-600 transition-colors tracking-tighter uppercase">{m.full_name || 'Counsel'}</p>
            <div className="flex items-center gap-3 mt-2.5">
               <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                  <Mail size={12} className="text-slate-300" /> {m.email}
               </span>
            </div>
          </div>
        </div>
      )
    },
    {
      key: 'role',
      header: 'Authorization Level',
      sortable: true,
      render: (m: any) => (
        <div className="flex items-center gap-4">
           <RoleBadge role={m.role} className="badge-organic py-1 px-4 border-slate-100" />
           {m.role === 'super_admin' && <ShieldCheck size={16} className="text-blue-600" strokeWidth={3} />}
        </div>
      )
    },
    {
      key: 'actions',
      header: '',
      render: (m: any) => (
        <div className="flex justify-end gap-4">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="icon" className="h-12 w-12 rounded-xl border-slate-100 shadow-sm hover:text-slate-900 transition-all">
                <MoreHorizontal size={22} strokeWidth={2.5} />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-64 rounded-2xl shadow-premium border-slate-100 p-2 animate-in fade-in zoom-in-95 duration-200">
              <DropdownMenuLabel className="px-4 py-3 text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Access Control</DropdownMenuLabel>
              <DropdownMenuSeparator className="bg-slate-50" />
              {ALL_ROLES.filter(r => r !== 'super_admin').map((role) => (
                <DropdownMenuItem 
                  key={role}
                  onClick={() => updateRole({ variables: { userId: m.id, role } })}
                  className="rounded-xl py-3 px-4 cursor-pointer font-black text-[10px] uppercase tracking-widest text-slate-600 focus:bg-slate-50"
                >
                  Promote to {role.replace('_', ' ')}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      )
    }
  ], [updateRole]);

  const stats = [
    { label: 'Authorized Personnel', value: members.length, icon: UsersRound, color: 'text-blue-600' },
    { label: 'Active Strategists', value: members.filter((m: any) => m.role === 'lawyer' || m.role === 'admin').length, icon: Briefcase, color: 'text-emerald-600' },
    { label: 'Registry Admins', value: members.filter((m: any) => m.role === 'admin' || m.role === 'super_admin').length, icon: Shield, color: 'text-amber-600' },
  ];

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
            <span className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400">Firm Personnel</span>
          </div>
          <h1 className="text-5xl sm:text-7xl font-black text-slate-900 tracking-tighter leading-[0.9] flex flex-col">
            <span>Enterprise</span>
            <span className="text-blue-600 font-serif-organic italic opacity-90">team directory.</span>
          </h1>
          <p className="text-slate-500 text-lg font-medium leading-relaxed max-w-lg">
            Manage authorization levels, synchronize personnel credentials, and oversee firm-wide litigation capacity.
          </p>
        </div>
        
        <div className="flex items-center gap-4">
           <Button 
            onClick={() => setIsModalOpen(true)}
            className="button-organic min-w-[220px]"
          >
            <UserPlus size={18} strokeWidth={3} className="mr-2 text-blue-400" />
            Register Personnel
          </Button>
        </div>
      </motion.div>

      {/* Metrics Grid */}
      <motion.div variants={item} className="grid grid-cols-1 sm:grid-cols-3 gap-8">
        {stats.map((s, i) => (
          <div key={i} className="card-organic p-10 flex items-center gap-8 group hover:border-blue-100 transition-all duration-500">
            <div className="w-16 h-16 rounded-[1.5rem] flex items-center justify-center shrink-0 shadow-inner group-hover:scale-110 transition-all duration-500 bg-slate-50">
              <s.icon size={28} strokeWidth={2.5} className={s.color} />
            </div>
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1.5">{s.label}</p>
              <p className="text-3xl font-black text-slate-950 tracking-tight">{s.value}</p>
            </div>
          </div>
        ))}
      </motion.div>

      {/* Team Table */}
      <motion.div variants={item}>
        <div className="card-organic p-1 overflow-hidden shadow-premium">
          <DataTable 
            columns={columns} 
            data={members} 
            searchKey="full_name"
            searchPlaceholder="Filter personnel directory by name or credentials..."
            emptyMessage="No personnel identified in the firm registry."
          />
        </div>
      </motion.div>

      {/* Registration Modal */}
      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title="Personnel Registration"
        description="Initialize a new legal professional identity within the firm's secure registry."
        size="lg"
      >
        <form onSubmit={handleCreate} className="space-y-10 pt-6">
          <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              <div className="space-y-3">
                <Label htmlFor="full_name" className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Full Identity Name</Label>
                <div className="relative group">
                  <Plus className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-blue-600 transition-colors" size={18} />
                  <Input
                    id="full_name"
                    required
                    className="input-organic pl-12"
                    placeholder="e.g. Adv. Jane Smith"
                    value={formData.full_name}
                    onChange={e => setFormData({ ...formData, full_name: e.target.value })}
                  />
                </div>
              </div>
              <div className="space-y-3">
                <Label htmlFor="role" className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Authorization Level</Label>
                <div className="relative">
                  <Shield className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                  <select
                    id="role"
                    className="input-organic pl-12 appearance-none cursor-pointer"
                    value={formData.role}
                    onChange={e => setFormData({ ...formData, role: e.target.value })}
                  >
                    {ALL_ROLES.filter(r => r !== 'super_admin').map(role => (
                      <option key={role} value={role}>{ROLE_META[role].label}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              <div className="space-y-3">
                <Label htmlFor="email" className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Professional Email</Label>
                <div className="relative group">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-blue-600 transition-colors" size={18} />
                  <Input
                    id="email"
                    type="email"
                    required
                    className="input-organic pl-12"
                    placeholder="counsel@firm.com"
                    value={formData.email}
                    onChange={e => setFormData({ ...formData, email: e.target.value })}
                  />
                </div>
              </div>
              <div className="space-y-3">
                <Label htmlFor="password" className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Temporal Security Key</Label>
                <div className="relative group">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-blue-600 transition-colors" size={18} />
                  <Input
                    id="password"
                    type="password"
                    required
                    className="input-organic pl-12"
                    placeholder="••••••••••••"
                    value={formData.password}
                    onChange={e => setFormData({ ...formData, password: e.target.value })}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-6 pt-10 border-t border-slate-100 mt-12">
            <Button type="button" variant="ghost" onClick={() => setIsModalOpen(false)} className="font-black uppercase text-[10px] tracking-widest">
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={creating} 
              className="button-organic min-w-[240px]"
            >
              {creating ? 'Indexing Identity...' : 'Confirm Registration'}
            </Button>
          </div>
        </form>
      </Modal>
    </motion.div>
  );
}

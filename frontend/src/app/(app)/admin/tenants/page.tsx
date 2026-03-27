'use client';
import { useQuery, useMutation } from '@apollo/client';
import { GET_TENANTS, ACTIVATE_TENANT, CREATE_TENANT } from '@/lib/graphql';
import { Tenant } from '@/types';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { 
  Building2, 
  Plus, 
  Search, 
  MoreHorizontal,
  Activity,
  ShieldCheck,
  Globe,
  TrendingUp,
  Sparkles,
  Shield
} from 'lucide-react';
import { useState, useMemo } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { DataTable } from '@/components/ui/DataTable';
import { StatusBadge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { format } from 'date-fns';
import { motion } from 'framer-motion';
import { PageHeader } from '@/components/shared/PageHeader';
import { cn } from '@/lib/utils';

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05
    }
  }
};

const item = {
  hidden: { y: 20, opacity: 0 },
  show: { y: 0, opacity: 1, transition: { type: 'spring', stiffness: 100, damping: 20 } }
};

export default function TenantsPage() {
  const { user, loading: userLoading } = useCurrentUser();
  const { data, loading, error } = useQuery<{ tenants: Tenant[] }>(GET_TENANTS, {
    skip: userLoading || !user
  });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ 
    name: '', 
    slug: '',
    admin_email: '',
    admin_name: '',
    admin_password: ''
  });

  const [createTenant, { loading: creating }] = useMutation(CREATE_TENANT, {
    refetchQueries: [{ query: GET_TENANTS }],
    onCompleted: () => {
      toast.success('Law Firm onboarded successfully');
      setIsModalOpen(false);
      setFormData({ 
        name: '', 
        slug: '',
        admin_email: '',
        admin_name: '',
        admin_password: ''
      });
    },
    onError: (err) => toast.error(`Onboarding failed: ${err.message}`),
  });

  const [activateTenant] = useMutation(ACTIVATE_TENANT, {
    refetchQueries: [{ query: GET_TENANTS }],
    onCompleted: () => toast.success('Firm access activated'),
  });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    await createTenant({ variables: { input: formData } });
  };

  const tenants = data?.tenants ?? [];

  const columns = useMemo(() => [
    {
      key: 'name',
      header: 'Law Firm Name',
      sortable: true,
      render: (t: Tenant) => (
        <div className="flex items-center gap-6 py-2">
          <div className="w-14 h-14 rounded-[1.5rem] bg-slate-900 flex items-center justify-center shrink-0 shadow-lg group-hover:scale-110 transition-transform duration-500 border border-white/5">
            <Building2 className="text-blue-500" size={24} strokeWidth={2.5} />
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-xl font-black text-slate-950 leading-tight tracking-tighter truncate uppercase">{t.name}</span>
            <span className="text-[10px] text-slate-400 font-mono font-bold uppercase tracking-[0.2em] mt-1.5">{t.slug}</span>
          </div>
        </div>
      )
    },
    {
      key: 'status',
      header: 'License Status',
      render: (t: Tenant) => <StatusBadge status={t.status} className="badge-organic py-1.5 px-4" />
    },
    {
      key: 'created_at',
      header: 'Onboarding Date',
      sortable: true,
      render: (t: Tenant) => (
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center gap-2">
             <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-glow" />
             <span className="text-xs font-black text-slate-900 uppercase tracking-tighter">
                {format(new Date(t.created_at), 'MMMM d, yyyy')}
             </span>
          </div>
          <span className="text-[9px] font-black text-slate-300 uppercase tracking-[0.2em] ml-3.5">
            Registry Indexing
          </span>
        </div>
      )
    },
    {
      key: 'actions',
      header: '',
      render: (t: Tenant) => (
        <div className="flex justify-end gap-4">
          {t.status === 'pending' && (
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => activateTenant({ variables: { id: t.id } })}
              className="h-11 px-5 text-[10px] font-black uppercase tracking-widest border-emerald-100 text-emerald-600 hover:bg-emerald-50 rounded-xl"
            >
              Admit Firm
            </Button>
          )}
          <Button variant="outline" size="icon" className="h-11 w-11 rounded-xl text-slate-400 hover:text-slate-900 border-slate-100 shadow-sm transition-all">
            <MoreHorizontal size={22} strokeWidth={2.5} />
          </Button>
        </div>
      )
    }
  ], [activateTenant]);

  const stats = [
    { label: 'Total Registered', value: tenants.length, icon: Building2, color: 'text-blue-600' },
    { label: 'Active Licenses', value: tenants.filter(t => t.status === 'active').length, icon: ShieldCheck, color: 'text-emerald-600' },
    { label: 'Pending Admission', value: tenants.filter(t => t.status === 'pending').length, icon: TrendingUp, color: 'text-amber-600' },
  ];

  return (
    <motion.div 
      variants={container}
      initial="hidden"
      animate="show"
      className="space-y-16 max-w-[1600px] mx-auto pb-24 px-6 sm:px-10 lg:px-12 pt-4"
    >
      <motion.div variants={item} className="flex flex-col lg:flex-row lg:items-end justify-between gap-10">
        <div className="space-y-4 max-w-2xl">
          <div className="flex items-center gap-3">
            <span className="h-px w-12 bg-slate-300" />
            <span className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400">System Control</span>
          </div>
          <h1 className="text-5xl sm:text-7xl font-black text-slate-900 tracking-tighter leading-[0.9] flex flex-col">
            <span>Firm</span>
            <span className="text-blue-600 font-serif-organic italic opacity-90">administration.</span>
          </h1>
          <p className="text-slate-500 text-lg font-medium leading-relaxed max-w-lg">
            Manage law firm licenses, onboarding protocols, and platform-wide registry status with high-integrity tools.
          </p>
        </div>
        
        <div className="flex items-center gap-4">
           <Button 
            onClick={() => setIsModalOpen(true)}
            className="button-organic min-w-[220px]"
          >
            <Plus size={18} strokeWidth={3} className="mr-2 text-blue-400" />
            Initialize Firm
          </Button>
        </div>
      </motion.div>

      {/* Stats Cards */}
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

      {/* Main Table */}
      <motion.div variants={item}>
        <div className="card-organic p-1 overflow-hidden">
          <DataTable 
            columns={columns} 
            data={tenants} 
            searchKey="name"
            searchPlaceholder="Filter master firm registry..."
            emptyMessage="No law firms found in the system registry."
          />
        </div>
      </motion.div>

      {/* Onboarding Modal */}
      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title="Firm Onboarding"
        description="Initialize a new law firm instance and its primary administrator within the master registry."
        size="lg"
      >
        <div className="max-w-2xl mx-auto w-full">
          <form onSubmit={handleCreate} className="space-y-10 pt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              <div className="space-y-2">
                <Label htmlFor="name" className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Official Firm Name</Label>
                <Input
                  id="name"
                  required
                  className="input-organic"
                  placeholder="e.g. Hamilton Harrison & Mathews"
                  value={formData.name}
                  onChange={e => {
                    const name = e.target.value;
                    const slug = name.toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '');
                    setFormData({ ...formData, name, slug });
                  }}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="slug" className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">System URL Identifier</Label>
                <div className="relative">
                  <Globe className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={16} />
                  <Input
                    id="slug"
                    required
                    className="input-organic pl-12 font-mono font-bold text-blue-600"
                    placeholder="firm-url-slug"
                    value={formData.slug}
                    onChange={e => setFormData({ ...formData, slug: e.target.value })}
                  />
                </div>
              </div>
            </div>

            <div className="h-px bg-slate-100" />
            <p className="text-[10px] font-black text-blue-600 uppercase tracking-[0.3em] flex items-center gap-3">
               <Shield size={14} /> Master Identity (Managing Partner)
            </p>

            <div className="space-y-8">
              <div className="space-y-2">
                <Label htmlFor="admin_name" className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Admin Full Name</Label>
                <Input
                  id="admin_name"
                  required
                  className="input-organic"
                  placeholder="e.g. Adv. John Doe"
                  value={formData.admin_name}
                  onChange={e => setFormData({ ...formData, admin_name: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                <div className="space-y-2">
                  <Label htmlFor="admin_email" className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Secure Email Address</Label>
                  <Input
                    id="admin_email"
                    type="email"
                    required
                    className="input-organic"
                    placeholder="admin@firm.com"
                    value={formData.admin_email}
                    onChange={e => setFormData({ ...formData, admin_email: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="admin_password" className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Temporal Access Key</Label>
                  <Input
                    id="admin_password"
                    type="password"
                    required
                    className="input-organic"
                    placeholder="••••••••"
                    value={formData.admin_password}
                    onChange={e => setFormData({ ...formData, admin_password: e.target.value })}
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-6 pt-10 border-t border-slate-100 mt-12">
              <Button type="button" variant="ghost" onClick={() => setIsModalOpen(false)} className="font-black uppercase text-[10px] tracking-widest">
                Cancel Operation
              </Button>
              <Button 
                type="submit" 
                disabled={creating} 
                className="button-organic min-w-[240px]"
              >
                {creating ? 'Initializing Firm...' : 'Admit to Registry'}
              </Button>
            </div>
          </form>
        </div>
      </Modal>
    </motion.div>
  );
}

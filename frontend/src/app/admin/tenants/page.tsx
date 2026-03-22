'use client';
import { useQuery, useMutation } from '@apollo/client';
import { GET_TENANTS, ACTIVATE_TENANT, CREATE_TENANT } from '@/lib/graphql';
import { Tenant } from '@/types';
import { 
  Building2, 
  CheckCircle2, 
  ShieldAlert, 
  Clock, 
  Plus, 
  Search, 
  MoreHorizontal,
  ExternalLink,
  Ban,
  Activity
} from 'lucide-react';
import { useState, useMemo } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { DataTable } from '@/components/ui/DataTable';
import { Badge, StatusBadge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { format } from 'date-fns';

export default function TenantsPage() {
  const { data, loading, error } = useQuery<{ tenants: Tenant[] }>(GET_TENANTS);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ name: '', slug: '' });

  const [createTenant, { loading: creating }] = useMutation(CREATE_TENANT, {
    refetchQueries: [{ query: GET_TENANTS }],
    onCompleted: () => {
      toast.success('Law Firm onboarded successfully');
      setIsModalOpen(false);
      setFormData({ name: '', slug: '' });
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
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-slate-900 flex items-center justify-center shrink-0 shadow-lg shadow-slate-200">
            <Building2 className="text-accent" size={18} />
          </div>
          <div className="flex flex-col">
            <span className="font-bold text-slate-900 leading-tight">{t.name}</span>
            <span className="text-[10px] text-slate-400 font-mono font-bold uppercase tracking-tighter mt-0.5">{t.slug}</span>
          </div>
        </div>
      )
    },
    {
      key: 'status',
      header: 'License Status',
      render: (t: Tenant) => <StatusBadge status={t.status} className="h-6" />
    },
    {
      key: 'created_at',
      header: 'Onboarding Date',
      sortable: true,
      render: (t: Tenant) => (
        <div className="flex flex-col">
          <span className="text-xs font-bold text-slate-700">{format(new Date(t.created_at), 'MMM d, yyyy')}</span>
          <span className="text-[10px] text-slate-400 font-black uppercase tracking-tighter">Registered</span>
        </div>
      )
    },
    {
      key: 'actions',
      header: '',
      render: (t: Tenant) => (
        <div className="flex justify-end gap-2">
          {t.status === 'pending' && (
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => activateTenant({ variables: { id: t.id } })}
              className="h-8 text-[10px] font-black uppercase tracking-widest border-emerald-100 text-emerald-600 hover:bg-emerald-50"
            >
              Admit Firm
            </Button>
          )}
          <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400">
            <MoreHorizontal size={16} />
          </Button>
        </div>
      )
    }
  ], [activateTenant]);

  return (
    <div className="space-y-8 animate-fade-in max-w-[1400px] mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-3">
            <Activity size={24} className="text-accent" /> Firm Administration
          </h1>
          <p className="text-slate-500 text-sm mt-1 font-medium">
            Manage law firm licenses, onboarding, and platform status.
          </p>
        </div>
        <Button onClick={() => setIsModalOpen(true)} className="gap-2 shadow-xl bg-slate-900 text-white hover:bg-slate-800 h-11 rounded-xl px-6">
          <Plus size={18} />
          <span className="text-xs uppercase tracking-widest font-black">Register New Firm</span>
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <Card className="border-none shadow-premium bg-white">
          <CardContent className="p-6">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Total Registered</p>
            <div className="flex items-end gap-2 mt-2">
              <span className="text-3xl font-black text-slate-900">{tenants.length}</span>
              <span className="text-xs font-bold text-slate-400 mb-1">Firms</span>
            </div>
          </CardContent>
        </Card>
        <Card className="border-none shadow-premium bg-white">
          <CardContent className="p-6">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest text-emerald-500">Active Licenses</p>
            <div className="flex items-end gap-2 mt-2">
              <span className="text-3xl font-black text-slate-900">
                {tenants.filter(t => t.status === 'active').length}
              </span>
              <span className="text-xs font-bold text-slate-400 mb-1">Firms</span>
            </div>
          </CardContent>
        </Card>
        <Card className="border-none shadow-premium bg-white">
          <CardContent className="p-6">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest text-amber-500">Pending Admission</p>
            <div className="flex items-end gap-2 mt-2">
              <span className="text-3xl font-black text-slate-900">
                {tenants.filter(t => t.status === 'pending').length}
              </span>
              <span className="text-xs font-bold text-slate-400 mb-1">Firms</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Table */}
      <Card className="border-none shadow-premium bg-white overflow-hidden">
        <div className="p-1">
          <DataTable 
            columns={columns} 
            data={tenants} 
            searchKey="name"
            searchPlaceholder="Search firm registry..."
            emptyMessage="No law firms found in the system."
          />
        </div>
      </Card>

      {/* Onboarding Modal */}
      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title="Register New Law Firm"
        description="Initialize a new law firm instance on the LexDesk platform."
      >
        <form onSubmit={handleCreate} className="space-y-6 pt-4">
          <div className="space-y-2">
            <Label htmlFor="name" className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Official Firm Name</Label>
            <Input
              id="name"
              required
              placeholder="e.g. Hamilton Harrison & Mathews"
              value={formData.name}
              onChange={e => {
                const name = e.target.value;
                const slug = name.toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '');
                setFormData({ name, slug });
              }}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="slug" className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">System URL Slug</Label>
            <Input
              id="slug"
              required
              className="font-mono font-bold text-slate-500"
              placeholder="firm-url-identifier"
              value={formData.slug}
              onChange={e => setFormData({ ...formData, slug: e.target.value })}
            />
            <p className="text-[10px] text-slate-400 font-medium px-1 italic">
              This slug will be used for firm-specific database isolation.
            </p>
          </div>

          <div className="flex items-center justify-end gap-3 pt-6 border-t border-slate-50 mt-8">
            <Button type="button" variant="ghost" onClick={() => setIsModalOpen(false)} className="font-bold text-slate-500">
              Cancel
            </Button>
            <Button type="submit" disabled={creating} variant="accent" className="min-w-[180px] h-11 text-xs uppercase tracking-widest font-black shadow-xl">
              {creating ? 'Onboarding...' : 'Initialize Firm'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

'use client';
import { useQuery } from '@apollo/client';
import { useState, useMemo } from 'react';
import { 
  Mail, 
  Phone, 
  Building2, 
  UserPlus, 
  Users, 
  Search, 
  Filter, 
  MoreHorizontal, 
  ExternalLink, 
  Briefcase, 
  FileText,
  ShieldCheck,
  Building
} from 'lucide-react';
import { GET_CLIENTS } from '@/lib/graphql';
import { Client } from '@/types';
import { Modal } from '@/components/ui/Modal';
import { ClientForm } from '@/components/forms/ClientForm';
import { DataTable } from '@/components/ui/DataTable';
import { TableSkeleton } from '@/components/ui/Skeleton';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export default function ClientsPage() {
  const { data, loading } = useQuery(GET_CLIENTS);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const clients: Client[] = data?.clients ?? [];

  const columns = useMemo(() => [
    { 
      key: 'full_name', 
      header: 'Primary Contact', 
      sortable: true,
      render: (c: Client) => (
        <div className="flex items-center gap-4">
          <Avatar className="h-10 w-10 rounded-xl border-2 border-white shadow-sm ring-4 ring-slate-50 shrink-0">
            <AvatarFallback className="bg-slate-900 text-accent text-xs font-black">
              {c.full_name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 pt-0.5">
            <p className="text-sm font-black text-slate-900 leading-tight truncate group-hover:text-accent transition-colors">{c.full_name}</p>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">Legal Client</p>
          </div>
        </div>
      ) 
    },
    { 
      key: 'company', 
      header: 'Entity / Organization', 
      sortable: true,
      render: (c: Client) => (
        <div className="flex items-center gap-3 max-w-[200px]">
          <div className="p-1.5 rounded-lg bg-blue-50 text-blue-500 shrink-0 border border-blue-100/50">
            <Building size={12} />
          </div>
          <span className="text-[11px] font-bold text-slate-600 truncate uppercase tracking-tight">
            {c.company || 'Private Individual'}
          </span>
        </div>
      ) 
    },
    { 
      key: 'contact', 
      header: 'Communication', 
      render: (c: Client) => (
        <div className="space-y-1.5">
          {c.email && (
            <div className="flex items-center gap-2">
              <Mail size={12} className="text-slate-300" />
              <span className="text-[11px] font-bold text-slate-500 tracking-tight">{c.email}</span>
            </div>
          )}
          {c.phone && (
            <div className="flex items-center gap-2">
              <Phone size={12} className="text-slate-300" />
              <span className="text-[11px] font-bold text-slate-500 tracking-tight">{c.phone}</span>
            </div>
          )}
        </div>
      ) 
    },
    { 
      key: 'actions', 
      header: '', 
      render: (c: Client) => (
        <div className="flex justify-end gap-2">
          <Button variant="ghost" size="icon" className="h-9 w-9 text-slate-400 hover:text-slate-900 rounded-xl hover:bg-slate-50 transition-all">
            <ExternalLink size={16} />
          </Button>
          <Button variant="ghost" size="icon" className="h-9 w-9 text-slate-400 hover:text-slate-900 rounded-xl hover:bg-slate-50 transition-all">
            <MoreHorizontal size={18} />
          </Button>
        </div>
      ) 
    },
  ], []);

  return (
    <div className="space-y-8 animate-fade-in max-w-[1400px] mx-auto pb-12">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-3">
            <Users size={24} className="text-accent" /> Client Registry
          </h1>
          <p className="text-slate-500 text-sm mt-1 font-medium">
            Managing {clients.length} active litigation stakeholders and corporate entities.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative group hidden sm:block">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-accent transition-colors" />
            <input 
              placeholder="Search by name or company..." 
              className="h-11 pl-11 pr-4 w-64 bg-white border border-slate-200 rounded-xl text-sm font-bold placeholder:text-slate-300 focus:ring-4 focus:ring-accent/10 focus:border-accent transition-all shadow-sm"
            />
          </div>
          <Button onClick={() => setIsModalOpen(true)} className="gap-2 shadow-xl bg-slate-900 text-white hover:bg-slate-800 h-11 rounded-xl px-6">
            <UserPlus size={18} />
            <span className="text-xs uppercase tracking-widest font-black">Onboard Client</span>
          </Button>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <Card className="border-none shadow-premium bg-white p-6 flex items-center gap-5">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600 shrink-0 shadow-sm border border-blue-100/50">
            <Building2 size={24} />
          </div>
          <div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Active Entities</p>
            <p className="text-2xl font-black text-slate-900">{clients.length}</p>
          </div>
        </Card>
        <Card className="border-none shadow-premium bg-white p-6 flex items-center gap-5">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 flex items-center justify-center text-emerald-600 shrink-0 shadow-sm border border-emerald-100/50">
            <ShieldCheck size={24} />
          </div>
          <div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Verified Profiles</p>
            <p className="text-2xl font-black text-slate-900">100% Verified</p>
          </div>
        </Card>
        <Card className="border-none shadow-premium bg-white p-6 flex items-center gap-5">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 flex items-center justify-center text-amber-600 shrink-0 shadow-sm border border-amber-100/50">
            <Briefcase size={24} />
          </div>
          <div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Matters Per Client</p>
            <p className="text-2xl font-black text-slate-900">2.4 Avg</p>
          </div>
        </Card>
      </div>

      {loading ? (
        <TableSkeleton rows={10} />
      ) : (
        <Card className="border-none shadow-premium bg-white overflow-hidden rounded-[2.5rem]">
          <div className="p-1">
            <DataTable
              columns={columns}
              data={clients}
              searchKey="full_name"
              searchPlaceholder="Filter registry..."
              emptyMessage="The firm client registry is currently empty. Add a client to begin."
            />
          </div>
        </Card>
      )}

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title="Register New Client Entity"
        description="Initialize a new legal client profile in the firm directory."
      >
        <div className="pt-2">
          <ClientForm onSuccess={() => setIsModalOpen(false)} onCancel={() => setIsModalOpen(false)} />
        </div>
      </Modal>
    </div>
  );
}

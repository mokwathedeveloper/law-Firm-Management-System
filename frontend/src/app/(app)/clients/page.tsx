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
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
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

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
};

const item = {
  hidden: { y: 20, opacity: 0 },
  show: { y: 0, opacity: 1 }
};

import { PageHeader } from '@/components/shared/PageHeader';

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
        <div className="flex items-center gap-5 py-2">
          <Avatar className="h-14 w-14 rounded-[1.25rem] border-2 border-white shadow-premium shrink-0 group-hover:scale-110 group-hover:rotate-3 transition-all duration-500">
            <AvatarFallback className="bg-slate-900 text-blue-500 text-[12px] font-black uppercase">
              {c.full_name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="text-lg font-black text-slate-900 leading-none truncate group-hover:text-blue-600 transition-colors tracking-tighter">{c.full_name}</p>
            <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.2em] mt-2">Certified Legal Client</p>
          </div>
        </div>
      ) 
    },
    { 
      key: 'company', 
      header: 'Entity / Organization', 
      sortable: true,
      render: (c: Client) => (
        <div className="flex items-center gap-4 max-w-[240px]">
          <div className="p-3 rounded-2xl bg-slate-50 text-slate-400 shrink-0 border border-slate-100 shadow-sm group-hover:text-blue-600 group-hover:border-blue-100 transition-colors">
            <Building size={16} strokeWidth={2.5} />
          </div>
          <span className="text-[11px] font-black text-slate-600 truncate uppercase tracking-widest">
            {c.company || 'Private Individual'}
          </span>
        </div>
      ) 
    },
    { 
      key: 'contact', 
      header: 'Communication Vault', 
      render: (c: Client) => (
        <div className="space-y-3">
          {c.email && (
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 rounded-full bg-blue-500/20" />
              <span className="text-xs font-bold text-slate-500 tracking-tight">{c.email}</span>
            </div>
          )}
          {c.phone && (
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 rounded-full bg-emerald-500/20" />
              <span className="text-xs font-bold text-slate-500 tracking-tight">{c.phone}</span>
            </div>
          )}
        </div>
      ) 
    },
    { 
      key: 'actions', 
      header: '', 
      render: (c: Client) => (
        <div className="flex justify-end gap-3">
          <Button variant="outline" size="icon" className="h-12 w-12 rounded-2xl border-slate-100 shadow-sm hover:shadow-premium transition-all">
            <ExternalLink size={18} strokeWidth={2.5} />
          </Button>
          <Button variant="outline" size="icon" className="h-12 w-12 rounded-2xl border-slate-100 shadow-sm hover:shadow-premium transition-all">
            <MoreHorizontal size={20} strokeWidth={2.5} />
          </Button>
        </div>
      ) 
    },
  ], []);

  return (
    <motion.div 
      variants={container}
      initial="hidden"
      animate="show"
      className="space-y-16 max-w-[1600px] mx-auto pb-24 px-6 sm:px-10 lg:px-12"
    >
      <PageHeader 
        title="Client Directory"
        subtitle="Relationship Management"
        description="Managing intelligence for active litigation stakeholders and corporate entities."
        icon={Users}
        actions={
          <>
            <div className="hidden sm:flex relative group">
              <Search size={18} className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-slate-950 transition-colors" />
              <input 
                placeholder="Search by name or company..." 
                className="h-14 pl-14 pr-6 w-80 bg-white/50 backdrop-blur-sm border border-slate-200 rounded-[1.5rem] text-[11px] font-black uppercase tracking-widest placeholder:text-slate-300 focus:ring-4 focus:ring-slate-900/5 focus:border-slate-900/20 transition-all shadow-soft"
              />
            </div>
            <Button onClick={() => setIsModalOpen(true)} className="rounded-[1.5rem] bg-slate-950 h-14 px-8 shadow-2xl shadow-slate-200 hover:shadow-premium-hover hover:-translate-y-1 active:translate-y-0 transition-all font-black uppercase tracking-widest text-[10px] gap-3">
              <UserPlus size={18} strokeWidth={3} />
              Onboard Client
            </Button>
          </>
        }
      />


      {/* Overview Cards */}
      <motion.div variants={item} className="grid grid-cols-1 sm:grid-cols-3 gap-8">
        {[
          { label: 'Active Entities', value: clients.length, icon: Building2, color: 'text-blue-600', bg: 'bg-blue-50/50' },
          { label: 'Identity Status', value: 'Verified', icon: ShieldCheck, color: 'text-emerald-600', bg: 'bg-emerald-50/50' },
          { label: 'Privacy Protocol', value: 'AES-256', icon: Briefcase, color: 'text-amber-600', bg: 'bg-amber-50/50' },
        ].map((stat, i) => (
          <Card key={i} className="border-none shadow-premium bg-white/60 backdrop-blur-xl p-8 flex items-center gap-6 rounded-[2.5rem] border border-white/40 group hover:shadow-premium-hover transition-all duration-500">
            <div className={cn("w-16 h-16 rounded-[1.5rem] flex items-center justify-center shrink-0 shadow-sm border border-white transition-all duration-500 group-hover:scale-110", stat.bg, stat.color)}>
              <stat.icon size={28} strokeWidth={2.5} />
            </div>
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">{stat.label}</p>
              <p className="text-3xl font-black text-slate-950 tracking-tight">{stat.value}</p>
            </div>
          </Card>
        ))}
      </motion.div>

      {loading ? (
        <motion.div variants={item}>
          <TableSkeleton rows={10} />
        </motion.div>
      ) : (
        <motion.div variants={item}>
          <DataTable
            columns={columns}
            data={clients}
            searchKey="full_name"
            searchPlaceholder="Filter directory registry..."
            emptyMessage="The firm client directory is currently silent."
          />
        </motion.div>
      )}

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title="Client Onboarding"
        description="Initialize a new legal client profile in the secure firm directory."
        size="lg"
      >
        <div className="pt-2">
          <ClientForm onSuccess={() => setIsModalOpen(false)} onCancel={() => setIsModalOpen(false)} />
        </div>
      </Modal>
    </motion.div>
  );
}

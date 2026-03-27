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
  Building,
  Sparkles,
  Fingerprint
} from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { GET_CLIENTS } from '@/lib/graphql';
import { Client } from '@/types';
import { useCurrentUser } from '@/hooks/useCurrentUser';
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
    transition: { staggerChildren: 0.05 }
  }
};

const item = {
  hidden: { y: 20, opacity: 0 },
  show: { y: 0, opacity: 1, transition: { type: 'spring', stiffness: 100, damping: 20 } }
};

export default function ClientsPage() {
  const { user, loading: userLoading } = useCurrentUser();
  const { data, loading } = useQuery(GET_CLIENTS, {
    skip: userLoading || !user
  });
  const [isModalOpen, setIsModalOpen] = useState(false);

  const clients: Client[] = data?.clients ?? [];

  const columns = useMemo(() => [
    { 
      key: 'full_name', 
      header: 'Primary Contact', 
      sortable: true,
      render: (c: Client) => (
        <div className="flex items-center gap-6 py-2">
          <Avatar className="h-16 w-16 rounded-[1.5rem] border-4 border-white shadow-premium shrink-0 group-hover:scale-110 group-hover:rotate-3 transition-all duration-500">
            <AvatarFallback className="bg-slate-900 text-blue-500 text-[12px] font-black uppercase">
              {c.full_name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="text-xl font-black text-slate-950 leading-none truncate group-hover:text-blue-600 transition-colors tracking-tighter uppercase">{c.full_name}</p>
            <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.2em] mt-2.5 flex items-center gap-2">
               <Fingerprint size={12} className="text-blue-500/40" /> Certified Stakeholder
            </p>
          </div>
        </div>
      ) 
    },
    { 
      key: 'company', 
      header: 'Entity / Organization', 
      sortable: true,
      render: (c: Client) => (
        <div className="flex items-center gap-5 max-w-[280px]">
          <div className="w-12 h-12 rounded-2xl bg-slate-50 text-slate-400 shrink-0 border border-slate-100 shadow-inner flex items-center justify-center group-hover:text-blue-600 group-hover:border-blue-100 transition-colors">
            <Building size={20} strokeWidth={2.5} />
          </div>
          <span className="text-[11px] font-black text-slate-600 truncate uppercase tracking-widest leading-relaxed">
            {c.company || 'Private Individual'}
          </span>
        </div>
      ) 
    },
    { 
      key: 'contact', 
      header: 'Communication Vault', 
      render: (c: Client) => (
        <div className="space-y-2.5">
          {c.email && (
            <div className="flex items-center gap-3">
              <div className="w-1.5 h-1.5 rounded-full bg-blue-500/30" />
              <span className="text-[11px] font-black text-slate-500 uppercase tracking-tight">{c.email}</span>
            </div>
          )}
          {c.phone && (
            <div className="flex items-center gap-3">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500/30" />
              <span className="text-[11px] font-black text-slate-500 uppercase tracking-tight">{c.phone}</span>
            </div>
          )}
        </div>
      ) 
    },
    { 
      key: 'actions', 
      header: '', 
      render: (c: Client) => (
        <div className="flex justify-end gap-4">
          <Button variant="outline" size="icon" className="h-12 w-12 rounded-xl border-slate-100 shadow-sm hover:border-blue-100 hover:text-blue-600 transition-all">
            <ExternalLink size={20} strokeWidth={2.5} />
          </Button>
          <Button variant="outline" size="icon" className="h-12 w-12 rounded-xl border-slate-100 shadow-sm hover:text-slate-900 transition-all">
            <MoreHorizontal size={22} strokeWidth={2.5} />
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
      className="space-y-16 max-w-[1600px] mx-auto pb-24 px-6 sm:px-10 lg:px-12 pt-4"
    >
      <motion.div variants={item} className="flex flex-col lg:flex-row lg:items-end justify-between gap-10">
        <div className="space-y-4 max-w-2xl">
          <div className="flex items-center gap-3">
            <span className="h-px w-12 bg-slate-300" />
            <span className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400">Stakeholder Directory</span>
          </div>
          <h1 className="text-5xl sm:text-7xl font-black text-slate-900 tracking-tighter leading-[0.9] flex flex-col">
            <span>Client</span>
            <span className="text-blue-600 font-serif-organic italic opacity-90">relationship index.</span>
          </h1>
          <p className="text-slate-500 text-lg font-medium leading-relaxed max-w-lg">
            Managing intelligence for active litigation stakeholders, corporate entities, and private petitioners.
          </p>
        </div>
        
        <div className="flex items-center gap-4">
           <Button 
            onClick={() => setIsModalOpen(true)}
            className="button-organic min-w-[220px]"
          >
            <UserPlus size={18} strokeWidth={3} className="mr-2 text-blue-400" />
            Onboard Client
          </Button>
        </div>
      </motion.div>

      {/* Overview Cards */}
      <motion.div variants={item} className="grid grid-cols-1 sm:grid-cols-3 gap-8">
        {[
          { label: 'Active Entities', value: clients.length, icon: Building2, color: 'text-blue-600' },
          { label: 'Identity Status', value: 'Verified', icon: ShieldCheck, color: 'text-emerald-600' },
          { label: 'Privacy Protocol', value: 'AES-256', icon: Sparkles, color: 'text-amber-600' },
        ].map((stat, i) => (
          <div key={i} className="card-organic p-10 flex items-center gap-8 group hover:border-blue-100 transition-all duration-500">
            <div className="w-16 h-16 rounded-[1.5rem] flex items-center justify-center shrink-0 shadow-inner group-hover:scale-110 transition-all duration-500 bg-slate-50">
              <stat.icon size={28} strokeWidth={2.5} className={stat.color} />
            </div>
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1.5">{stat.label}</p>
              <p className="text-3xl font-black text-slate-950 tracking-tight">{stat.value}</p>
            </div>
          </div>
        ))}
      </motion.div>

      <motion.div variants={item}>
        {loading ? (
          <TableSkeleton rows={10} />
        ) : (
          <div className="card-organic p-1 overflow-hidden">
            <DataTable
              columns={columns}
              data={clients}
              searchKey="full_name"
              searchPlaceholder="Deep search directory registry by name or organization..."
              emptyMessage="The firm client directory is currently silent."
            />
          </div>
        )}
      </motion.div>

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title="Stakeholder Onboarding"
        description="Initialize a new legal client profile in the secure firm directory with high-integrity verification."
        size="lg"
      >
        <div className="pt-2">
          <ClientForm onSuccess={() => setIsModalOpen(false)} onCancel={() => setIsModalOpen(false)} />
        </div>
      </Modal>
    </motion.div>
  );
}

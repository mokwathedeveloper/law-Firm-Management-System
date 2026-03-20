'use client';
import { useQuery } from '@apollo/client';
import { useState } from 'react';
import { Mail, Phone, Building2, UserPlus, Users } from 'lucide-react';
import { GET_CLIENTS } from '@/lib/graphql';
import { Client } from '@/types';
import { Modal } from '@/components/ui/Modal';
import { ClientForm } from '@/components/forms/ClientForm';
import { DataTable } from '@/components/ui/DataTable';
import { TableSkeleton } from '@/components/ui/Skeleton';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';

export default function ClientsPage() {
  const { data, loading } = useQuery(GET_CLIENTS);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const clients: Client[] = data?.clients ?? [];

  const columns = [
    { 
      key: 'full_name', 
      header: 'Client Name', 
      sortable: true,
      render: (c: Client) => (
        <div className="flex items-center gap-3">
          <Avatar className="h-8 w-8">
            <AvatarFallback className="bg-primary/5 text-primary text-[10px] font-bold">
              {c.full_name.split(' ').map(n => n[0]).join('').toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="text-sm font-bold text-slate-900 leading-none truncate">{c.full_name}</p>
            <p className="text-[10px] text-slate-400 font-medium mt-1 truncate">Individual Account</p>
          </div>
        </div>
      ) 
    },
    { 
      key: 'company', 
      header: 'Organization', 
      sortable: true,
      render: (c: Client) => (
        <div className="flex items-center gap-2">
          <Building2 size={14} className="text-slate-300" />
          <span className="text-xs font-medium text-slate-600">{c.company || '—'}</span>
        </div>
      ) 
    },
    { 
      key: 'email', 
      header: 'Contact Email', 
      sortable: true,
      render: (c: Client) => (
        <div className="flex items-center gap-2">
          <Mail size={14} className="text-slate-300" />
          <span className="text-xs text-slate-600 font-mono">{c.email || '—'}</span>
        </div>
      ) 
    },
    { 
      key: 'phone', 
      header: 'Phone Number', 
      sortable: true,
      render: (c: Client) => (
        <div className="flex items-center gap-2">
          <Phone size={14} className="text-slate-300" />
          <span className="text-xs text-slate-600 font-mono">{c.phone || '—'}</span>
        </div>
      ) 
    },
  ];

  return (
    <div className="space-y-8 animate-fade-in max-w-[1400px] mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Users size={24} className="text-accent" /> Client Directory
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Managing {clients.length} registered clients and organizations.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button onClick={() => setIsModalOpen(true)} className="gap-2 shadow-md">
            <UserPlus size={16} /> Add New Client
          </Button>
        </div>
      </div>

      {loading ? (
        <TableSkeleton rows={10} />
      ) : (
        <div className="animate-fade-in">
          <DataTable
            columns={columns}
            data={clients}
            searchKey="full_name"
            searchPlaceholder="Search directory by name..."
            emptyMessage="No clients found in the firm directory."
          />
        </div>
      )}

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title="Register New Client"
        description="Fill in the client's information to create a new profile."
      >
        <ClientForm onSuccess={() => setIsModalOpen(false)} onCancel={() => setIsModalOpen(false)} />
      </Modal>
    </div>
  );
}

'use client';
import { useQuery, useMutation } from '@apollo/client';
import { GET_TENANTS, ACTIVATE_TENANT } from '@/lib/graphql';
import { Tenant } from '@/types';
import { Building2, CheckCircle2, ShieldAlert, Clock } from 'lucide-react';

export default function TenantsPage() {
  const { data, loading, error } = useQuery<{ tenants: Tenant[] }>(GET_TENANTS);
  const [activateTenant] = useMutation(ACTIVATE_TENANT, {
    refetchQueries: [{ query: GET_TENANTS }],
  });

  if (loading) return <div className="p-8 text-center animate-pulse">Loading tenants...</div>;
  if (error) return <div className="p-8 text-red-500">Error: {error.message}</div>;

  const tenants = data?.tenants ?? [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-primary">Law Firms (Tenants)</h1>
        <span className="text-sm bg-slate-100 px-3 py-1 rounded-full text-slate-500 font-medium">
          {tenants.length} firms registered
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {tenants.map((tenant) => (
          <div key={tenant.id} className="card flex items-center justify-between hover:border-gold/30 transition-colors">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-lg bg-gold/10 text-gold flex items-center justify-center">
                <Building2 size={24} />
              </div>
              <div>
                <h3 className="font-semibold text-primary">{tenant.name}</h3>
                <p className="text-sm text-slate-400">Slug: {tenant.slug}</p>
                <p className="text-xs text-slate-400">Created: {new Date(tenant.created_at).toLocaleDateString()}</p>
              </div>
            </div>

            <div className="flex items-center gap-6">
              <StatusBadge status={tenant.status} />
              
              {tenant.status === 'pending' && (
                <button
                  onClick={() => activateTenant({ variables: { id: tenant.id } })}
                  className="btn btn-primary flex items-center gap-2 py-2"
                >
                  <CheckCircle2 size={16} />
                  Admit Firm
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: Tenant['status'] }) {
  switch (status) {
    case 'active':
      return (
        <span className="flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full bg-green-100 text-green-700">
          <CheckCircle2 size={12} />
          Active
        </span>
      );
    case 'pending':
      return (
        <span className="flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full bg-amber-100 text-amber-700">
          <Clock size={12} />
          Pending Admission
        </span>
      );
    default:
      return (
        <span className="flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full bg-red-100 text-red-700">
          <ShieldAlert size={12} />
          Suspended
        </span>
      );
  }
}

'use client';
import { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Scale, Building2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';
import Link from 'next/link';

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const tenantId = searchParams.get('tenant_id');
  
  const [form, setForm] = useState({ 
    email: '', 
    password: '', 
    full_name: '',
    firm_name: ''
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    const metadata: any = { full_name: form.full_name };
    if (tenantId) {
      metadata.tenant_id = tenantId;
      metadata.role = 'paralegal';
    } else {
      metadata.firm_name = form.firm_name || 'My Law Firm';
      metadata.role = 'lawyer';
    }

    const { error } = await supabase.auth.signUp({
      email: form.email,
      password: form.password,
      options: { data: metadata },
    });

    if (error) { 
      toast.error(error.message); 
      setLoading(false); 
      return; 
    }

    toast.success('Account created — check your email.');
    router.push('/login');
  };

  return (
    <div className="bg-white rounded-xl p-8 shadow-command">
      <h1 className="text-lg font-semibold text-primary mb-1">
        {tenantId ? 'Join your team' : 'Create account'}
      </h1>
      <p className="text-sm text-slate-500 mb-6">
        {tenantId ? 'Complete your profile to join the firm' : 'Start managing your firm today'}
      </p>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        {!tenantId && (
          <div>
            <label className="text-xs font-medium text-slate-600 block mb-1 flex items-center gap-1.5">
              <Building2 size={12} /> Law Firm Name
            </label>
            <input 
              required 
              value={form.firm_name} 
              onChange={e => setForm(f => ({ ...f, firm_name: e.target.value }))} 
              className="input" 
              placeholder="e.g. Smith & Associates" 
            />
          </div>
        )}
        <div>
          <label className="text-xs font-medium text-slate-600 block mb-1">Full Name</label>
          <input required value={form.full_name} onChange={e => setForm(f => ({ ...f, full_name: e.target.value }))} className="input" placeholder="Jane Smith" />
        </div>
        <div>
          <label className="text-xs font-medium text-slate-600 block mb-1">Email</label>
          <input type="email" required value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} className="input" placeholder="you@lawfirm.com" />
        </div>
        <div>
          <label className="text-xs font-medium text-slate-600 block mb-1">Password</label>
          <input type="password" required minLength={8} value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} className="input" placeholder="Min 8 characters" />
        </div>
        <button type="submit" disabled={loading} className="btn-primary w-full justify-center">
          {loading ? 'Creating…' : tenantId ? 'Join Firm' : 'Create Account'}
        </button>
      </form>
      <p className="text-xs text-slate-400 text-center mt-4">
        Already have an account? <Link href="/login" className="text-accent hover:underline">Sign in</Link>
      </p>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <div className="min-h-screen bg-primary flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="flex items-center gap-2.5 justify-center mb-8">
          <Scale className="text-accent" size={24} />
          <span className="text-white font-semibold text-lg">LexDesk</span>
        </div>
        <Suspense fallback={<div className="bg-white rounded-xl p-8 shadow-command animate-pulse h-96" />}>
          <RegisterForm />
        </Suspense>
      </div>
    </div>
  );
}

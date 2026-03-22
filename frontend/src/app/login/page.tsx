'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Scale, 
  Loader2, 
  ShieldCheck, 
  Fingerprint, 
  Lock, 
  Mail, 
  ArrowRight,
  Gavel,
  Building2,
  Globe
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      
      if (error) {
        toast.error(error.message);
        setLoading(false);
      } else if (data.user) {
        toast.success('Identity verified. Accessing vault...');
        window.location.href = '/dashboard';
      }
    } catch (err) {
      toast.error('A secure connection could not be established.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-white font-sans antialiased overflow-hidden">
      {/* Left: Branding & Visual Area */}
      <div className="hidden lg:flex flex-col relative bg-slate-900 p-12 overflow-hidden">
        {/* Abstract geometric background */}
        <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-accent/5 rounded-full blur-3xl -mr-96 -mt-96 animate-pulse" />
        <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-blue-500/5 rounded-full blur-3xl -ml-48 -mb-48" />
        
        <div className="relative z-10 flex items-center gap-3">
          <div className="w-10 h-10 bg-accent rounded-xl flex items-center justify-center shadow-lg shadow-accent/20">
            <Scale className="text-slate-900" size={22} />
          </div>
          <span className="text-white font-black text-xl tracking-tighter uppercase">LexDesk<span className="text-accent text-lg">.</span></span>
        </div>

        <div className="mt-auto relative z-10 max-w-lg">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[10px] font-black text-accent uppercase tracking-[0.2em] mb-6">
            <ShieldCheck size={12} /> Enterprise Grade Security
          </div>
          <h2 className="text-5xl font-black text-white leading-tight tracking-tight">
            The intelligent hub for <span className="text-accent italic font-serif serif italic">modern</span> law firms.
          </h2>
          <p className="text-slate-400 mt-6 text-lg font-medium leading-relaxed">
            Centralize your litigation, automate your registry filings, and synchronize your legal team in one high-performance environment.
          </p>

          <div className="grid grid-cols-3 gap-8 mt-16 pt-8 border-t border-white/5">
            <div>
              <p className="text-2xl font-black text-white tracking-tighter">99.9%</p>
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-1">Uptime SLA</p>
            </div>
            <div>
              <p className="text-2xl font-black text-white tracking-tighter">AES-256</p>
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-1">Encryption</p>
            </div>
            <div>
              <p className="text-2xl font-black text-white tracking-tighter">24/7</p>
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-1">Registry Sync</p>
            </div>
          </div>
        </div>

        <div className="mt-12 flex items-center gap-6 relative z-10">
          <div className="flex -space-x-3">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="w-8 h-8 rounded-full border-2 border-slate-900 bg-slate-800" />
            ))}
          </div>
          <p className="text-xs text-slate-500 font-bold">Trusted by 500+ legal practitioners nationwide.</p>
        </div>
      </div>

      {/* Right: Authentication Form Area */}
      <div className="flex flex-col p-8 md:p-12 lg:p-24 relative justify-center bg-[#fcfcfd]">
        {/* Mobile Header */}
        <div className="lg:hidden absolute top-8 left-8 flex items-center gap-2">
          <div className="w-8 h-8 bg-slate-900 rounded-lg flex items-center justify-center">
            <Scale className="text-accent" size={18} />
          </div>
          <span className="text-slate-900 font-black text-base uppercase tracking-tighter">LexDesk</span>
        </div>

        <div className="max-w-[420px] w-full mx-auto space-y-10">
          <div className="space-y-3">
            <h1 className="text-4xl font-black text-slate-900 tracking-tight leading-none">Firm Gateway</h1>
            <p className="text-slate-500 font-medium text-base">Enter your credentials to access the secure registry.</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-2.5">
              <Label htmlFor="email" className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-1">Professional Email</Label>
              <div className="relative group">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-accent transition-colors">
                  <Mail size={18} />
                </div>
                <Input
                  id="email"
                  type="email"
                  required
                  className="h-14 pl-12 rounded-2xl bg-white border-slate-200 focus:ring-4 focus:ring-accent/10 focus:border-accent transition-all text-base font-bold shadow-sm"
                  placeholder="lawyer@firm.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-2.5">
              <div className="flex justify-between items-center px-1">
                <Label htmlFor="password" className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Security Key</Label>
                <button type="button" className="text-[10px] font-black text-accent uppercase tracking-widest hover:underline transition-all">Recover Key</button>
              </div>
              <div className="relative group">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-accent transition-colors">
                  <Lock size={18} />
                </div>
                <Input
                  id="password"
                  type="password"
                  required
                  className="h-14 pl-12 rounded-2xl bg-white border-slate-200 focus:ring-4 focus:ring-accent/10 focus:border-accent transition-all text-base font-bold shadow-sm"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>

            <div className="flex items-center gap-3 py-2">
              <div className="w-4 h-4 rounded border border-slate-200 flex items-center justify-center cursor-pointer hover:border-accent transition-colors">
                <div className="w-2 h-2 bg-accent rounded-sm" />
              </div>
              <span className="text-xs font-bold text-slate-500">Remember this terminal for 30 days</span>
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="w-full h-14 bg-slate-900 text-white rounded-2xl font-black shadow-xl shadow-slate-200 hover:shadow-2xl hover:shadow-slate-300 hover:-translate-y-0.5 active:translate-y-0 transition-all text-xs uppercase tracking-[0.2em] group"
            >
              {loading ? (
                <Loader2 className="animate-spin" size={24} />
              ) : (
                <div className="flex items-center justify-center gap-3">
                  <span>Verify Identity</span>
                  <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                </div>
              )}
            </Button>
          </form>

          <div className="pt-8 border-t border-slate-100 grid grid-cols-2 gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400 border border-slate-100">
                <Globe size={18} />
              </div>
              <div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-tighter">Region</p>
                <p className="text-[11px] font-bold text-slate-700 uppercase">KE-Nairobi</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400 border border-slate-100">
                <Fingerprint size={18} />
              </div>
              <div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-tighter">Security</p>
                <p className="text-[11px] font-bold text-slate-700 uppercase">Active-SSL</p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="absolute bottom-8 left-0 w-full text-center space-y-4 px-8">
          <div className="flex items-center justify-center gap-6">
            <a href="/privacy" className="text-[9px] font-black text-slate-400 uppercase tracking-widest hover:text-accent transition-colors">Privacy Policy</a>
            <div className="w-1 h-1 rounded-full bg-slate-200" />
            <a href="/terms" className="text-[9px] font-black text-slate-400 uppercase tracking-widest hover:text-accent transition-colors">Terms of Service</a>
          </div>
          <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.3em]">
            © 2026 LexDesk Legal Systems • Confidential
          </p>
        </div>
      </div>
    </div>
  );
}

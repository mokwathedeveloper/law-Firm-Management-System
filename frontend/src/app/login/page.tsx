'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Scale, 
  ShieldCheck, 
  Lock, 
  Mail, 
  ArrowRight
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      
      if (error) {
        toast.error(error.message);
        setLoading(false);
      } else if (data.user) {
        // Manual fallback cookie for middleware
        document.cookie = `sb-force-session=true; path=/; max-age=3600; samesite=lax`;
        toast.success('Identity verified. Accessing vault...');
        setTimeout(() => {
          window.location.href = '/dashboard';
        }, 100);
      } else {
        setLoading(false);
      }
    } catch (err) {
      toast.error('A secure connection could not be established.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-[#f8fafc] font-sans antialiased overflow-hidden">
      {/* Left: Branding & Visual Area (Professional Slate Design) */}
      <div className="hidden lg:flex flex-col relative bg-slate-950 p-12 overflow-hidden border-r border-white/10">
        {/* Animated Background Elements */}
        <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-blue-600/10 rounded-full blur-3xl -mr-96 -mt-96 animate-pulse" />
        <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-indigo-500/10 rounded-full blur-3xl -ml-48 -mb-48" />
        
        <div className="relative z-10 flex items-center gap-3">
          <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-2xl shadow-white/10 border border-white/20">
            <Scale className="text-slate-950" size={26} />
          </div>
          <div className="flex flex-col">
            <span className="text-white font-black text-2xl tracking-tighter uppercase leading-none">LexDesk<span className="text-blue-500">.</span></span>
            <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] mt-1">Enterprise Registry</span>
          </div>
        </div>

        <div className="mt-auto relative z-10 max-w-lg pb-12">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-[10px] font-black text-blue-400 uppercase tracking-[0.2em] mb-8">
            <ShieldCheck size={14} className="animate-pulse" /> System Secure: AES-256 Verified
          </div>
          <h2 className="text-6xl font-black text-white leading-[1.1] tracking-tight mb-8">
            The intelligent hub for <span className="text-blue-400 italic font-serif">modern</span> law firms.
          </h2>
          <p className="text-slate-400 text-xl font-medium leading-relaxed max-w-md">
            Centralize litigation, automate registry filings, and synchronize your legal team in one high-performance environment.
          </p>

          <div className="grid grid-cols-3 gap-12 mt-20 pt-10 border-t border-white/10">
            <div>
              <p className="text-3xl font-black text-white tracking-tighter">99.9<span className="text-blue-500">%</span></p>
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-2">Uptime SLA</p>
            </div>
            <div>
              <p className="text-3xl font-black text-white tracking-tighter">256<span className="text-blue-500">bit</span></p>
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-2">Encryption</p>
            </div>
            <div>
              <p className="text-3xl font-black text-white tracking-tighter">24/7</p>
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-2">Registry Sync</p>
            </div>
          </div>
        </div>

        {/* Global Network Indicator */}
        <div className="mt-12 flex items-center gap-4 relative z-10 opacity-60">
           <div className="flex -space-x-3">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="w-10 h-10 rounded-full border-2 border-slate-950 bg-slate-900 shadow-inner overflow-hidden flex items-center justify-center">
                 <div className="w-full h-full bg-gradient-to-br from-slate-700 to-slate-800" />
              </div>
            ))}
          </div>
          <div className="h-1 w-12 bg-slate-800 rounded-full mx-2" />
          <p className="text-[11px] text-slate-500 font-bold uppercase tracking-widest">
            Trusted by 500+ Top-Tier Firms
          </p>
        </div>
      </div>

      {/* Right: Authentication Form Area (ShadCN Inspired Clean Design) */}
      <div className="flex flex-col p-8 md:p-12 lg:p-24 relative justify-center bg-slate-50/50">
        {/* Mobile Header */}
        <div className="lg:hidden absolute top-10 left-10 flex items-center gap-3">
          <div className="w-10 h-10 bg-slate-950 rounded-xl flex items-center justify-center shadow-xl">
            <Scale className="text-white" size={20} />
          </div>
          <span className="text-slate-950 font-black text-xl uppercase tracking-tighter">LexDesk</span>
        </div>

        <div className="max-w-[440px] w-full mx-auto">
          <Card className="border-none shadow-[0_20px_50px_rgba(0,0,0,0.05)] bg-white rounded-[2.5rem] overflow-hidden">
            <CardHeader className="p-10 pb-2">
              <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center mb-6 border border-slate-100">
                <Lock className="text-slate-900" size={22} />
              </div>
              <CardTitle className="text-3xl font-black text-slate-900 tracking-tight">Firm Gateway</CardTitle>
              <CardDescription className="text-slate-500 text-base font-medium mt-2">
                Secure access for legal practitioners and registry officials.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-10 pt-8">
              <form onSubmit={handleLogin} className="space-y-6">
                <div className="space-y-2.5">
                  <Label htmlFor="email" className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-1">Professional Email</Label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    icon={Mail}
                    required
                    autoComplete="email"
                    placeholder="counsel@firm.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>

                <div className="space-y-2.5">
                  <div className="flex justify-between items-center px-1">
                    <Label htmlFor="password" className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Security Key</Label>
                    <button type="button" className="text-[10px] font-black text-blue-600 uppercase tracking-widest hover:underline transition-all">Forgot Key?</button>
                  </div>
                  <Input
                    id="password"
                    name="password"
                    type="password"
                    icon={Lock}
                    required
                    autoComplete="current-password"
                    placeholder="••••••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>

                <div className="pt-4">
                  <Button 
                    type="submit" 
                    loading={loading}
                    iconRight={ArrowRight}
                    className="w-full h-14 bg-slate-950 text-white rounded-2xl font-black uppercase tracking-[0.2em] text-[10px]"
                  >
                    Authenticate Identity
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

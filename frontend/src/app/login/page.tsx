'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Scale, 
  ShieldCheck, 
  Lock, 
  Mail, 
  ArrowRight,
  Sparkles,
  Zap
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { motion } from 'framer-motion';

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
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-[#f8fafc] font-sans antialiased overflow-hidden selection:bg-blue-500/10 selection:text-blue-900">
      {/* Left: Editorial Branding */}
      <div className="hidden lg:flex flex-col relative bg-slate-950 p-16 overflow-hidden">
        {/* Organic Background Texture */}
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")` }} />
        <div className="absolute top-0 right-0 w-[1000px] h-[1000px] bg-blue-600/10 rounded-full blur-[150px] -mr-96 -mt-96 animate-pulse" />
        <div className="absolute bottom-0 left-0 w-[800px] h-[800px] bg-indigo-500/10 rounded-full blur-[120px] -ml-48 -mb-48" />
        
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative z-10 flex items-center gap-4"
        >
          <div className="w-14 h-14 rounded-[1.5rem] bg-white flex items-center justify-center shadow-2xl border border-white/10 group hover:rotate-6 transition-transform duration-700">
            <Scale className="text-slate-950" size={28} strokeWidth={2.5} />
          </div>
          <div className="flex flex-col">
            <span className="text-white font-black text-3xl tracking-tighter uppercase leading-none">LexDesk<span className="text-blue-500">.</span></span>
            <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.4em] mt-1.5">Intelligence Agency</span>
          </div>
        </motion.div>

        <div className="mt-auto relative z-10 max-w-xl pb-12">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="inline-flex items-center gap-2.5 px-5 py-2 rounded-full bg-blue-500/10 border border-blue-500/20 text-[10px] font-black text-blue-400 uppercase tracking-[0.25em] mb-10"
          >
            <ShieldCheck size={14} className="animate-pulse" /> System Secure: AES-256 Verified
          </motion.div>
          
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-7xl font-black text-white leading-[0.95] tracking-tighter mb-10"
          >
            Tactical hub for <span className="text-blue-500 font-serif-organic italic opacity-90">modern</span> litigation.
          </motion.h2>
          
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="text-slate-400 text-xl font-medium leading-relaxed max-w-md"
          >
            High-performance registry synchronization for top-tier legal practitioners.
          </motion.p>

          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="grid grid-cols-3 gap-16 mt-20 pt-12 border-t border-white/5"
          >
            <div>
              <p className="text-4xl font-black text-white tracking-tighter">99.9<span className="text-blue-500">%</span></p>
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-2">SLA Uptime</p>
            </div>
            <div>
              <p className="text-4xl font-black text-white tracking-tighter">256<span className="text-blue-500">bit</span></p>
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-2">Encryption</p>
            </div>
            <div>
              <p className="text-4xl font-black text-white tracking-tighter">Real<span className="text-blue-500">Time</span></p>
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-2">Registry</p>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Right: Authentication Interface */}
      <div className="flex flex-col p-8 md:p-12 lg:p-24 relative justify-center bg-slate-50/30">
        <div className="absolute inset-0 opacity-[0.4] pointer-events-none" style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")` }} />
        
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-[480px] w-full mx-auto relative z-10"
        >
          <div className="card-organic p-12 bg-white shadow-[0_40px_80px_-20px_rgba(0,0,0,0.08)] border-slate-100">
            <div className="mb-12">
              <div className="w-14 h-14 rounded-2xl bg-slate-950 flex items-center justify-center mb-8 shadow-xl">
                <Lock className="text-white" size={24} strokeWidth={2.5} />
              </div>
              <h3 className="text-4xl font-black text-slate-950 tracking-tighter">Firm Gateway</h3>
              <p className="text-slate-500 text-base font-medium mt-3 leading-relaxed">
                Secure access for authorized legal practitioners and registry officials.
              </p>
            </div>

            <form onSubmit={handleLogin} className="space-y-8">
              <div className="space-y-3">
                <Label htmlFor="email" className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 ml-1">Professional Email</Label>
                <div className="relative group">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-blue-600 transition-colors" size={18} />
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="counsel@firm.com"
                    className="pl-12 h-14 rounded-2xl border-slate-200/60 bg-slate-50/50 focus:bg-white transition-all font-bold text-slate-900"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex justify-between items-center px-1">
                  <Label htmlFor="password" className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">Security Key</Label>
                  <button type="button" className="text-[10px] font-black text-blue-600 uppercase tracking-widest hover:underline transition-all">Recover Key</button>
                </div>
                <div className="relative group">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-blue-600 transition-colors" size={18} />
                  <Input
                    id="password"
                    name="password"
                    type="password"
                    required
                    autoComplete="current-password"
                    placeholder="••••••••••••"
                    className="pl-12 h-14 rounded-2xl border-slate-200/60 bg-slate-50/50 focus:bg-white transition-all font-bold text-slate-900"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
              </div>

              <div className="pt-6">
                <Button 
                  type="submit" 
                  disabled={loading}
                  className="button-organic w-full h-16 text-[11px]"
                >
                  {loading ? 'Authenticating Identity...' : 'Unlock Firm Access'}
                  {!loading && <ArrowRight size={18} className="ml-3 group-hover:translate-x-1 transition-transform" strokeWidth={3} />}
                </Button>
              </div>
            </form>
          </div>
          
          <div className="mt-12 text-center">
             <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] flex items-center justify-center gap-3">
                <Zap size={14} className="text-amber-500" /> Powered by LexDesk Intelligence
             </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

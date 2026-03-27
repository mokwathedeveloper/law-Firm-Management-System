'use client';
import { Bell, Plus, Search, User, Settings, LogOut, Menu, Command, Clock, ShieldCheck, Zap } from 'lucide-react';
import { useSidebar } from '@/hooks/useSidebar';
import { useCommandPalette } from '@/hooks/useCommandPalette';
import { cn } from '@/lib/utils';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuLabel, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export function TopBar() {
  const { setMobileOpen } = useSidebar();
  const { open } = useCommandPalette();
  const { user, signOut } = useCurrentUser();
  const [time, setTime] = useState(new Date());
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const initials = user?.full_name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || '??';

  return (
    <header className="h-20 border-b border-slate-100 bg-white/40 backdrop-blur-xl flex items-center justify-between px-8 sticky top-0 z-30 overflow-hidden">
      {/* Search & Command Center */}
      <div className="flex items-center gap-6 flex-1">
        <button 
          onClick={() => setMobileOpen(true)}
          className="lg:hidden p-2.5 rounded-xl bg-slate-900 text-white shadow-lg active:scale-95 transition-all"
        >
          <Menu size={20} strokeWidth={2.5} />
        </button>

        <div className="hidden md:flex items-center gap-4 group">
           <div className="h-10 px-4 rounded-xl bg-slate-50 border border-slate-100 flex items-center gap-3 text-slate-400 group-hover:border-slate-200 transition-all cursor-pointer shadow-inner" onClick={open}>
              <Search size={16} strokeWidth={3} />
              <span className="text-[10px] font-black uppercase tracking-widest">Global Intelligence Search</span>
              <kbd className="ml-4 flex items-center gap-1 px-2 py-0.5 rounded-md bg-white border border-slate-200 text-[9px] font-black text-slate-400">
                 <Command size={10} /> K
              </kbd>
           </div>
        </div>
      </div>

      {/* Center Registry Clock */}
      <div className="hidden xl:flex items-center gap-8 absolute left-1/2 -translate-x-1/2">
         <div className="flex items-center gap-3">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shadow-glow-success" />
            <span className="text-[9px] font-black text-slate-400 uppercase tracking-[0.3em]">Registry Synchronized</span>
         </div>
         <div className="h-4 w-px bg-slate-100" />
         <div className="flex items-center gap-3 text-slate-900">
            <Clock size={14} strokeWidth={3} className="text-blue-600" />
            {mounted ? (
              <span className="text-xs font-black font-mono tracking-widest">{format(time, 'HH:mm:ss')}</span>
            ) : (
              <span className="text-xs font-black font-mono tracking-widest opacity-0">00:00:00</span>
            )}
         </div>
      </div>

      {/* Action Utilities */}
      <div className="flex items-center gap-4">
        {/* Status Badge */}
        <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-50 border border-blue-100/50 shadow-sm mr-2">
           <ShieldCheck size={14} className="text-blue-600" strokeWidth={2.5} />
           <span className="text-[9px] font-black text-blue-700 uppercase tracking-widest">Secure Session</span>
        </div>

        {/* Notifications */}
        <Button variant="ghost" size="icon" className="h-11 w-11 rounded-xl relative text-slate-400 hover:text-slate-900 hover:bg-slate-50 transition-all">
          <Bell size={20} strokeWidth={2.5} />
          <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-blue-600 rounded-full border-2 border-white shadow-sm" />
        </Button>

        <div className="h-8 w-px bg-slate-100 mx-2" />

        {/* Identity & Control */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="flex items-center gap-3 p-1 rounded-2xl hover:bg-slate-50 transition-all group outline-none">
              <Avatar className="h-10 w-10 rounded-xl border-2 border-white shadow-premium group-hover:scale-105 transition-transform">
                <AvatarImage src={user?.avatar_url} />
                <AvatarFallback className="bg-slate-950 text-blue-500 text-[10px] font-black">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div className="hidden lg:block text-left mr-2">
                <p className="text-[11px] font-black text-slate-900 uppercase tracking-tighter leading-none">{user?.full_name?.split(' ')[0]}</p>
                <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mt-1.5">{user?.role?.replace('_', ' ')}</p>
              </div>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-64 rounded-2xl shadow-premium border-slate-100 p-2 animate-in fade-in zoom-in-95 duration-200">
            <DropdownMenuLabel className="px-4 py-3">
              <p className="text-[9px] font-black text-slate-400 uppercase tracking-[0.3em]">Account Identity</p>
              <p className="text-sm font-black text-slate-900 mt-1 truncate">{user?.email}</p>
            </DropdownMenuLabel>
            <DropdownMenuSeparator className="bg-slate-50 mx-2" />
            <div className="p-1 space-y-1">
              <DropdownMenuItem className="rounded-xl py-3 px-4 cursor-pointer font-black text-[10px] uppercase tracking-widest text-slate-600 focus:bg-slate-50 group">
                <User className="mr-3 h-4 w-4 text-slate-400 group-hover:text-blue-600 transition-colors" /> Profile Intelligence
              </DropdownMenuItem>
              <DropdownMenuItem className="rounded-xl py-3 px-4 cursor-pointer font-black text-[10px] uppercase tracking-widest text-slate-600 focus:bg-slate-50 group">
                <Zap className="mr-3 h-4 w-4 text-slate-400 group-hover:text-amber-500 transition-colors" /> Personal Workflow
              </DropdownMenuItem>
              <DropdownMenuItem className="rounded-xl py-3 px-4 cursor-pointer font-black text-[10px] uppercase tracking-widest text-slate-600 focus:bg-slate-50 group">
                <Settings className="mr-3 h-4 w-4 text-slate-400 group-hover:text-slate-900 transition-colors" /> Registry Setup
              </DropdownMenuItem>
            </div>
            <DropdownMenuSeparator className="bg-slate-50 mx-2" />
            <div className="p-1">
              <DropdownMenuItem onClick={signOut} className="rounded-xl py-3 px-4 cursor-pointer font-black text-[10px] uppercase tracking-widest text-rose-600 focus:bg-rose-50 focus:text-rose-700">
                <LogOut className="mr-3 h-4 w-4" /> Terminate Session
              </DropdownMenuItem>
            </div>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}

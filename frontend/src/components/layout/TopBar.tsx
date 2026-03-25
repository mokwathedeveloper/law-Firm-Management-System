'use client';
import { Bell, Plus, Search, User, Settings, LogOut, Menu, Command } from 'lucide-react';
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
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import Link from 'next/link';

function getInitials(name?: string, email?: string): string {
  if (name) {
    const parts = name.trim().split(' ');
    return parts.length >= 2 ? `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase() : parts[0].slice(0, 2).toUpperCase();
  }
  return email ? email.slice(0, 2).toUpperCase() : '??';
}

export function TopBar() {
  const { open } = useCommandPalette();
  const { user, signOut } = useCurrentUser();
  const { toggleMobile } = useSidebar();

  const initials = getInitials(user?.full_name, user?.email);

  return (
    <header className="h-24 bg-white/60 backdrop-blur-2xl border-b border-slate-100/50 flex items-center gap-8 px-8 lg:px-12 shrink-0 sticky top-0 z-30 shadow-soft">
      <button 
        onClick={toggleMobile}
        className="lg:hidden p-3 text-slate-500 hover:bg-white hover:shadow-premium rounded-2xl shrink-0 transition-all active:scale-95 border border-transparent hover:border-slate-100"
      >
        <Menu size={24} />
      </button>

      <div className="flex-1 flex items-center">
        <button
          onClick={open}
          className={cn(
            'flex items-center gap-5 px-6 py-3 rounded-[1.5rem] border border-slate-200/60 transition-all duration-500',
            'text-sm text-slate-400 bg-white/40 hover:bg-white hover:border-slate-900/10 hover:shadow-premium',
            'flex-1 max-w-2xl text-left group overflow-hidden relative'
          )}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-blue-500/0 via-blue-500/5 to-blue-500/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />
          <Search size={20} strokeWidth={2.5} className="group-hover:text-slate-900 group-hover:scale-110 transition-all duration-500 relative z-10" />
          <span className="flex-1 font-bold tracking-tight text-slate-400 group-hover:text-slate-600 transition-colors relative z-10">Search matters, documents, or legal intelligence…</span>
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-white border border-slate-100 rounded-xl shadow-premium relative z-10 group-hover:border-slate-200 transition-colors">
            <Command size={11} strokeWidth={3} className="text-slate-400" />
            <span className="text-[10px] font-black text-slate-400">K</span>
          </div>
        </button>
      </div>

      <div className="flex items-center gap-8 ml-auto">
        <button className="relative p-3.5 text-slate-400 hover:text-slate-900 transition-all rounded-2xl hover:bg-white group border border-transparent hover:border-slate-100 shadow-sm hover:shadow-premium">
          <Bell size={24} strokeWidth={2.5} className="group-hover:rotate-12 transition-transform duration-500" />
          <span className="absolute top-3.5 right-3.5 w-3 h-3 bg-blue-600 rounded-full border-2 border-white shadow-glow animate-pulse" />
        </button>
        
        <div className="h-10 w-px bg-slate-100/50" />

        <DropdownMenu>
          <DropdownMenuTrigger className="focus:outline-none group">
            <div className="flex items-center gap-5 cursor-pointer">
              <div className="hidden lg:flex flex-col items-end text-right">
                <span className="text-base font-black text-slate-900 leading-none group-hover:text-blue-600 transition-colors tracking-tighter">{user?.full_name || user?.email?.split('@')[0] || 'Counsel'}</span>
                <span className="text-[10px] text-slate-400 font-black uppercase tracking-[0.2em] mt-2 flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-glow" />
                  {user?.role?.replace('_', ' ')} Registry
                </span>
              </div>
              <div className="relative p-1 rounded-[1.5rem] border border-transparent group-hover:border-slate-100 transition-all duration-500 group-hover:bg-white group-hover:shadow-premium">
                <Avatar className="h-12 w-12 rounded-[1.25rem] border-2 border-white shadow-premium overflow-hidden group-hover:scale-105 duration-500">
                  <AvatarImage src={user?.avatar_url} alt={user?.full_name || 'User'} className="rounded-[1.25rem]" />
                  <AvatarFallback className="bg-slate-950 text-white text-[11px] font-black uppercase rounded-[1.25rem]">
                    {initials}
                  </AvatarFallback>
                </Avatar>
              </div>
            </div>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-80 mt-6 p-3 rounded-[2.5rem] shadow-premium border-slate-100/50 animate-in fade-in zoom-in-95 duration-500 backdrop-blur-xl bg-white/90">
            <DropdownMenuLabel className="font-normal p-6 pb-4">
              <div className="flex flex-col space-y-2">
                <p className="text-base font-black leading-none text-slate-900 tracking-tighter">{user?.full_name || 'User Profile'}</p>
                <p className="text-[11px] leading-none text-slate-400 truncate font-black mt-1 uppercase tracking-[0.1em]">
                  {user?.email}
                </p>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator className="bg-slate-100/50 mx-4 my-2" />
            <div className="p-2 space-y-1">
              <DropdownMenuItem asChild className="cursor-pointer py-4 px-5 rounded-[1.5rem] focus:bg-slate-50 transition-all group/item">
                <Link href="/settings" className="flex items-center w-full">
                  <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center mr-4 border border-slate-100 group-hover/item:bg-white group-hover/item:shadow-sm transition-all">
                    <User className="h-5 w-5 text-slate-600" strokeWidth={2.5} />
                  </div>
                  <span className="text-[13px] font-black text-slate-700 uppercase tracking-widest">My Identity</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild className="cursor-pointer py-4 px-5 rounded-[1.5rem] focus:bg-slate-50 transition-all group/item">
                <Link href="/settings" className="flex items-center w-full">
                  <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center mr-4 border border-slate-100 group-hover/item:bg-white group-hover/item:shadow-sm transition-all">
                    <Settings className="h-5 w-5 text-slate-600" strokeWidth={2.5} />
                  </div>
                  <span className="text-[13px] font-black text-slate-700 uppercase tracking-widest">Global Registry</span>
                </Link>
              </DropdownMenuItem>
            </div>
            <DropdownMenuSeparator className="bg-slate-100/50 mx-4 my-2" />
            <div className="p-2">
              <DropdownMenuItem 
                onClick={signOut} 
                className="cursor-pointer py-4 px-5 rounded-[1.5rem] text-rose-600 focus:text-rose-700 focus:bg-rose-50 transition-all font-black group/logout"
              >
                <div className="w-10 h-10 rounded-xl bg-rose-50 flex items-center justify-center mr-4 border border-rose-100 group-hover/logout:bg-rose-100 transition-all">
                  <LogOut className="h-5 w-5" strokeWidth={2.5} />
                </div>
                <span className="text-[13px] font-black uppercase tracking-widest">Terminate Session</span>
              </DropdownMenuItem>
            </div>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}

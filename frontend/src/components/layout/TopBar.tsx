'use client';
import { Bell, Plus, Search, User, Settings, LogOut, Menu } from 'lucide-react';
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
    <header className="h-16 bg-white/80 backdrop-blur-xl border-b border-slate-100 flex items-center gap-4 px-4 lg:px-8 shrink-0 sticky top-0 z-30 shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
      <button 
        onClick={toggleMobile}
        className="lg:hidden p-2 text-slate-500 hover:bg-slate-50 rounded-xl shrink-0 transition-colors"
      >
        <Menu size={20} />
      </button>

      <button
        onClick={open}
        className={cn(
          'flex items-center gap-3 px-4 py-2 rounded-xl border border-slate-200 transition-all duration-200',
          'text-sm text-slate-400 bg-slate-50/50 hover:bg-white hover:border-slate-300 hover:shadow-md',
          'flex-1 max-w-md text-left group'
        )}
      >
        <Search size={16} className="group-hover:text-accent transition-colors" />
        <span className="flex-1 font-medium">Search cases, documents, or team members…</span>
        <kbd className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 bg-white border border-slate-200 rounded-lg text-[10px] font-mono font-bold text-slate-400 shadow-sm">
          <span className="text-xs">⌘</span>K
        </kbd>
      </button>

      <div className="flex items-center gap-4 ml-auto">
        <button className="relative p-2.5 text-slate-400 hover:text-slate-900 transition-all rounded-xl hover:bg-slate-50 group">
          <Bell size={20} className="group-hover:rotate-12 transition-transform" />
          <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-accent rounded-full border-2 border-white shadow-sm" />
        </button>
        
        <button className="hidden sm:flex items-center gap-2 bg-slate-900 text-white font-bold px-5 py-2.5 rounded-xl text-xs uppercase tracking-widest shadow-lg shadow-slate-900/10 hover:shadow-slate-900/20 hover:-translate-y-0.5 active:translate-y-0 transition-all">
          <Plus size={16} />
          New Case
        </button>
        
        <div className="ml-2 pl-6 border-l border-slate-100 h-8 flex items-center">
          <DropdownMenu>
            <DropdownMenuTrigger className="focus:outline-none group">
              <div className="flex items-center gap-3 cursor-pointer">
                <Avatar className="h-9 w-9 ring-4 ring-transparent group-hover:ring-slate-50 transition-all border border-slate-200">
                  <AvatarImage src={user?.avatar_url} alt={user?.full_name || 'User'} />
                  <AvatarFallback className="bg-slate-100 text-slate-600 text-xs font-bold uppercase">
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <div className="hidden lg:flex flex-col items-start text-left">
                  <span className="text-sm font-bold text-slate-900 leading-none group-hover:text-accent transition-colors">{user?.full_name || 'Counsel'}</span>
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">{user?.role?.replace('_', ' ')}</span>
                </div>
              </div>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-64 mt-3 p-1.5 rounded-2xl shadow-premium border-slate-100 animate-in fade-in zoom-in-95 duration-200">
              <DropdownMenuLabel className="font-normal p-3">
                <div className="flex flex-col space-y-1">
                  <p className="text-sm font-bold leading-none text-slate-900">{user?.full_name || 'User Profile'}</p>
                  <p className="text-xs leading-none text-slate-400 truncate font-medium mt-1">
                    {user?.email}
                  </p>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator className="bg-slate-50" />
              <DropdownMenuItem asChild className="cursor-pointer py-2.5 px-3 rounded-xl focus:bg-slate-50">
                <Link href="/settings" className="flex items-center w-full">
                  <User className="mr-3 h-4 w-4 text-slate-400" />
                  <span className="text-sm font-semibold text-slate-700">My Profile</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild className="cursor-pointer py-2.5 px-3 rounded-xl focus:bg-slate-50">
                <Link href="/settings" className="flex items-center w-full">
                  <Settings className="mr-3 h-4 w-4 text-slate-400" />
                  <span className="text-sm font-semibold text-slate-700">Settings</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator className="bg-slate-50" />
              <DropdownMenuItem 
                onClick={signOut} 
                className="cursor-pointer py-2.5 px-3 rounded-xl text-red-600 focus:text-red-700 focus:bg-red-50 transition-colors"
              >
                <LogOut className="mr-3 h-4 w-4" />
                <span className="text-sm font-bold">Sign out</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}

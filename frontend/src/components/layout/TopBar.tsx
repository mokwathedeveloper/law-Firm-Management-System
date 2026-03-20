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
    <header className="h-16 bg-white/80 backdrop-blur-md border-b border-border flex items-center gap-4 px-4 lg:px-6 shrink-0 sticky top-0 z-30 shadow-sm">
      <button 
        onClick={toggleMobile}
        className="lg:hidden p-2 text-slate-500 hover:bg-slate-100 rounded-md shrink-0"
      >
        <Menu size={20} />
      </button>

      <button
        onClick={open}
        className={cn(
          'flex items-center gap-2 px-4 py-2 rounded-full border border-border transition-all duration-200',
          'text-sm text-muted-foreground bg-muted/50 hover:bg-muted hover:border-slate-300',
          'flex-1 max-w-md text-left shadow-inner group'
        )}
      >
        <Search size={16} className="group-hover:text-accent transition-colors" />
        <span className="flex-1">Search cases, documents, or team members…</span>
        <kbd className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 bg-white border border-border rounded text-[10px] font-mono font-bold text-muted-foreground shadow-sm">
          <span className="text-xs">⌘</span>K
        </kbd>
      </button>

      <div className="flex items-center gap-3 ml-auto">
        <button className="relative p-2 text-muted-foreground hover:text-primary transition-all rounded-full hover:bg-muted group">
          <Bell size={20} className="group-hover:rotate-12 transition-transform" />
          <span className="absolute top-2 right-2 w-2.5 h-2.5 bg-accent rounded-full border-2 border-white shadow-sm" />
        </button>
        
        <button className="hidden sm:flex items-center gap-2 bg-accent text-accent-foreground font-bold px-4 py-2 rounded-lg text-xs uppercase tracking-widest shadow-lg shadow-accent/20 hover:shadow-accent/40 hover:-translate-y-0.5 transition-all">
          <Plus size={16} />
          New Case
        </button>
        
        <div className="ml-2 pl-4 border-l border-border h-8 flex items-center">
          <DropdownMenu>
            <DropdownMenuTrigger className="focus:outline-none group">
              <div className="flex items-center gap-3 cursor-pointer">
                <Avatar className="h-9 w-9 ring-2 ring-transparent group-hover:ring-accent/20 transition-all border border-border">
                  <AvatarImage src={user?.avatar_url} alt={user?.full_name || 'User'} />
                  <AvatarFallback className="bg-primary text-primary-foreground text-xs font-bold">
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <div className="hidden lg:flex flex-col items-start text-left">
                  <span className="text-sm font-bold text-slate-900 leading-none">{user?.full_name || 'Counsel'}</span>
                  <span className="text-[10px] text-muted-foreground font-medium uppercase tracking-tighter mt-1">{user?.role?.replace('_', ' ')}</span>
                </div>
              </div>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-60 mt-2 p-1 font-sans shadow-xl border-border">
              <DropdownMenuLabel className="font-normal p-3">
                <div className="flex flex-col space-y-1">
                  <p className="text-sm font-bold leading-none text-slate-900">{user?.full_name || 'User Profile'}</p>
                  <p className="text-xs leading-none text-muted-foreground truncate font-medium">
                    {user?.email}
                  </p>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild className="cursor-pointer py-2 focus:bg-slate-50">
                <Link href="/settings" className="flex items-center w-full">
                  <User className="mr-3 h-4 w-4 text-slate-400" />
                  <span className="text-sm font-medium">My Profile</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild className="cursor-pointer py-2 focus:bg-slate-50">
                <Link href="/settings" className="flex items-center w-full">
                  <Settings className="mr-3 h-4 w-4 text-slate-400" />
                  <span className="text-sm font-medium">Settings</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem 
                onClick={signOut} 
                className="cursor-pointer py-2 text-red-600 focus:text-red-700 focus:bg-red-50 transition-colors"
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

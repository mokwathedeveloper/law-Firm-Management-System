'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  LayoutDashboard, Briefcase, Users, CheckSquare, Calendar,
  FileText, Archive, UsersRound, BarChart3, Settings, Scale, ChevronLeft, LogOut, X, Building2, History, ChevronRight
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { useSidebar } from '@/hooks/useSidebar';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

const NAV = [
  { href: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/admin/tenants', icon: Building2, label: 'Administration', permission: 'tenant:read' },
  { href: '/cases', icon: Briefcase, label: 'Cases', permission: 'case:read' },
  { href: '/clients', icon: Users, label: 'Clients', permission: 'client:read' },
  { href: '/tasks', icon: CheckSquare, label: 'Tasks', permission: 'task:read' },
  { href: '/calendar', icon: Calendar, label: 'Calendar', permission: 'hearing:read' },
  { href: '/documents', icon: FileText, label: 'Documents', permission: 'document:read' },
  { href: '/activities', icon: History, label: 'Audit Trail', permission: 'analytics:read' },
  { href: '/archive', icon: Archive, label: 'Archive', permission: 'archive:read' },
  { href: '/team', icon: UsersRound, label: 'Team', permission: 'team:read' },
  { href: '/reports', icon: BarChart3, label: 'Reports', permission: 'analytics:read' },
];

export function Sidebar() {
  const pathname = usePathname();
  const { collapsed, setCollapsed, mobileOpen, setMobileOpen } = useSidebar();
  const { user, can, loading, signOut } = useCurrentUser();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname, setMobileOpen]);

  const initials = user?.full_name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || '??';

  const sidebarContent = (
    <>
      {/* Logo Area */}
      <div className="flex items-center justify-between px-6 h-20 border-b border-white/[0.03] bg-slate-950/20">
        <Link href="/dashboard" className="flex items-center gap-3 group">
          <div className="w-9 h-9 rounded-xl bg-accent flex items-center justify-center shrink-0 shadow-lg shadow-accent/20 transition-all group-hover:scale-110 group-hover:rotate-3 cursor-pointer">
            <Scale className="text-slate-900" size={20} />
          </div>
          {(!collapsed || mobileOpen) && (
            <div className="min-w-0 animate-in fade-in slide-in-from-left-2 duration-500">
              <span className="text-white font-black text-lg tracking-tighter block leading-none">LexDesk<span className="text-accent">.</span></span>
              <span className="text-[9px] text-slate-500 font-black uppercase tracking-[0.2em] leading-tight mt-1 block">Firm OS</span>
            </div>
          )}
        </Link>
        {mobileOpen && (
          <button onClick={() => setMobileOpen(false)} className="lg:hidden text-slate-400 hover:text-white transition-colors">
            <X size={20} />
          </button>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-8 space-y-1.5 overflow-y-auto custom-scrollbar select-none">
        {NAV.map(({ href, icon: Icon, label, permission }) => {
          const isSuperAdmin = user?.role === 'super_admin';
          const hasAccess = !permission || isSuperAdmin || can(permission);
          
          if (!loading && !hasAccess) return null;
          
          const active = pathname === href || pathname.startsWith(href + '/');
          return (
            <Link key={href} href={href}
              className={cn(
                'sidebar-item group relative h-11 px-3 flex items-center gap-3 rounded-xl transition-all duration-300',
                active 
                  ? 'bg-white/5 text-white font-bold shadow-sm' 
                  : 'text-slate-500 hover:text-slate-200 hover:bg-white/[0.02]',
                collapsed && !mobileOpen && 'justify-center px-0'
              )}
              title={collapsed && !mobileOpen ? label : undefined}
            >
              <Icon size={19} className={cn('shrink-0 transition-all duration-300 group-hover:scale-110', active ? 'text-accent shadow-accent/20' : 'opacity-70')} />
              {(!collapsed || mobileOpen) && (
                <span className="text-[13px] tracking-tight flex-1">{label}</span>
              )}
              {active && (!collapsed || mobileOpen) && (
                <div className="w-1 h-1 rounded-full bg-accent animate-pulse shadow-[0_0_8px_rgba(201,162,39,0.8)]" />
              )}
              {active && collapsed && !mobileOpen && (
                <div className="absolute right-0 w-1 h-6 bg-accent rounded-l-full" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Footer Area with Identity */}
      <div className="px-3 pb-6 pt-4 border-t border-white/[0.03] space-y-4 bg-slate-950/10">
        <div className={cn(
          "flex items-center gap-3 p-2 rounded-2xl transition-all duration-300",
          collapsed && !mobileOpen ? "justify-center" : "bg-white/[0.03] border border-white/[0.02]"
        )}>
          <Avatar className="h-9 w-9 rounded-xl border border-white/10 shrink-0">
            <AvatarImage src={user?.avatar_url} className="rounded-xl" />
            <AvatarFallback className="bg-slate-800 text-accent text-[10px] font-black rounded-xl">
              {initials}
            </AvatarFallback>
          </Avatar>
          {(!collapsed || mobileOpen) && (
            <div className="min-w-0 flex-1 pr-2">
              <p className="text-[11px] font-black text-white truncate leading-none uppercase tracking-tighter">{user?.full_name || 'Counsel'}</p>
              <p className="text-[9px] text-slate-500 font-bold truncate mt-1 uppercase tracking-widest">{user?.role?.replace('_', ' ')}</p>
            </div>
          )}
        </div>

        <div className="space-y-1">
          <Link href="/settings"
            className={cn(
              'group relative h-10 px-3 flex items-center gap-3 rounded-xl transition-all duration-300',
              pathname === '/settings' ? 'bg-accent/10 text-accent font-bold' : 'text-slate-500 hover:text-white hover:bg-white/5',
              collapsed && !mobileOpen && 'justify-center px-0'
            )}
          >
            <Settings size={18} className="shrink-0 group-hover:rotate-90 transition-transform duration-500" />
            {(!collapsed || mobileOpen) && <span className="text-[12px] font-bold">Preferences</span>}
          </Link>
          
          <button
            onClick={() => setCollapsed(!collapsed)}
            className={cn(
              'group relative h-10 px-3 flex items-center gap-3 rounded-xl transition-all w-full text-slate-500 hover:text-white hover:bg-white/5 hidden lg:flex',
              collapsed && 'justify-center px-0'
            )}
          >
            <ChevronLeft size={18} className={cn('shrink-0 transition-transform duration-500', collapsed && 'rotate-180')} />
            {!collapsed && <span className="text-[12px] font-bold">Minimize Navigation</span>}
          </button>

          <button
            onClick={signOut}
            className={cn(
              'group relative h-10 px-3 flex items-center gap-3 rounded-xl transition-all w-full text-slate-500 hover:text-red-400 hover:bg-red-500/5',
              collapsed && !mobileOpen && 'justify-center px-0'
            )}
            title={collapsed && !mobileOpen ? 'Sign out' : undefined}
          >
            <LogOut size={18} className="shrink-0 group-hover:translate-x-0.5 transition-transform" />
            {(!collapsed || mobileOpen) && <span className="text-[12px] font-bold">Terminate Session</span>}
          </button>
        </div>
      </div>
    </>
  );

  if (!mounted) {
    return (
      <aside className="hidden lg:flex flex-col bg-primary border-r border-white/5 shrink-0 h-screen sticky top-0 z-40 w-[260px]" />
    );
  }

  return (
    <>
      {/* Desktop Sidebar */}
      <aside 
        className={cn(
          'hidden lg:flex flex-col bg-slate-900 border-r border-white/[0.02] transition-all duration-500 ease-in-out shrink-0 h-screen sticky top-0 z-40 shadow-2xl overflow-hidden',
          collapsed ? 'w-[80px]' : 'w-[280px]'
        )}
      >
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar Overlay */}
      {mobileOpen && (
        <div 
          className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-[50] lg:hidden animate-in fade-in duration-500"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Mobile Sidebar Drawer */}
      <aside 
        className={cn(
          'fixed inset-y-0 left-0 w-[300px] bg-slate-900 z-[60] lg:hidden transition-transform duration-500 cubic-bezier(0.4, 0, 0.2, 1) flex flex-col shadow-2xl border-r border-white/5',
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        {sidebarContent}
      </aside>
    </>
  );
}

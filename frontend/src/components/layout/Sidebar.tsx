'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  LayoutDashboard, Briefcase, Users, CheckSquare, Calendar, Plus,
  FileText, Archive, UsersRound, BarChart3, Settings, Scale, ChevronLeft, LogOut, X, Building2, History, ChevronRight,
  ShieldCheck, Zap, HelpCircle
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { useSidebar } from '@/hooks/useSidebar';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { motion } from 'framer-motion';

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
    <div className="flex flex-col h-full bg-slate-950">
      {/* Logo Area */}
      <div className="flex items-center justify-between px-8 h-28 border-b border-white/[0.03] bg-black/20 backdrop-blur-md">
        <Link href="/dashboard" className="flex items-center gap-5 group">
          <div className="w-12 h-12 rounded-[1.5rem] bg-white flex items-center justify-center shrink-0 shadow-[0_0_30px_rgba(59,130,246,0.2)] transition-all group-hover:scale-110 group-hover:rotate-6 cursor-pointer border border-white/10 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-transparent" />
            <Scale className="text-slate-900 relative z-10" size={26} strokeWidth={2.5} />
          </div>
          {(!collapsed || mobileOpen) && (
            <motion.div 
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="min-w-0"
            >
              <span className="text-white font-black text-2xl tracking-tighter block leading-none">LexDesk<span className="text-blue-500">.</span></span>
              <span className="text-[9px] text-slate-500 font-black uppercase tracking-[0.4em] leading-tight mt-2 block">Firm Intelligence</span>
            </motion.div>
          )}
        </Link>
        {mobileOpen && (
          <button onClick={() => setMobileOpen(false)} className="lg:hidden text-slate-400 hover:text-white transition-all p-2.5 rounded-xl bg-white/5 hover:bg-white/10">
            <X size={22} />
          </button>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-5 py-10 space-y-2 overflow-y-auto custom-scrollbar select-none">
        {/* Create Quick Action */}
        <div className={cn("mb-10 px-2", collapsed && !mobileOpen ? "px-0" : "")}>
          <Link 
            href="/cases?new=true"
            className={cn(
              "flex items-center gap-4 w-full bg-blue-600 text-white font-black p-4 rounded-[1.25rem] transition-all shadow-2xl shadow-blue-900/40 hover:bg-blue-500 hover:shadow-blue-500/40 hover:-translate-y-1 active:scale-95 group relative overflow-hidden",
              collapsed && !mobileOpen ? "px-0 justify-center h-14 w-14 mx-auto" : ""
            )}
            title={collapsed && !mobileOpen ? "Register New Matter" : undefined}
          >
            <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/10 to-white/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />
            <Plus size={24} strokeWidth={3} className="shrink-0 group-hover:rotate-90 transition-transform duration-500 relative z-10" />
            {(!collapsed || mobileOpen) && (
              <span className="text-[10px] uppercase tracking-[0.25em] font-black relative z-10">Register Matter</span>
            )}
          </Link>
        </div>

        <div className="space-y-2">
          {NAV.map(({ href, icon: Icon, label, permission }) => {
            const isSuperAdmin = user?.role === 'super_admin';
            const hasAccess = !permission || isSuperAdmin || can(permission);
            
            if (!loading && !hasAccess) return null;
            
            const active = pathname === href || pathname.startsWith(href + '/');
            return (
              <Link key={href} href={href}
                className={cn(
                  'sidebar-item group relative h-14 px-4 flex items-center gap-5 rounded-[1.25rem] transition-all duration-500 ease-out',
                  active 
                    ? 'bg-white/10 text-white font-black shadow-2xl backdrop-blur-xl border border-white/5' 
                    : 'text-slate-500 hover:text-slate-200 hover:bg-white/5',
                  collapsed && !mobileOpen && 'justify-center px-0 h-14 w-14 mx-auto mb-3'
                )}
                title={collapsed && !mobileOpen ? label : undefined}
              >
                <div className={cn(
                  "p-2 rounded-xl transition-all duration-500",
                  active ? "bg-blue-600 text-white shadow-glow" : "group-hover:bg-white/5"
                )}>
                  <Icon size={20} strokeWidth={2.5} className={cn('shrink-0 transition-transform duration-500 group-hover:scale-110')} />
                </div>
                {(!collapsed || mobileOpen) && (
                  <span className="text-[13px] font-black tracking-tight flex-1 uppercase tracking-widest text-[11px]">{label}</span>
                )}
                {active && (!collapsed || mobileOpen) && (
                  <motion.div 
                    layoutId="activeIndicator"
                    className="w-1.5 h-1.5 rounded-full bg-blue-500 shadow-glow" 
                  />
                )}
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Footer Area with Identity */}
      <div className="px-5 pb-10 pt-8 border-t border-white/[0.03] space-y-8 bg-black/20 backdrop-blur-md">
        <div className={cn(
          "flex items-center gap-5 p-4 rounded-[1.5rem] transition-all duration-500 border border-white/[0.05] relative overflow-hidden group",
          collapsed && !mobileOpen ? "justify-center p-2.5" : "bg-white/[0.02] hover:bg-white/[0.05]"
        )}>
          <div className="absolute inset-0 bg-gradient-to-br from-blue-500/0 to-blue-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
          <Avatar className="h-11 w-11 rounded-[1.1rem] border-2 border-white/10 shrink-0 shadow-2xl relative z-10">
            <AvatarImage src={user?.avatar_url} className="rounded-[1.1rem]" />
            <AvatarFallback className="bg-slate-900 text-blue-500 text-[12px] font-black rounded-[1.1rem]">
              {initials}
            </AvatarFallback>
          </Avatar>
          {(!collapsed || mobileOpen) && (
            <div className="min-w-0 flex-1 pr-2 relative z-10">
              <p className="text-[13px] font-black text-white truncate leading-none uppercase tracking-tighter">{user?.full_name || 'Counsel'}</p>
              <p className="text-[9px] text-slate-500 font-black truncate mt-2 uppercase tracking-[0.2em] flex items-center gap-2">
                <ShieldCheck size={12} className="text-blue-500" />
                {user?.role?.replace('_', ' ')}
              </p>
            </div>
          )}
        </div>

        <div className="space-y-2">
          <Link href="/settings"
            className={cn(
              'group relative h-12 px-4 flex items-center gap-5 rounded-[1.25rem] transition-all duration-500',
              pathname === '/settings' ? 'bg-blue-600/10 text-blue-500 font-black' : 'text-slate-500 hover:text-white hover:bg-white/5',
              collapsed && !mobileOpen && 'justify-center px-0 h-12 w-12 mx-auto'
            )}
          >
            <Settings size={22} strokeWidth={2.5} className="shrink-0 group-hover:rotate-90 transition-transform duration-700" />
            {(!collapsed || mobileOpen) && <span className="text-[11px] font-black uppercase tracking-widest">Registry Setup</span>}
          </Link>
          
          <button
            onClick={() => setCollapsed(!collapsed)}
            className={cn(
              'group relative h-12 px-4 flex items-center gap-5 rounded-[1.25rem] transition-all w-full text-slate-500 hover:text-white hover:bg-white/5 hidden lg:flex',
              collapsed && 'justify-center px-0 h-12 w-12 mx-auto'
            )}
          >
            <ChevronLeft size={22} strokeWidth={2.5} className={cn('shrink-0 transition-transform duration-500', collapsed && 'rotate-180')} />
            {!collapsed && <span className="text-[11px] font-black uppercase tracking-widest">Collapse Access</span>}
          </button>

          <button
            onClick={signOut}
            className={cn(
              'group relative h-12 px-4 flex items-center gap-5 rounded-[1.25rem] transition-all w-full text-slate-500 hover:text-rose-400 hover:bg-rose-500/10',
              collapsed && !mobileOpen && 'justify-center px-0 h-12 w-12 mx-auto'
            )}
            title={collapsed && !mobileOpen ? 'Terminate Session' : undefined}
          >
            <LogOut size={22} strokeWidth={2.5} className="shrink-0 group-hover:translate-x-1 transition-transform" />
            {(!collapsed || mobileOpen) && <span className="text-[11px] font-black uppercase tracking-widest">End Session</span>}
          </button>
        </div>
      </div>
    </div>
  );

  if (!mounted) {
    return (
      <aside className="hidden lg:flex flex-col bg-slate-900 border-r border-white/5 shrink-0 h-screen sticky top-0 z-40 w-[280px]" />
    );
  }

  return (
    <>
      {/* Desktop Sidebar */}
      <aside 
        className={cn(
          'hidden lg:flex flex-col bg-slate-900 border-r border-white/[0.02] transition-all duration-500 cubic-bezier(0.4, 0, 0.2, 1) shrink-0 h-screen sticky top-0 z-40 shadow-2xl overflow-hidden',
          collapsed ? 'w-[100px]' : 'w-[300px]'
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

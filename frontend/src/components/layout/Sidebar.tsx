'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  LayoutDashboard, Briefcase, Users, CheckSquare, Calendar, Plus,
  FileText, Archive, UsersRound, BarChart3, Settings, Scale, ChevronLeft, LogOut, X, Building2, History, ChevronRight,
  ShieldCheck, Zap, HelpCircle, Sparkles
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { useSidebar } from '@/hooks/useSidebar';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { motion, AnimatePresence } from 'framer-motion';

const NAV = [
  { href: '/dashboard', icon: LayoutDashboard, label: 'Overview' },
  { href: '/admin/tenants', icon: Building2, label: 'Registry Admin', permission: 'tenant:read' },
  { href: '/cases', icon: Briefcase, label: 'Matter Index', permission: 'case:read' },
  { href: '/clients', icon: Users, label: 'Stakeholders', permission: 'client:read' },
  { href: '/tasks', icon: CheckSquare, label: 'Active Docket', permission: 'task:read' },
  { href: '/calendar', icon: Calendar, label: 'Judicial Calendar', permission: 'hearing:read' },
  { href: '/documents', icon: FileText, label: 'Legal Vault', permission: 'document:read' },
  { href: '/activities', icon: History, label: 'Audit Trail', permission: 'analytics:read' },
  { href: '/archive', icon: Archive, label: 'Legacy Records', permission: 'archive:read' },
  { href: '/team', icon: UsersRound, label: 'Personnel', permission: 'team:read' },
  { href: '/reports', icon: BarChart3, label: 'Intelligence', permission: 'analytics:read' },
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
    <div className="flex flex-col h-full bg-slate-950/95 backdrop-blur-xl border-r border-white/5 relative overflow-hidden">
      {/* Organic Background Accent */}
      <div className="absolute top-0 left-0 w-full h-64 bg-gradient-to-b from-blue-600/5 to-transparent pointer-events-none" />
      
      {/* Logo Area */}
      <div className="flex items-center justify-between px-8 h-24 relative z-10">
        <Link href="/dashboard" className="flex items-center gap-4 group">
          <div className="w-11 h-11 rounded-[1.25rem] bg-white flex items-center justify-center shrink-0 shadow-2xl transition-all group-hover:scale-110 group-hover:rotate-3 border border-white/10 relative overflow-hidden">
            <Scale className="text-slate-950 relative z-10" size={24} strokeWidth={2.5} />
          </div>
          {(!collapsed || mobileOpen) && (
            <motion.div 
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="min-w-0"
            >
              <span className="text-white font-black text-2xl tracking-tighter block leading-none">LexDesk<span className="text-blue-500">.</span></span>
              <span className="text-[8px] text-slate-500 font-black uppercase tracking-[0.4em] mt-1.5 block">Enterprise</span>
            </motion.div>
          )}
        </Link>
        {mobileOpen && (
          <button onClick={() => setMobileOpen(false)} className="lg:hidden text-slate-400 hover:text-white transition-all p-2 rounded-xl bg-white/5">
            <X size={20} />
          </button>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto custom-scrollbar select-none relative z-10">
        {/* Registration CTA */}
        <div className={cn("mb-10 px-2", collapsed && !mobileOpen ? "px-0" : "")}>
          <Link 
            href="/cases?new=true"
            className={cn(
              "flex items-center gap-3 w-full bg-blue-600 text-white font-black p-4 rounded-[1.25rem] transition-all shadow-2xl shadow-blue-900/40 hover:bg-blue-500 hover:-translate-y-1 active:scale-95 group relative overflow-hidden",
              collapsed && !mobileOpen ? "px-0 justify-center h-14 w-14 mx-auto" : ""
            )}
          >
            <Plus size={22} strokeWidth={3} className="shrink-0 transition-transform duration-500 group-hover:rotate-180" />
            {(!collapsed || mobileOpen) && (
              <span className="text-[10px] uppercase tracking-[0.2em] font-black">Initial Filing</span>
            )}
          </Link>
        </div>

        <div className="space-y-1">
          {NAV.map(({ href, icon: Icon, label, permission }) => {
            const isSuperAdmin = user?.role === 'super_admin';
            const hasAccess = !permission || isSuperAdmin || can(permission);
            if (!loading && !hasAccess) return null;
            
            const active = pathname === href || pathname.startsWith(href + '/');
            return (
              <Link key={href} href={href}
                className={cn(
                  'sidebar-item group relative h-12 px-4 flex items-center gap-4 rounded-2xl transition-all duration-500 ease-out',
                  active 
                    ? 'bg-white/10 text-white font-black' 
                    : 'text-slate-500 hover:text-slate-200 hover:bg-white/[0.03]',
                  collapsed && !mobileOpen && 'justify-center px-0 h-14 w-14 mx-auto mb-2'
                )}
              >
                <div className={cn(
                  "p-2 rounded-xl transition-all duration-500",
                  active ? "bg-blue-600 text-white shadow-lg" : "group-hover:bg-white/5"
                )}>
                  <Icon size={18} strokeWidth={2.5} className="shrink-0" />
                </div>
                {(!collapsed || mobileOpen) && (
                  <span className="text-[10px] font-black uppercase tracking-[0.2em] flex-1">{label}</span>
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

      {/* Identity Area */}
      <div className="px-4 pb-10 pt-6 border-t border-white/5 space-y-6 relative z-10">
        <div className={cn(
          "flex items-center gap-4 p-4 rounded-[1.5rem] transition-all duration-500 border border-white/[0.03] relative overflow-hidden group",
          collapsed && !mobileOpen ? "justify-center p-2" : "bg-white/[0.02] hover:bg-white/[0.05]"
        )}>
          <Avatar className="h-10 w-10 rounded-xl border-2 border-white/10 shrink-0 shadow-2xl relative z-10 transition-transform group-hover:scale-110">
            <AvatarImage src={user?.avatar_url} />
            <AvatarFallback className="bg-slate-900 text-blue-500 text-[10px] font-black uppercase">
              {initials}
            </AvatarFallback>
          </Avatar>
          {(!collapsed || mobileOpen) && (
            <div className="min-w-0 flex-1 relative z-10">
              <p className="text-[11px] font-black text-white truncate uppercase tracking-tighter">{user?.full_name || 'Counsel'}</p>
              <p className="text-[8px] text-slate-500 font-black truncate mt-1.5 uppercase tracking-widest flex items-center gap-2">
                <ShieldCheck size={10} className="text-blue-500" /> {user?.role?.replace('_', ' ')}
              </p>
            </div>
          )}
        </div>

        <div className="space-y-1">
          <Link href="/settings"
            className={cn(
              'group h-11 px-4 flex items-center gap-4 rounded-2xl transition-all duration-500 text-slate-500 hover:text-white hover:bg-white/5',
              collapsed && !mobileOpen && 'justify-center h-12 w-12 mx-auto'
            )}
          >
            <Settings size={18} strokeWidth={2.5} className="group-hover:rotate-90 transition-transform duration-700" />
            {(!collapsed || mobileOpen) && <span className="text-[10px] font-black uppercase tracking-[0.2em]">Registry Setup</span>}
          </Link>
          
          <button
            onClick={() => setCollapsed(!collapsed)}
            className={cn(
              'hidden lg:flex h-11 px-4 items-center gap-4 rounded-2xl transition-all w-full text-slate-500 hover:text-white hover:bg-white/5',
              collapsed && 'justify-center h-12 w-12 mx-auto'
            )}
          >
            <ChevronLeft size={18} strokeWidth={2.5} className={cn('transition-transform duration-700', collapsed && 'rotate-180')} />
            {!collapsed && <span className="text-[10px] font-black uppercase tracking-[0.2em]">Collapse</span>}
          </button>

          <button
            onClick={signOut}
            className={cn(
              'h-11 px-4 flex items-center gap-4 rounded-2xl transition-all w-full text-slate-500 hover:text-rose-400 hover:bg-rose-500/10',
              collapsed && !mobileOpen && 'justify-center h-12 w-12 mx-auto'
            )}
          >
            <LogOut size={18} strokeWidth={2.5} className="group-hover:translate-x-1 transition-transform" />
            {(!collapsed || mobileOpen) && <span className="text-[10px] font-black uppercase tracking-[0.2em]">End Session</span>}
          </button>
        </div>
      </div>
    </div>
  );

  if (!mounted) return <aside className="hidden lg:flex flex-col bg-slate-950 border-r border-white/5 shrink-0 h-screen sticky top-0 z-40 w-[300px]" />;

  return (
    <>
      <aside 
        className={cn(
          'hidden lg:flex flex-col transition-all duration-700 cubic-bezier(0.16, 1, 0.3, 1) shrink-0 h-screen sticky top-0 z-40 shadow-2xl overflow-hidden',
          collapsed ? 'w-[100px]' : 'w-[320px]'
        )}
      >
        {sidebarContent}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-[50] lg:hidden animate-in fade-in duration-700" onClick={() => setMobileOpen(false)} />
      )}

      <aside 
        className={cn(
          'fixed inset-y-0 left-0 w-[320px] z-[60] lg:hidden transition-transform duration-700 cubic-bezier(0.16, 1, 0.3, 1) flex flex-col',
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        {sidebarContent}
      </aside>
    </>
  );
}

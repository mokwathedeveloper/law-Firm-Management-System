'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  LayoutDashboard, Briefcase, Users, CheckSquare, Calendar,
  FileText, Archive, UsersRound, BarChart3, Settings, Scale, ChevronLeft, LogOut, X
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { useSidebar } from '@/hooks/useSidebar';

const NAV = [
  { href: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/admin/tenants', icon: Building2, label: 'Administration', permission: 'tenant:read' },
  { href: '/cases', icon: Briefcase, label: 'Cases', permission: 'case:read' },
  { href: '/clients', icon: Users, label: 'Clients', permission: 'client:read' },
  { href: '/tasks', icon: CheckSquare, label: 'Tasks', permission: 'task:read' },
  { href: '/calendar', icon: Calendar, label: 'Calendar', permission: 'hearing:read' },
  { href: '/documents', icon: FileText, label: 'Documents', permission: 'document:read' },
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

  const canManageTenants = !loading && can('tenant:read');

  const sidebarContent = (
    <>
      {/* Logo Area */}
      <div className="flex items-center justify-between px-6 h-16 border-b border-white/5 bg-slate-950/20">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center shrink-0 shadow-lg shadow-accent/20 transition-transform hover:scale-105 cursor-pointer">
            <Scale className="text-primary-foreground" size={18} />
          </div>
          {(!collapsed || mobileOpen) && (
            <div className="min-w-0 animate-in fade-in slide-in-from-left-2 duration-300">
              <span className="text-white font-bold text-base tracking-tight block leading-tight">LexDesk</span>
              <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest leading-tight">Law Management</span>
            </div>
          )}
        </div>
        {mobileOpen && (
          <button onClick={() => setMobileOpen(false)} className="lg:hidden text-slate-400 hover:text-white">
            <X size={20} />
          </button>
        )}
      </div>

      {/* Navigation - Renders Immediately */}
      <nav className="flex-1 px-3 py-6 space-y-1 overflow-y-auto custom-scrollbar select-none">
        {NAV.map(({ href, icon: Icon, label, permission }) => {
          // 1. If we are still loading the initial profile, show everything to prevent UI flicker
          // 2. Once loaded, if user is super_admin, they see everything
          // 3. Otherwise, check specific permissions
          const isSuperAdmin = user?.role === 'super_admin';
          const hasAccess = !permission || isSuperAdmin || can(permission);
          
          if (!loading && !hasAccess) return null;
          
          const active = pathname === href || pathname.startsWith(href + '/');
          return (
            <Link key={href} href={href}
              className={cn(
                'sidebar-item group relative h-11 px-3 flex items-center gap-3 rounded-lg transition-all duration-200',
                active 
                  ? 'bg-accent/20 text-accent font-semibold shadow-[inset_0_0_0_1px_rgba(201,162,39,0.3)]' 
                  : 'text-slate-400 hover:text-white hover:bg-white/5',
                collapsed && !mobileOpen && 'justify-center px-0'
              )}
              title={collapsed && !mobileOpen ? label : undefined}
            >
              <Icon size={19} className={cn('shrink-0 transition-all group-hover:scale-110', active && 'text-accent')} />
              {(!collapsed || mobileOpen) && <span className="text-sm tracking-wide">{label}</span>}
              {active && (!collapsed || mobileOpen) && (
                <div className="absolute left-0 w-1 h-5 bg-accent rounded-r-full shadow-[0_0_10px_rgba(201,162,39,0.5)]" />
              )}
            </Link>
          );
        })}

        {canManageTenants && (
          <div className="pt-4 mt-4 border-t border-white/5 space-y-1">
            {(!collapsed || mobileOpen) && <p className="px-3 mb-2 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Platform</p>}
            <Link href="/admin/tenants"
              className={cn(
                'sidebar-item group h-11 px-3 flex items-center gap-3 rounded-lg transition-all duration-200',
                pathname === '/admin/tenants' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-white hover:bg-white/5',
                collapsed && !mobileOpen && 'justify-center px-0'
              )}
              title={collapsed && !mobileOpen ? 'Firm Management' : undefined}
            >
              <BarChart3 size={19} className="shrink-0 text-accent" />
              {(!collapsed || mobileOpen) && <span className="text-sm font-semibold tracking-wide">Firm Management</span>}
            </Link>
          </div>
        )}
      </nav>

      {/* Footer Area */}
      <div className="px-2 pb-4 space-y-1 border-t border-white/5 pt-3 bg-slate-950/10">
        <Link href="/settings"
          className={cn(
            'sidebar-item group relative h-10 px-3 flex items-center gap-3 rounded-lg transition-all duration-200',
            pathname === '/settings' ? 'bg-accent/10 text-accent font-semibold' : 'text-slate-400 hover:text-white hover:bg-white/5',
            collapsed && !mobileOpen && 'justify-center px-0'
          )}
        >
          <Settings size={18} className="shrink-0 group-hover:rotate-45 transition-transform" />
          {(!collapsed || mobileOpen) && <span className="text-sm">Settings</span>}
        </Link>
        
        <button
          onClick={() => setCollapsed(!collapsed)}
          className={cn(
            'sidebar-item group relative h-10 px-3 flex items-center gap-3 rounded-lg transition-all w-full text-slate-400 hover:text-white hover:bg-white/5 hidden lg:flex',
            collapsed && 'justify-center px-0'
          )}
        >
          <ChevronLeft size={18} className={cn('shrink-0 transition-transform duration-300', collapsed && 'rotate-180')} />
          {!collapsed && <span className="text-sm">Collapse Sidebar</span>}
        </button>

        <button
          onClick={signOut}
          className={cn(
            'sidebar-item group relative h-10 px-3 flex items-center gap-3 rounded-lg transition-all w-full text-slate-400 hover:text-red-400 hover:bg-red-500/10 mt-1',
            collapsed && !mobileOpen && 'justify-center px-0'
          )}
          title={collapsed && !mobileOpen ? 'Sign out' : undefined}
        >
          <LogOut size={18} className="shrink-0 group-hover:translate-x-0.5 transition-transform" />
          {(!collapsed || mobileOpen) && <span className="text-sm font-medium">Sign out</span>}
        </button>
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
          'hidden lg:flex flex-col bg-primary border-r border-white/5 transition-all duration-300 ease-in-out shrink-0 h-screen sticky top-0 z-40 shadow-2xl overflow-hidden',
          collapsed ? 'w-[70px]' : 'w-[260px]'
        )}
      >
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar Overlay */}
      {mobileOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[50] lg:hidden animate-in fade-in duration-300"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Mobile Sidebar Drawer */}
      <aside 
        className={cn(
          'fixed inset-y-0 left-0 w-[280px] bg-primary z-[60] lg:hidden transition-transform duration-300 ease-in-out flex flex-col shadow-2xl',
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        {sidebarContent}
      </aside>
    </>
  );
}

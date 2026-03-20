'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search, Briefcase, Users, CheckSquare, FileText } from 'lucide-react';
import { useCommandPalette } from '@/hooks/useCommandPalette';
import { cn } from '@/lib/utils';

const QUICK_LINKS = [
  { label: 'Cases', href: '/cases', icon: Briefcase },
  { label: 'Clients', href: '/clients', icon: Users },
  { label: 'Tasks', href: '/tasks', icon: CheckSquare },
  { label: 'Documents', href: '/documents', icon: FileText },
];

export function CommandPalette() {
  const { isOpen, close } = useCommandPalette();
  const [query, setQuery] = useState('');
  const router = useRouter();

  if (!isOpen) return null;

  const filtered = QUICK_LINKS.filter(l => l.label.toLowerCase().includes(query.toLowerCase()));

  const navigate = (href: string) => {
    router.push(href);
    close();
    setQuery('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[20vh]">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={close} />
      <div className="relative w-full max-w-lg bg-white rounded-xl shadow-command border border-surface-border animate-slide-up overflow-hidden">
        <div className="flex items-center gap-3 px-4 py-3 border-b border-surface-border">
          <Search size={16} className="text-slate-400 shrink-0" />
          <input
            autoFocus
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search cases, clients, documents…"
            className="flex-1 text-sm outline-none placeholder:text-slate-400"
          />
          <kbd className="text-xs text-slate-400 border border-surface-border rounded px-1.5 py-0.5 font-mono">ESC</kbd>
        </div>
        <div className="py-2 max-h-80 overflow-y-auto">
          {filtered.length === 0 && (
            <p className="text-sm text-slate-400 text-center py-8">No results found</p>
          )}
          {filtered.map(({ label, href, icon: Icon }) => (
            <button
              key={href}
              onClick={() => navigate(href)}
              className={cn('w-full flex items-center gap-3 px-4 py-2.5 text-sm text-left hover:bg-surface-muted transition-colors')}
            >
              <Icon size={15} className="text-slate-400" />
              <span className="font-medium">{label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

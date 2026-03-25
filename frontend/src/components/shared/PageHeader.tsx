'use client';

import { LucideIcon } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface PageHeaderProps {
  title: string;
  subtitle: string;
  description?: string;
  icon: LucideIcon;
  actions?: React.ReactNode;
  className?: string;
}

export function PageHeader({
  title,
  subtitle,
  description,
  icon: Icon,
  actions,
  className
}: PageHeaderProps) {
  return (
    <div className={cn("flex flex-col lg:flex-row lg:items-end justify-between gap-6 pt-6 relative", className)}>
      <div className="absolute -top-10 -left-10 w-64 h-64 bg-blue-500/5 rounded-full blur-[100px] pointer-events-none" />
      
      <div className="space-y-3 relative z-10">
        <div className="flex items-center gap-3 mb-1">
          <div className="p-2 bg-slate-950 rounded-xl shadow-lg shadow-slate-200 group-hover:rotate-6 transition-transform">
            <Icon size={18} className="text-white" />
          </div>
          <span className="text-[9px] font-black uppercase tracking-[0.25em] text-slate-400">
            {subtitle}
          </span>
        </div>
        
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tighter leading-tight">
          {title.split(' ').map((word, i) => (
            <span key={i} className={i === title.split(' ').length - 1 ? "text-gradient" : ""}>
              {word}{' '}
            </span>
          ))}
        </h1>
        
        {description && (
          <p className="text-slate-400 text-sm font-semibold max-w-2xl leading-relaxed uppercase tracking-widest text-[9px]">
            {description}
          </p>
        )}
      </div>

      {actions && (
        <div className="flex items-center gap-4 relative z-10">
          {actions}
        </div>
      )}
    </div>
  );
}

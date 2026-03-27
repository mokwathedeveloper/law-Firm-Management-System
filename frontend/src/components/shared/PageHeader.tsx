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
    <div className={cn("flex flex-col lg:flex-row lg:items-end justify-between gap-10 pt-4 pb-2 relative", className)}>
      <div className="absolute -top-20 -left-20 w-64 h-64 bg-blue-500/[0.02] rounded-full blur-[100px] pointer-events-none" />
      
      <div className="space-y-4 relative z-10 max-w-3xl">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-[1.25rem] bg-slate-950 flex items-center justify-center shadow-2xl transition-transform group-hover:rotate-3 shrink-0">
            <Icon size={22} strokeWidth={2.5} className="text-blue-400" />
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-3">
               <span className="h-px w-8 bg-slate-200" />
               <span className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400">
                 {subtitle}
               </span>
            </div>
            <h1 className="text-4xl sm:text-6xl font-black text-slate-950 tracking-tighter leading-[0.95] mt-2 font-serif-organic italic">
              {title}
            </h1>
          </div>
        </div>
        
        {description && (
          <p className="text-slate-500 text-lg font-medium leading-relaxed max-w-2xl pl-16">
            {description}
          </p>
        )}
      </div>

      {actions && (
        <div className="flex items-center gap-4 relative z-10 pb-2 pl-16 lg:pl-0">
          {actions}
        </div>
      )}
    </div>
  );
}

'use client';

import { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

interface ModernFormIconProps {
  icon: LucideIcon;
  className?: string;
  variant?: 'primary' | 'secondary' | 'accent' | 'success' | 'warning' | 'danger';
  animate?: boolean;
}

export function ModernFormIcon({ 
  icon: Icon, 
  className, 
  variant = 'primary',
  animate = true
}: ModernFormIconProps) {
  const variantStyles = {
    primary: 'bg-blue-50 text-blue-600 border-blue-100',
    secondary: 'bg-slate-50 text-slate-600 border-slate-100',
    accent: 'bg-amber-50 text-amber-600 border-amber-100',
    success: 'bg-emerald-50 text-emerald-600 border-emerald-100',
    warning: 'bg-orange-50 text-orange-600 border-orange-100',
    danger: 'bg-rose-50 text-rose-600 border-rose-100'
  };

  return (
    <motion.div
      whileHover={animate ? { scale: 1.1, rotate: 5 } : {}}
      className={cn(
        "flex items-center justify-center p-2 rounded-xl border shadow-sm transition-all duration-300",
        variantStyles[variant],
        className
      )}
    >
      <Icon size={16} strokeWidth={2.5} />
    </motion.div>
  );
}

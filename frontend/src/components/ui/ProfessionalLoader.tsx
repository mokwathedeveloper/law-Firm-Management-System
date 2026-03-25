'use client';

import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { Loader2 } from 'lucide-react';

interface LoaderProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'spinner' | 'dots' | 'pulse' | 'bar';
  text?: string;
}

export function ProfessionalLoader({ 
  className, 
  size = 'md', 
  variant = 'spinner',
  text 
}: LoaderProps) {
  const sizeMap = {
    sm: 'h-4 w-4',
    md: 'h-6 w-6',
    lg: 'h-10 w-10',
    xl: 'h-16 w-16'
  };

  const containerVariants = {
    spinner: (
      <div className={cn("relative", sizeMap[size], className)}>
        <motion.div
          className="absolute inset-0 rounded-full border-2 border-slate-200"
          initial={{ opacity: 0.3 }}
        />
        <motion.div
          className="absolute inset-0 rounded-full border-2 border-slate-900 border-t-transparent"
          animate={{ rotate: 360 }}
          transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }}
        />
      </div>
    ),
    dots: (
      <div className={cn("flex gap-1", className)}>
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            className={cn("bg-slate-900 rounded-full", size === 'sm' ? 'w-1 h-1' : 'w-2 h-2')}
            animate={{ scale: [1, 1.5, 1], opacity: [0.3, 1, 0.3] }}
            transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }}
          />
        ))}
      </div>
    ),
    pulse: (
      <div className={cn("relative flex items-center justify-center", sizeMap[size], className)}>
        <motion.div
          className="absolute inset-0 rounded-full bg-slate-900"
          animate={{ scale: [1, 1.5], opacity: [0.5, 0] }}
          transition={{ duration: 1, repeat: Infinity, ease: "easeOut" }}
        />
        <div className={cn("rounded-full bg-slate-900 z-10", size === 'sm' ? 'w-1.5 h-1.5' : 'w-3 h-3')} />
      </div>
    ),
    bar: (
      <div className={cn("w-full h-1 bg-slate-100 rounded-full overflow-hidden", className)}>
        <motion.div
          className="h-full bg-slate-900"
          animate={{ x: ['-100%', '100%'] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
        />
      </div>
    )
  };

  return (
    <div className="flex flex-col items-center gap-3">
      {containerVariants[variant]}
      {text && (
        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 animate-pulse">
          {text}
        </p>
      )}
    </div>
  );
}

export function SkeletonScreen({ className }: { className?: string }) {
  return (
    <div className={cn("animate-pulse bg-slate-100 rounded-2xl", className)} />
  );
}

export function PageLoader() {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-white/80 backdrop-blur-xl">
      <div className="relative">
        <motion.div
          className="h-24 w-24 rounded-[2.5rem] border-4 border-slate-100"
          animate={{ 
            rotate: [0, 90, 180, 270, 360],
            borderRadius: ["2.5rem", "1rem", "2.5rem"]
          }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        />
        <div className="absolute inset-0 flex items-center justify-center">
          <ProfessionalLoader variant="spinner" size="lg" />
        </div>
      </div>
      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mt-8 text-center"
      >
        <h2 className="text-sm font-black uppercase tracking-[0.3em] text-slate-900">Law Firm Management</h2>
        <p className="text-[10px] font-bold text-slate-400 mt-2 uppercase tracking-widest">Securing Legal Intelligence</p>
      </motion.div>
    </div>
  );
}

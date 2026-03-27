'use client';

import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { Scale, Sparkles } from 'lucide-react';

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
    md: 'h-8 w-8',
    lg: 'h-14 w-14',
    xl: 'h-24 w-24'
  };

  const containerVariants = {
    spinner: (
      <div className={cn("relative", sizeMap[size], className)}>
        <motion.div
          className="absolute inset-0 rounded-[1rem] border-2 border-slate-100"
          initial={{ opacity: 0.3 }}
        />
        <motion.div
          className="absolute inset-0 rounded-[1rem] border-2 border-blue-600 border-t-transparent border-l-transparent"
          animate={{ rotate: 360, borderRadius: ["1rem", "0.5rem", "1rem"] }}
          transition={{ duration: 1.2, repeat: Infinity, ease: "easeInOut" }}
        />
      </div>
    ),
    dots: (
      <div className={cn("flex gap-2", className)}>
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            className={cn("bg-blue-600 rounded-full", size === 'sm' ? 'w-1.5 h-1.5' : 'w-3 h-3')}
            animate={{ 
              scale: [1, 1.5, 1], 
              opacity: [0.3, 1, 0.3],
              y: [0, -4, 0]
            }}
            transition={{ duration: 1, repeat: Infinity, delay: i * 0.15, ease: "easeInOut" }}
          />
        ))}
      </div>
    ),
    pulse: (
      <div className={cn("relative flex items-center justify-center", sizeMap[size], className)}>
        <motion.div
          className="absolute inset-0 rounded-[1.5rem] bg-blue-500/20"
          animate={{ scale: [1, 1.8], opacity: [0.5, 0] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "easeOut" }}
        />
        <div className={cn("rounded-xl bg-slate-950 z-10 flex items-center justify-center shadow-2xl", size === 'sm' ? 'w-4 h-4' : 'w-10 h-10')}>
           <Sparkles size={size === 'sm' ? 8 : 18} className="text-blue-400" />
        </div>
      </div>
    ),
    bar: (
      <div className={cn("w-full h-1.5 bg-slate-100 rounded-full overflow-hidden shadow-inner", className)}>
        <motion.div
          className="h-full bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-600"
          animate={{ x: ['-100%', '100%'] }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          style={{ width: '40%' }}
        />
      </div>
    )
  };

  return (
    <div className="flex flex-col items-center gap-4">
      {containerVariants[variant]}
      {text && (
        <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400 animate-pulse">
          {text}
        </p>
      )}
    </div>
  );
}

export function PageLoader() {
  return (
    <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-white/90 backdrop-blur-3xl">
      {/* Noise Texture Overlay */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")` }} />
      
      <div className="relative">
        <motion.div
          className="h-32 w-32 rounded-[3rem] border-4 border-slate-100 shadow-inner"
          animate={{ 
            rotate: [0, 90, 180, 270, 360],
            borderRadius: ["3rem", "1rem", "3.5rem", "3rem"],
            scale: [1, 1.05, 0.95, 1]
          }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        />
        <div className="absolute inset-0 flex items-center justify-center">
          <Scale size={40} strokeWidth={2.5} className="text-slate-950 animate-pulse" />
        </div>
        
        {/* Orbiting particles */}
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            className="absolute w-2 h-2 rounded-full bg-blue-500 shadow-glow"
            animate={{
              rotate: 360,
              scale: [1, 1.5, 1]
            }}
            transition={{
              duration: 3,
              repeat: Infinity,
              delay: i * 1,
              ease: "linear"
            }}
            style={{
              top: '50%',
              left: '50%',
              transformOrigin: `${40 + i * 10}px 0`
            }}
          />
        ))}
      </div>
      
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="mt-16 text-center space-y-3"
      >
        <h2 className="text-2xl font-black tracking-tighter text-slate-950 uppercase">LexDesk Intelligence</h2>
        <div className="flex items-center justify-center gap-4">
           <span className="h-px w-8 bg-slate-200" />
           <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em]">Synchronizing Registry</p>
           <span className="h-px w-8 bg-slate-200" />
        </div>
      </motion.div>
    </div>
  );
}

'use client';
import * as React from 'react';
import { cn } from '@/lib/utils';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Sparkles } from 'lucide-react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

export function Modal({ isOpen, onClose, title, description, children, size = 'md' }: ModalProps) {
  const sizeClasses = {
    sm: 'max-w-xl',
    md: 'max-w-3xl',
    lg: 'max-w-5xl',
    xl: 'max-w-7xl',
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <AnimatePresence>
        {isOpen && (
          <DialogContent 
            className={cn(
              "overflow-hidden p-0 gap-0", 
              sizeClasses[size]
            )}
          >
            <div className="absolute top-0 left-0 w-full h-48 bg-gradient-to-b from-slate-900/[0.03] to-transparent pointer-events-none" />
            
            <DialogHeader className="px-12 pt-16 pb-10 space-y-6 relative overflow-hidden text-left bg-slate-50/20 backdrop-blur-md">
              <div className="flex items-center justify-between relative z-10">
                 <div className="flex items-center gap-6">
                    <div className="w-14 h-14 rounded-3xl bg-slate-950 flex items-center justify-center shadow-[0_20px_40px_-10px_rgba(0,0,0,0.4)] transition-transform hover:scale-110 duration-700">
                       <Sparkles size={24} className="text-blue-400" strokeWidth={3} />
                    </div>
                    <div className="h-px w-16 bg-slate-200/60" />
                    <span className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400 font-mono">Registry Protocol</span>
                 </div>
              </div>

              <div className="space-y-4 pt-4">
                <DialogTitle className="text-5xl font-black text-slate-950 tracking-tight leading-[0.9] font-serif-organic italic">
                  {title}
                </DialogTitle>
                {description && (
                  <DialogDescription className="text-[11px] font-black uppercase tracking-[0.3em] text-slate-400/80 max-w-2xl leading-relaxed">
                    {description}
                  </DialogDescription>
                )}
              </div>
            </DialogHeader>

            <div className="px-12 pb-16 pt-6 overflow-y-auto max-h-[70vh] custom-scrollbar relative z-10">
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              >
                {children}
              </motion.div>
            </div>
          </DialogContent>
        )}
      </AnimatePresence>
    </Dialog>
  );
}

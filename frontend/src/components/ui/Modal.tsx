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
    sm: 'sm:max-w-[480px]',
    md: 'sm:max-w-[640px]',
    lg: 'sm:max-w-[800px]',
    xl: 'sm:max-w-[1024px]',
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent 
        className={cn(
          "overflow-hidden p-0 sm:rounded-[1.25rem] border-white/40 border bg-white/70 backdrop-blur-2xl shadow-[0_40px_80px_-15px_rgba(0,0,0,0.1)]", 
          sizeClasses[size]
        )}
      >
        <DialogHeader className="px-6 py-6 border-b border-slate-100/50 space-y-2 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full blur-3xl -mr-16 -mt-16" />
          <DialogTitle className="text-xl font-black text-slate-900 tracking-tight relative z-10">
            {title}
          </DialogTitle>
          {description && (
            <DialogDescription className="text-sm font-semibold text-slate-400 max-w-md relative z-10 leading-relaxed uppercase tracking-widest text-[9px]">
              {description}
            </DialogDescription>
          )}
        </DialogHeader>
        <div className="p-6 overflow-y-auto max-h-[80vh] custom-scrollbar relative z-10">
          {children}
        </div>
      </DialogContent>
    </Dialog>
  );
}

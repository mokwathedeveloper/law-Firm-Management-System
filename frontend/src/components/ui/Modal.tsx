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
    sm: 'sm:max-w-md',
    md: 'sm:max-w-lg',
    lg: 'sm:max-w-2xl',
    xl: 'sm:max-w-4xl',
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent 
        className={cn(
          "overflow-hidden p-0 rounded-3xl border-none shadow-premium animate-in fade-in zoom-in-95 duration-200", 
          sizeClasses[size]
        )}
      >
        <DialogHeader className="px-8 py-6 border-b border-slate-100 bg-white">
          <DialogTitle className="text-xl font-bold text-slate-900 tracking-tight">
            {title}
          </DialogTitle>
          {description && (
            <DialogDescription className="text-sm font-medium text-slate-500 mt-1">
              {description}
            </DialogDescription>
          )}
        </DialogHeader>
        <div className="p-8 overflow-y-auto max-h-[85vh] custom-scrollbar bg-white">
          {children}
        </div>
      </DialogContent>
    </Dialog>
  );
}

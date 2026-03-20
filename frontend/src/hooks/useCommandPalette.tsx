'use client';
import { createContext, useContext, useState, useCallback, useEffect, useMemo } from 'react';

interface Ctx { isOpen: boolean; open: () => void; close: () => void; }
const CommandCtx = createContext<Ctx>({ isOpen: false, open: () => {}, close: () => {} });

export function CommandPaletteProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const open = useCallback(() => setIsOpen(true), []);
  const close = useCallback(() => setIsOpen(false), []);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') { e.preventDefault(); setIsOpen(o => !o); }
      if (e.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  const value = useMemo(() => ({ isOpen, open, close }), [isOpen, open, close]);

  return <CommandCtx.Provider value={value}>{children}</CommandCtx.Provider>;
}

export const useCommandPalette = () => useContext(CommandCtx);

'use client';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { useQuery } from '@apollo/client';
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from '@/components/ui/command';
import { useCommandPalette } from '@/hooks/useCommandPalette';
import { 
  Briefcase, 
  Users, 
  CheckSquare, 
  Calendar, 
  FileText, 
  Settings, 
  LayoutDashboard,
  Search,
  Plus,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  History
} from 'lucide-react';
import { GET_CASES, GET_CLIENTS } from '@/lib/graphql';
import { Case, Client } from '@/types';
import { motion } from 'framer-motion';

export function GlobalCommandPalette() {
  const { isOpen, close } = useCommandPalette();
  const router = useRouter();
  
  // Data for searching
  const { data: casesData } = useQuery(GET_CASES, { skip: !isOpen });
  const { data: clientsData } = useQuery(GET_CLIENTS, { skip: !isOpen });

  const cases: Case[] = casesData?.cases ?? [];
  const clients: Client[] = clientsData?.clients ?? [];

  const runCommand = (command: () => void) => {
    close();
    command();
  };

  return (
    <CommandDialog open={isOpen} onOpenChange={close}>
      <CommandInput 
        placeholder="Search registry, commands, or documentation..." 
        className="text-lg"
      />
      <CommandList className="custom-scrollbar max-h-[520px] p-5">
        <CommandEmpty className="py-24 text-center">
          <div className="w-24 h-24 rounded-[3.5rem] bg-slate-50/50 flex items-center justify-center mx-auto mb-8 border border-slate-100 shadow-inner backdrop-blur-sm">
            <Search className="h-10 w-10 text-slate-200" strokeWidth={1.5} />
          </div>
          <p className="text-sm text-slate-500 font-black uppercase tracking-[0.3em]">Registry Unresponsive</p>
          <p className="text-xs text-slate-400 font-bold mt-3">Try refining your search terms.</p>
        </CommandEmpty>
        
        <CommandGroup heading="Quick Operations">
          <CommandItem onSelect={() => runCommand(() => router.push('/cases?new=true'))} className="h-20 px-6 aria-selected:bg-slate-900 group mb-2">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center mr-5 border border-blue-100/50 group-aria-selected:bg-white/10 group-aria-selected:border-white/20 transition-all duration-500">
              <Plus className="h-6 w-6 text-blue-600 group-aria-selected:text-white group-aria-selected:rotate-90 transition-all duration-700" strokeWidth={3} />
            </div>
            <div className="flex flex-col">
              <span className="font-black text-slate-900 group-aria-selected:text-white tracking-tight text-base">Register New Matter</span>
              <span className="text-[10px] text-slate-400 group-aria-selected:text-white/50 font-black uppercase tracking-[0.2em] mt-1">Initiate Registry</span>
            </div>
            <ArrowRight className="ml-auto h-5 w-5 opacity-0 group-aria-selected:opacity-100 transition-all duration-500 translate-x-4 group-aria-selected:translate-x-0" strokeWidth={3} />
          </CommandItem>
        </CommandGroup>

        <CommandSeparator />

        {cases.length > 0 && (
          <CommandGroup heading="Active Matters">
            {cases.slice(0, 5).map(c => (
              <CommandItem key={c.id} onSelect={() => runCommand(() => router.push(`/cases/${c.id}`))} className="h-20 px-6 aria-selected:bg-slate-900 group mb-2">
                <div className="w-12 h-12 rounded-2xl bg-slate-50 flex items-center justify-center mr-5 border border-slate-100 group-aria-selected:bg-white/10 group-aria-selected:border-white/20 transition-all">
                  <Briefcase className="h-6 w-6 text-slate-900 group-aria-selected:text-white" strokeWidth={2.5} />
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="font-black text-slate-900 group-aria-selected:text-white truncate tracking-tight text-base">{c.title}</span>
                  <span className="text-[10px] text-slate-400 group-aria-selected:text-white/50 font-mono font-black uppercase tracking-widest mt-1">{c.case_number}</span>
                </div>
              </CommandItem>
            ))}
          </CommandGroup>
        )}

        {clients.length > 0 && (
          <CommandGroup heading="Client Directory">
            {clients.slice(0, 5).map(c => (
              <CommandItem key={c.id} onSelect={() => runCommand(() => router.push(`/clients`))} className="h-20 px-6 aria-selected:bg-slate-900 group mb-2">
                <div className="w-12 h-12 rounded-2xl bg-slate-50 flex items-center justify-center mr-5 border border-slate-100 group-aria-selected:bg-white/10 group-aria-selected:border-white/20 transition-all">
                  <Users className="h-6 w-6 text-slate-900 group-aria-selected:text-white" strokeWidth={2.5} />
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="font-black text-slate-900 group-aria-selected:text-white truncate tracking-tight text-base">{c.full_name}</span>
                  <span className="text-[10px] text-slate-400 group-aria-selected:text-white/50 font-black uppercase tracking-[0.2em] mt-1">{c.company || 'Private Individual'}</span>
                </div>
              </CommandItem>
            ))}
          </CommandGroup>
        )}

        <CommandSeparator />

        <CommandGroup heading="Navigation">
          <div className="grid grid-cols-2 gap-2">
            {[
              { label: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
              { label: 'Docket', icon: CheckSquare, path: '/tasks' },
              { label: 'Calendar', icon: Calendar, path: '/calendar' },
              { label: 'Vault', icon: FileText, path: '/documents' },
            ].map((nav) => (
              <CommandItem key={nav.path} onSelect={() => runCommand(() => router.push(nav.path))} className="h-14 px-5 aria-selected:bg-slate-900 group">
                <nav.icon className="mr-4 h-5 w-5 text-slate-400 group-aria-selected:text-white transition-colors" strokeWidth={3} />
                <span className="font-black text-slate-700 group-aria-selected:text-white text-[11px] uppercase tracking-[0.25em]">{nav.label}</span>
              </CommandItem>
            ))}
          </div>
        </CommandGroup>

        <CommandSeparator />

        <CommandGroup heading="Infrastructure">
          <CommandItem onSelect={() => runCommand(() => router.push('/settings'))} className="h-14 px-5 aria-selected:bg-slate-900 group">
            <Settings className="mr-4 h-5 w-5 text-slate-400 group-aria-selected:text-white transition-colors" strokeWidth={3} />
            <span className="font-black text-slate-700 group-aria-selected:text-white text-[11px] uppercase tracking-[0.25em]">Setup Registry</span>
          </CommandItem>
        </CommandGroup>
      </CommandList>
      <div className="border-t border-slate-100/50 p-6 bg-slate-50/30 backdrop-blur-md flex items-center justify-center gap-10">
        <div className="flex items-center gap-3">
          <kbd className="px-2 py-1 bg-white border border-slate-200 rounded-xl text-[10px] font-black shadow-sm text-slate-400">↑↓</kbd>
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Navigate</span>
        </div>
        <div className="flex items-center gap-3">
          <kbd className="px-2 py-1 bg-white border border-slate-200 rounded-xl text-[10px] font-black shadow-sm text-slate-400">↵</kbd>
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Select</span>
        </div>
        <div className="flex items-center gap-3">
          <kbd className="px-2 py-1 bg-white border border-slate-200 rounded-xl text-[10px] font-black shadow-sm text-slate-400">ESC</kbd>
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Close</span>
        </div>
      </div>
    </CommandDialog>
  );
}

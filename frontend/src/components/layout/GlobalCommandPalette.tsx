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
      <div className="flex items-center border-b border-slate-100 px-6 py-2 bg-slate-50/50 backdrop-blur-xl">
        <Search className="mr-3 h-5 w-5 shrink-0 text-slate-400" strokeWidth={2.5} />
        <CommandInput placeholder="Search registry, commands, or documentation..." className="border-none focus:ring-0 h-14 bg-transparent font-bold text-slate-900 placeholder:text-slate-400 placeholder:font-semibold" />
        <div className="flex items-center gap-1.5 px-2.5 py-1 bg-white border border-slate-200 rounded-xl shadow-sm">
          <span className="text-[10px] font-black text-slate-400 tracking-tighter uppercase">ESC</span>
        </div>
      </div>
      <CommandList className="custom-scrollbar max-h-[500px] p-3">
        <CommandEmpty className="py-20 text-center">
          <div className="w-20 h-20 rounded-[2.5rem] bg-slate-50 flex items-center justify-center mx-auto mb-6 border border-slate-100 shadow-inner">
            <Search className="h-8 w-8 text-slate-200" strokeWidth={1.5} />
          </div>
          <p className="text-sm text-slate-500 font-black uppercase tracking-widest">No Matches Found</p>
          <p className="text-xs text-slate-400 font-medium mt-2">Try adjusting your search criteria or filters.</p>
        </CommandEmpty>
        
        <CommandGroup heading={<span className="px-3 text-[10px] font-black text-slate-400 uppercase tracking-[0.25em]">Quick Actions</span>}>
          <CommandItem onSelect={() => runCommand(() => router.push('/cases?new=true'))} className="rounded-2xl h-16 px-4 aria-selected:bg-blue-600 aria-selected:text-white transition-all cursor-pointer group mb-1">
            <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center mr-4 border border-blue-100 group-aria-selected:bg-white/20 group-aria-selected:border-white/20">
              <Plus className="h-5 w-5 text-blue-600 group-aria-selected:text-white group-aria-selected:rotate-90 transition-all duration-500" strokeWidth={3} />
            </div>
            <div className="flex flex-col">
              <span className="font-black text-slate-900 group-aria-selected:text-white tracking-tight">Register New Matter</span>
              <span className="text-[10px] text-slate-400 group-aria-selected:text-white/70 font-bold uppercase tracking-widest mt-0.5">Initiate Case Registry</span>
            </div>
            <ArrowRight className="ml-auto h-4 w-4 opacity-0 group-aria-selected:opacity-100 transition-opacity" strokeWidth={3} />
          </CommandItem>
        </CommandGroup>

        <CommandSeparator className="my-3 bg-slate-100/50" />

        {cases.length > 0 && (
          <CommandGroup heading={<span className="px-3 text-[10px] font-black text-slate-400 uppercase tracking-[0.25em]">Active Matters</span>}>
            {cases.slice(0, 5).map(c => (
              <CommandItem key={c.id} onSelect={() => runCommand(() => router.push(`/cases/${c.id}`))} className="rounded-2xl h-16 px-4 aria-selected:bg-slate-50 transition-all cursor-pointer group mb-1">
                <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center mr-4 border border-slate-100 group-hover:scale-110 transition-transform">
                  <Briefcase className="h-5 w-5 text-slate-900" strokeWidth={2.5} />
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="font-black text-slate-900 truncate tracking-tight">{c.title}</span>
                  <span className="text-[10px] text-slate-400 font-mono font-bold uppercase tracking-wider mt-0.5">{c.case_number}</span>
                </div>
              </CommandItem>
            ))}
          </CommandGroup>
        )}

        {clients.length > 0 && (
          <CommandGroup heading={<span className="px-3 text-[10px] font-black text-slate-400 uppercase tracking-[0.25em]">Client Directory</span>}>
            {clients.slice(0, 5).map(c => (
              <CommandItem key={c.id} onSelect={() => runCommand(() => router.push(`/clients`))} className="rounded-2xl h-16 px-4 aria-selected:bg-slate-50 transition-all cursor-pointer group mb-1">
                <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center mr-4 border border-slate-100">
                  <Users className="h-5 w-5 text-slate-900" strokeWidth={2.5} />
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="font-black text-slate-900 truncate tracking-tight">{c.full_name}</span>
                  <span className="text-[10px] text-slate-400 truncate font-bold uppercase tracking-widest mt-0.5">{c.company || 'Private Individual'}</span>
                </div>
              </CommandItem>
            ))}
          </CommandGroup>
        )}

        <CommandSeparator className="my-3 bg-slate-100/50" />

        <CommandGroup heading={<span className="px-3 text-[10px] font-black text-slate-400 uppercase tracking-[0.25em]">Navigation</span>}>
          <div className="grid grid-cols-2 gap-1">
            <CommandItem onSelect={() => runCommand(() => router.push('/dashboard'))} className="rounded-2xl h-12 px-4 aria-selected:bg-slate-50 transition-all cursor-pointer flex items-center">
              <LayoutDashboard className="mr-3 h-4 w-4 text-slate-400" strokeWidth={2.5} />
              <span className="font-bold text-slate-700 text-xs uppercase tracking-widest">Dashboard</span>
            </CommandItem>
            <CommandItem onSelect={() => runCommand(() => router.push('/tasks'))} className="rounded-2xl h-12 px-4 aria-selected:bg-slate-50 transition-all cursor-pointer flex items-center">
              <CheckSquare className="mr-3 h-4 w-4 text-slate-400" strokeWidth={2.5} />
              <span className="font-bold text-slate-700 text-xs uppercase tracking-widest">Docket</span>
            </CommandItem>
            <CommandItem onSelect={() => runCommand(() => router.push('/calendar'))} className="rounded-2xl h-12 px-4 aria-selected:bg-slate-50 transition-all cursor-pointer flex items-center">
              <Calendar className="mr-3 h-4 w-4 text-slate-400" strokeWidth={2.5} />
              <span className="font-bold text-slate-700 text-xs uppercase tracking-widest">Calendar</span>
            </CommandItem>
            <CommandItem onSelect={() => runCommand(() => router.push('/documents'))} className="rounded-2xl h-12 px-4 aria-selected:bg-slate-50 transition-all cursor-pointer flex items-center">
              <FileText className="mr-3 h-4 w-4 text-slate-400" strokeWidth={2.5} />
              <span className="font-bold text-slate-700 text-xs uppercase tracking-widest">Vault</span>
            </CommandItem>
          </div>
        </CommandGroup>

        <CommandSeparator className="my-3 bg-slate-100/50" />

        <CommandGroup heading={<span className="px-3 text-[10px] font-black text-slate-400 uppercase tracking-[0.25em]">System</span>}>
          <CommandItem onSelect={() => runCommand(() => router.push('/settings'))} className="rounded-2xl h-12 px-4 aria-selected:bg-slate-50 transition-all cursor-pointer flex items-center">
            <Settings className="mr-3 h-4 w-4 text-slate-400" strokeWidth={2.5} />
            <span className="font-bold text-slate-700 text-xs uppercase tracking-widest">Setup Registry</span>
          </CommandItem>
        </CommandGroup>
      </CommandList>
      <div className="border-t border-slate-100 p-4 bg-slate-50/50 flex items-center justify-center gap-6">
        <div className="flex items-center gap-2">
          <kbd className="px-1.5 py-0.5 bg-white border border-slate-200 rounded-md text-[9px] font-black shadow-sm text-slate-400">↑↓</kbd>
          <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Navigate</span>
        </div>
        <div className="flex items-center gap-2">
          <kbd className="px-1.5 py-0.5 bg-white border border-slate-200 rounded-md text-[9px] font-black shadow-sm text-slate-400">↵</kbd>
          <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Select</span>
        </div>
        <div className="flex items-center gap-2">
          <kbd className="px-1.5 py-0.5 bg-white border border-slate-200 rounded-md text-[9px] font-black shadow-sm text-slate-400">ESC</kbd>
          <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Close</span>
        </div>
      </div>
    </CommandDialog>
  );
}

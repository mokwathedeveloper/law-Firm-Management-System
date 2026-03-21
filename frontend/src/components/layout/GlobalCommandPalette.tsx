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
  Plus
} from 'lucide-react';
import { GET_CASES, GET_CLIENTS } from '@/lib/graphql';
import { Case, Client } from '@/types';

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
      <div className="flex items-center border-b border-slate-100 px-3">
        <Search className="mr-2 h-4 w-4 shrink-0 opacity-50" />
        <CommandInput placeholder="Search cases, clients, or commands..." className="border-none focus:ring-0 h-12" />
      </div>
      <CommandList className="custom-scrollbar max-h-[450px] p-2">
        <CommandEmpty className="py-12 text-center">
          <Search className="mx-auto h-8 w-8 text-slate-200 mb-3" />
          <p className="text-sm text-slate-500 font-medium">No matches found for your search.</p>
        </CommandEmpty>
        
        {cases.length > 0 && (
          <CommandGroup heading={<span className="px-2 text-[10px] font-black text-slate-400 uppercase tracking-widest">Active Cases</span>}>
            {cases.slice(0, 5).map(c => (
              <CommandItem key={c.id} onSelect={() => runCommand(() => router.push(`/cases/${c.id}`))} className="rounded-xl h-12 px-3 aria-selected:bg-slate-50 transition-colors cursor-pointer">
                <Briefcase className="mr-3 h-4 w-4 text-accent" />
                <div className="flex flex-col min-w-0">
                  <span className="font-bold text-slate-900 truncate">{c.title}</span>
                  <span className="text-[10px] text-slate-400 font-mono font-bold uppercase tracking-tighter">{c.case_number}</span>
                </div>
              </CommandItem>
            ))}
          </CommandGroup>
        )}

        {clients.length > 0 && (
          <CommandGroup heading={<span className="px-2 text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Client Directory</span>}>
            {clients.slice(0, 5).map(c => (
              <CommandItem key={c.id} onSelect={() => runCommand(() => router.push(`/clients`))} className="rounded-xl h-12 px-3 aria-selected:bg-slate-50 transition-colors cursor-pointer">
                <Users className="mr-3 h-4 w-4 text-blue-500" />
                <div className="flex flex-col min-w-0">
                  <span className="font-bold text-slate-900 truncate">{c.full_name}</span>
                  <span className="text-[10px] text-slate-400 truncate">{c.company || 'Individual Client'}</span>
                </div>
              </CommandItem>
            ))}
          </CommandGroup>
        )}

        <div className="my-2 border-t border-slate-50" />

        <CommandGroup heading={<span className="px-2 text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Quick Navigation</span>}>
          <CommandItem onSelect={() => runCommand(() => router.push('/dashboard'))} className="rounded-xl h-10 px-3 aria-selected:bg-slate-50 transition-colors cursor-pointer">
            <LayoutDashboard className="mr-3 h-4 w-4 text-slate-400" />
            <span className="font-semibold text-slate-700 text-sm">Dashboard Overview</span>
          </CommandItem>
          <CommandItem onSelect={() => runCommand(() => router.push('/tasks'))} className="rounded-xl h-10 px-3 aria-selected:bg-slate-50 transition-colors cursor-pointer">
            <CheckSquare className="mr-3 h-4 w-4 text-slate-400" />
            <span className="font-semibold text-slate-700 text-sm">Case Task Board</span>
          </CommandItem>
          <CommandItem onSelect={() => runCommand(() => router.push('/calendar'))} className="rounded-xl h-10 px-3 aria-selected:bg-slate-50 transition-colors cursor-pointer">
            <Calendar className="mr-3 h-4 w-4 text-slate-400" />
            <span className="font-semibold text-slate-700 text-sm">Hearing Calendar</span>
          </CommandItem>
          <CommandItem onSelect={() => runCommand(() => router.push('/documents'))} className="rounded-xl h-10 px-3 aria-selected:bg-slate-50 transition-colors cursor-pointer">
            <FileText className="mr-3 h-4 w-4 text-slate-400" />
            <span className="font-semibold text-slate-700 text-sm">Vault / Legal Documents</span>
          </CommandItem>
        </CommandGroup>

        <div className="my-2 border-t border-slate-50" />

        <CommandGroup heading={<span className="px-2 text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">System</span>}>
          <CommandItem onSelect={() => runCommand(() => router.push('/settings'))} className="rounded-xl h-10 px-3 aria-selected:bg-slate-50 transition-colors cursor-pointer">
            <Settings className="mr-3 h-4 w-4 text-slate-400" />
            <span className="font-semibold text-slate-700 text-sm">Account Settings</span>
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}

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
      <CommandInput placeholder="Search cases, clients, or commands..." />
      <CommandList className="custom-scrollbar">
        <CommandEmpty>No matches found.</CommandEmpty>
        
        {cases.length > 0 && (
          <CommandGroup heading="Active Cases">
            {cases.slice(0, 5).map(c => (
              <CommandItem key={c.id} onSelect={() => runCommand(() => router.push(`/cases/${c.id}`))}>
                <Briefcase className="mr-2 h-4 w-4 text-accent" />
                <div className="flex flex-col">
                  <span className="font-bold">{c.title}</span>
                  <span className="text-[10px] text-slate-400 font-mono uppercase">{c.case_number}</span>
                </div>
              </CommandItem>
            ))}
          </CommandGroup>
        )}

        {clients.length > 0 && (
          <CommandGroup heading="Client Directory">
            {clients.slice(0, 5).map(c => (
              <CommandItem key={c.id} onSelect={() => runCommand(() => router.push(`/clients`))}>
                <Users className="mr-2 h-4 w-4 text-blue-500" />
                <div className="flex flex-col">
                  <span className="font-bold">{c.full_name}</span>
                  <span className="text-[10px] text-slate-400">{c.company || 'Individual Client'}</span>
                </div>
              </CommandItem>
            ))}
          </CommandGroup>
        )}

        <CommandSeparator />

        <CommandGroup heading="Quick Navigation">
          <CommandItem onSelect={() => runCommand(() => router.push('/dashboard'))}>
            <LayoutDashboard className="mr-2 h-4 w-4 text-slate-400" />
            <span>Dashboard</span>
          </CommandItem>
          <CommandItem onSelect={() => runCommand(() => router.push('/tasks'))}>
            <CheckSquare className="mr-2 h-4 w-4 text-slate-400" />
            <span>Task Board</span>
          </CommandItem>
          <CommandItem onSelect={() => runCommand(() => router.push('/calendar'))}>
            <Calendar className="mr-2 h-4 w-4 text-slate-400" />
            <span>Hearing Calendar</span>
          </CommandItem>
          <CommandItem onSelect={() => runCommand(() => router.push('/documents'))}>
            <FileText className="mr-2 h-4 w-4 text-slate-400" />
            <span>Vault / Documents</span>
          </CommandItem>
        </CommandGroup>

        <CommandGroup heading="System">
          <CommandItem onSelect={() => runCommand(() => router.push('/settings'))}>
            <Settings className="mr-2 h-4 w-4 text-slate-400" />
            <span>Account Settings</span>
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}

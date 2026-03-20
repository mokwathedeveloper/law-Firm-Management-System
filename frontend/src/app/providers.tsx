'use client';
import { ApolloProvider } from '@apollo/client';
import { apolloClient } from '@/lib/apollo';
import { CommandPaletteProvider } from '@/hooks/useCommandPalette';
import { UserProvider } from '@/hooks/useCurrentUser';
import { GlobalCommandPalette } from '@/components/layout/GlobalCommandPalette';
import { Toaster } from 'sonner';

import { SidebarProvider } from '@/hooks/useSidebar';

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ApolloProvider client={apolloClient}>
      <UserProvider>
        <SidebarProvider>
          <CommandPaletteProvider>
            {children}
            <GlobalCommandPalette />
            <Toaster position="bottom-right" />
          </CommandPaletteProvider>
        </SidebarProvider>
      </UserProvider>
    </ApolloProvider>
  );
}

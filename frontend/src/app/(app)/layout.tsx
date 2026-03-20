import { Sidebar } from '@/components/layout/Sidebar';
import { TopBar } from '@/components/layout/TopBar';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen w-full overflow-hidden bg-background font-sans antialiased text-foreground">
      {/* Sidebar handles its own desktop/mobile visibility */}
      <Sidebar />

      <div className="flex flex-col flex-1 min-w-0 h-full relative overflow-hidden">
        <TopBar />
        <main className="flex-1 overflow-y-auto p-4 lg:p-8 animate-fade-in custom-scrollbar">
          <div className="mx-auto max-w-7xl w-full">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
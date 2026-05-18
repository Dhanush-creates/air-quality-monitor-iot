import { ReactNode } from 'react';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';

interface AppLayoutProps {
  children: ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  return (
    <div className="min-h-screen" style={{ background: '#080c10' }}>
      <Sidebar />
      <TopBar />
      <main
        className="ml-[240px] mt-[60px] p-6 min-h-[calc(100vh-60px)]"
        style={{ background: '#080c10' }}
      >
        {children}
      </main>
    </div>
  );
}

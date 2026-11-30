import type { ReactNode } from 'react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';

export function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50 transition-colors duration-200 dark:bg-[#070f1f]">
      <Navbar />
      <main className="flex-1 animate-fade-up">{children}</main>
      <Footer />
    </div>
  );
}

import type { ReactNode } from 'react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';

export function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-[#f4f7fc] transition-colors duration-200 dark:bg-[#050a18]">
      <Navbar />
      <main className="flex-1 animate-fade-up">{children}</main>
      <Footer />
    </div>
  );
}

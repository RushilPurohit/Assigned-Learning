import React from 'react';
import { TopNav } from './TopNav';

export function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen w-full bg-[#f5f7fb] text-[#172b4d] dark:bg-slate-950 dark:text-slate-100">
      <TopNav />
      <main className="mx-auto w-full max-w-[1200px] px-4 py-8 sm:px-8 sm:py-10">
        {children}
      </main>
    </div>
  );
}

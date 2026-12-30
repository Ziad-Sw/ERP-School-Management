'use client';

import { useState } from 'react';

import type { ReactNode } from 'react';

import { Header } from './Header';
import { Sidebar } from './Sidebar';

/** The dashboard frame: the rail, the top bar and the drawer state they share. */
export function DashboardShell({ children }: { children: ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="flex min-h-screen w-full bg-white">
      <Sidebar mobileOpen={menuOpen} onClose={() => setMenuOpen(false)} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Header onOpenMenu={() => setMenuOpen(true)} />
        {children}
      </div>
    </div>
  );
}

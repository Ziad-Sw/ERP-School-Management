'use client';

import { AuthHero } from './AuthHero';

/**
 * Split auth layout: the hero copy and the card share one row, in DOM order
 * hero → card. In RTL the hero lands on the right and the card on the left
 * (the Figma composition); in LTR the whole thing mirrors.
 */
export function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <main className="min-h-screen w-full bg-auth-panel">
      <div className="mx-auto flex min-h-screen w-full max-w-[75.6rem] items-center justify-between gap-8 px-16 py-12">
        <AuthHero />
        <div className="shrink-0">{children}</div>
      </div>
    </main>
  );
}

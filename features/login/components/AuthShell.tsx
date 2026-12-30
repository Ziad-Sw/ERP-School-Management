'use client';

import { AuthHero } from './AuthHero';

/**
 * Split auth layout: the hero copy and the card share one row, in DOM order
 * hero → card. In RTL the hero lands on the right and the card on the left
 * (the Figma composition); in LTR the whole thing mirrors.
 */
export function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex min-h-screen w-full items-center justify-center overflow-y-auto bg-auth-panel">
      {/* .auth-scale: the auth family keeps its own readable size (globals.css). */}
      <div className="auth-scale mx-auto flex w-full max-w-[75.6rem] items-center justify-between gap-8 px-16 py-12">
        <AuthHero />
        <div className="shrink-0">{children}</div>
      </div>
    </main>
  );
}

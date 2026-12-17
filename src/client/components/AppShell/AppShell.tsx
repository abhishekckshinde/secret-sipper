import type { ReactNode } from 'react';
import './AppShell.css';

/** The soft gradient background with drifting glows, and a centred phone-width column. */
export function AppShell({ children }: { children: ReactNode }) {
  return (
    <main className="shell">
      <div aria-hidden="true" className="shell__glow shell__glow--pink" />
      <div aria-hidden="true" className="shell__glow shell__glow--peach" />
      <div className="shell__column">{children}</div>
    </main>
  );
}

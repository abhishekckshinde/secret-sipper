import type { ReactNode } from 'react';
import './Notice.css';

/** A soft panel for a short message or tip. */
export function Notice({ children, tone = 'glass', role }: { children: ReactNode; tone?: 'glass' | 'warm'; role?: 'status' }) {
  return <div role={role} className={`notice notice--${tone}`}>{children}</div>;
}

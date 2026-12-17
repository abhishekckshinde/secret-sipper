import type { ReactNode } from 'react';
import './PageTitle.css';

/** The big gradient heading at the top of a screen. */
export function PageTitle({ children, size = 'lg' }: { children: ReactNode; size?: 'lg' | 'xl' }) {
  return <h1 className={`page-title page-title--${size}`}>{children}</h1>;
}

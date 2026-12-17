import type { ReactNode } from 'react';
import './Notice.css';

/** A soft panel for a short message or tip. */
type Props = { children: ReactNode; tone?: 'glass' | 'warm'; role?: 'status'; className?: string };

export function Notice({ children, tone = 'glass', role, className = '' }: Props) {
  return <div role={role} className={['notice', `notice--${tone}`, className].filter(Boolean).join(' ')}>{children}</div>;
}

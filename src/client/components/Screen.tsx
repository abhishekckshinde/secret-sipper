import type { ReactNode } from 'react';
import './Screen.css';

type Props = { children: ReactNode; footer?: ReactNode; className?: string };

/** Page layout: content that rises in, with an optional sticky footer for the main button. */
export function Screen({ children, footer, className = '' }: Props) {
  return (
    <div className={`screen stagger ${className}`}>
      {children}
      {footer && <div className="screen__footer">{footer}</div>}
    </div>
  );
}

export function PageTitle({ children, size = 'lg' }: { children: ReactNode; size?: 'lg' | 'xl' }) {
  return <h1 className={`page-title page-title--${size}`}>{children}</h1>;
}

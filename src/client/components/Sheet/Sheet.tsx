import type { ReactNode } from 'react';
import { Button } from '../Button';
import './Sheet.css';

type Props = { title: string; closeLabel: string; onClose: () => void; children: ReactNode };

/** A panel that slides up from the bottom over the game. */
export function Sheet({ title, closeLabel, onClose, children }: Props) {
  return (
    <div className="sheet-backdrop">
      <div role="dialog" aria-modal="true" aria-label={title} className="sheet">
        <h2 className="sheet__title">{title}</h2>
        {children}
        <Button variant="close" size="lg" onClick={onClose}>{closeLabel}</Button>
      </div>
    </div>
  );
}

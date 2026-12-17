import type { CardKind } from '../../game/types';
import { paperClass } from '../../theme/paper';
import './PaperStrip.css';

/** A strip of a kind's wrapping paper, e.g. across the top of an opened card. */
export function PaperStrip({ kind, size = 'md' }: { kind: CardKind; size?: 'sm' | 'md' | 'lg' }) {
  return <div className={`paper-strip paper-strip--${size} ${paperClass(kind)}`} />;
}

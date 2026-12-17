import type { CardKind } from '../../game/types';
import { paperClass } from '../../theme/paper';
import { Bow } from '../Bow';
import { GiftTag } from '../GiftTag';
import { Ribbon } from '../Ribbon';
import './WrappedCard.css';

type Props = { kind: CardKind; to: string; tag: string; onUnwrap: () => void };

/** A wrapped card with a gift tag. Tap to open. */
export function WrappedCard({ kind, to, tag, onUnwrap }: Props) {
  return (
    <>
      <button type="button" className={`wrapped ${paperClass(kind)}`} aria-label={`To ${to}. ${tag}. Tap to unwrap.`} onClick={onUnwrap}>
        <Ribbon direction="down" />
        <Ribbon direction="across" />
        <span className="wrapped__sheen" />
        <Bow motion="wiggle" />
        <GiftTag to={to} note={tag} />
      </button>
      <div className="wrapped__hint">Tap to unwrap</div>
    </>
  );
}

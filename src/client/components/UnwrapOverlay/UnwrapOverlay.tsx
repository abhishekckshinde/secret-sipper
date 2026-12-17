import type { CardKind } from '../../game/types';
import { paperClass } from '../../theme/paper';
import { Bow } from '../Bow';
import { Ribbon } from '../Ribbon';
import './UnwrapOverlay.css';

/** Paper tearing away from a just-opened card. Lay it over the card for about a second. */
export function UnwrapOverlay({ kind }: { kind: CardKind }) {
  return (
    <div aria-hidden="true" className={paperClass(kind)}>
      <div className="tear tear--left"><div className="tear__paper" /></div>
      <div className="tear tear--right"><div className="tear__paper" /></div>
      <Ribbon direction="down" leaving />
      <Ribbon direction="across" leaving />
      <Bow motion="flying" />
    </div>
  );
}

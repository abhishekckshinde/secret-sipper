import './FloatingGift.css';

export type GiftColour = 'lilac' | 'peach' | 'pink';

const RIBBON: Record<GiftColour, string> = { lilac: 'ribbon--gold', peach: 'ribbon--plum', pink: 'ribbon--gold' };

/** A small wrapped present that bobs up and down. Decoration only. */
export function FloatingGift({ colour }: { colour: GiftColour }) {
  return (
    <div aria-hidden="true" className={`floating-gift floating-gift--${colour} ${RIBBON[colour]}`}>
      <div className="floating-gift__paper">
        <div className="floating-gift__ribbon floating-gift__ribbon--down" />
        <div className="floating-gift__ribbon floating-gift__ribbon--across" />
      </div>
    </div>
  );
}

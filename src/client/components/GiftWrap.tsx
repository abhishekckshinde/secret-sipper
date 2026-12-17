import type { CSSProperties } from 'react';
import type { Wrapping } from '../theme/papers';
import { Bow } from './Bow';
import './GiftWrap.css';

const paperStyle = (w: Wrapping) => ({ '--paper': w.paper, '--ribbon': w.ribbon.band }) as CSSProperties;

type WrappedProps = { wrapping: Wrapping; to: string; tag: string; onUnwrap: () => void };

/** A wrapped card with a gift tag. Tap to open. */
export function WrappedCard({ wrapping, to, tag, onUnwrap }: WrappedProps) {
  return (
    <>
      <button type="button" className="wrapped" style={paperStyle(wrapping)} aria-label={`To ${to}. ${tag}. Tap to unwrap.`} onClick={onUnwrap}>
        <span className="ribbon ribbon--down" />
        <span className="ribbon ribbon--across" />
        <span className="wrapped__sheen" />
        <Bow ribbon={wrapping.ribbon} className="bow bow--wiggle" />
        <span className="gift-tag">
          <span className="gift-tag__hole" />
          <span className="gift-tag__to">To</span>
          <span className="gift-tag__name">{to}</span>
          <span className="gift-tag__note">{tag}</span>
        </span>
      </button>
      <div className="wrapped__hint">Tap to unwrap</div>
    </>
  );
}

/** Paper tearing away from a just-opened card. Lay it over the card for about a second. */
export function UnwrapOverlay({ wrapping }: { wrapping: Wrapping }) {
  return (
    <div aria-hidden="true" style={paperStyle(wrapping)}>
      <div className="tear tear--left"><div className="tear__paper" /></div>
      <div className="tear tear--right"><div className="tear__paper" /></div>
      <div className="ribbon ribbon--down ribbon--leaving-up" />
      <div className="ribbon ribbon--across ribbon--leaving-side" />
      <Bow ribbon={wrapping.ribbon} className="bow bow--flying" />
    </div>
  );
}

/** A strip of wrapping paper, e.g. across the top of an opened card. */
export function PaperStrip({ wrapping, height }: { wrapping: Wrapping; height: number }) {
  return <div className="paper-strip" style={{ ...paperStyle(wrapping), height }} />;
}

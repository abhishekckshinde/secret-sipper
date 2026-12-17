import './Ribbon.css';

type Props = { direction: 'down' | 'across'; leaving?: boolean };

/** A ribbon band across a wrapped card. `leaving` slides it off as the card opens. */
export function Ribbon({ direction, leaving = false }: Props) {
  return <span aria-hidden="true" className={`ribbon ribbon--${direction} ${leaving ? 'is-leaving' : ''}`} />;
}

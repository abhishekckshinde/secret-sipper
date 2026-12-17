import { PIN_LENGTH } from '../../../shared/party';
import './PinCells.css';

type Props = { pin: string; hidden: boolean; shakeKey: number };

/** The four PIN boxes. Shows dots when `hidden`; shakes when `shakeKey` changes. */
export function PinCells({ pin, hidden, shakeKey }: Props) {
  return (
    <div key={shakeKey} className={`pin-cells ${shakeKey ? 'is-shaking' : ''}`}>
      {Array.from({ length: PIN_LENGTH }, (_, i) => (
        <div key={i} className={`pin-cell ${i === pin.length ? 'is-current' : ''} ${pin[i] ? 'is-filled' : ''}`}>
          {pin[i] ? (hidden ? '•' : pin[i]) : ''}
        </div>
      ))}
    </div>
  );
}

import { PIN_LENGTH } from '../game/rules';
import './PinPad.css';

type Props = {
  pin: string;
  /** Show dots instead of digits (when unlocking someone else's party). */
  hidden: boolean;
  disabled: boolean;
  shakeKey: number;
  onDigit: (digit: string) => void;
  onDelete: () => void;
  /** The bottom-right key, e.g. "Play". Leave out for an empty slot. */
  action?: { label: string; ariaLabel: string; onPress: () => void; disabled: boolean };
};

const DIGITS = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];

/** Four PIN boxes and a phone-style keypad. */
export function PinPad({ pin, hidden, disabled, shakeKey, onDigit, onDelete, action }: Props) {
  return (
    <>
      <div key={shakeKey} className={`pin-cells ${shakeKey ? 'is-shaking' : ''}`}>
        {Array.from({ length: PIN_LENGTH }, (_, i) => (
          <div key={i} className={`pin-cell ${i === pin.length ? 'is-current' : ''} ${pin[i] ? 'is-filled' : ''}`}>
            {pin[i] ? (hidden ? '•' : pin[i]) : ''}
          </div>
        ))}
      </div>
      <div className="keypad">
        {DIGITS.map((d) => <Key key={d} label={d} disabled={disabled} onPress={() => onDigit(d)} />)}
        <Key label="Delete" ariaLabel="Delete last digit" look="plain" disabled={disabled || !pin} onPress={onDelete} />
        <Key label="0" disabled={disabled} onPress={() => onDigit('0')} />
        {action
          ? <Key label={action.label} ariaLabel={action.ariaLabel} look="action" disabled={action.disabled} onPress={action.onPress} />
          : <span aria-hidden="true" />}
      </div>
    </>
  );
}

type KeyProps = { label: string; ariaLabel?: string; look?: 'digit' | 'plain' | 'action'; disabled: boolean; onPress: () => void };

function Key({ label, ariaLabel = label, look = 'digit', disabled, onPress }: KeyProps) {
  return <button type="button" className={`key key--${look}`} aria-label={ariaLabel} disabled={disabled} onClick={onPress}>{label}</button>;
}

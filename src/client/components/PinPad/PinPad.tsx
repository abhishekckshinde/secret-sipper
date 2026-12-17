import { PinCells } from '../PinCells';
import { PinKey } from '../PinKey';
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

/** PIN boxes and a phone-style keypad. */
export function PinPad({ pin, hidden, disabled, shakeKey, onDigit, onDelete, action }: Props) {
  return (
    <>
      <PinCells pin={pin} hidden={hidden} shakeKey={shakeKey} />
      <div className="keypad">
        {DIGITS.map((d) => <PinKey key={d} label={d} disabled={disabled} onPress={() => onDigit(d)} />)}
        <PinKey label="Delete" ariaLabel="Delete last digit" look="plain" disabled={disabled || !pin} onPress={onDelete} />
        <PinKey label="0" disabled={disabled} onPress={() => onDigit('0')} />
        {action
          ? <PinKey label={action.label} ariaLabel={action.ariaLabel} look="action" disabled={action.disabled} onPress={action.onPress} />
          : <span aria-hidden="true" />}
      </div>
    </>
  );
}

import './PinKey.css';

type Props = { label: string; ariaLabel?: string; look?: 'digit' | 'plain' | 'action'; disabled: boolean; onPress: () => void };

/** One key on the PIN keypad. */
export function PinKey({ label, ariaLabel = label, look = 'digit', disabled, onPress }: Props) {
  return <button type="button" className={`pin-key pin-key--${look}`} aria-label={ariaLabel} disabled={disabled} onClick={onPress}>{label}</button>;
}

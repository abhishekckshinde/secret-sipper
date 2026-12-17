import './Stepper.css';

type Props = { value: number; unit: string; min: number; max: number; onChange: (value: number) => void; noun: string };

/** − 6 players + */
export function Stepper({ value, unit, min, max, onChange, noun }: Props) {
  return (
    <div className="stepper">
      <button type="button" className="stepper__btn" aria-label={`One ${noun} fewer`} disabled={value <= min} onClick={() => onChange(value - 1)}>−</button>
      <div aria-live="polite" className="stepper__value"><div className="stepper__number">{value}</div><div className="stepper__unit">{unit}</div></div>
      <button type="button" className="stepper__btn" aria-label={`One more ${noun}`} disabled={value >= max} onClick={() => onChange(value + 1)}>+</button>
    </div>
  );
}

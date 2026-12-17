import './Toggle.css';

type Props = { label: string; note: string; on: boolean; onChange: (on: boolean) => void };

/** An on/off switch with a label and a line explaining the current setting. */
export function Toggle({ label, note, on, onChange }: Props) {
  return (
    <button type="button" role="switch" aria-checked={on} className="toggle" onClick={() => onChange(!on)}>
      <span className="toggle__text"><span className="toggle__label">{label}</span><span className="toggle__note">{note}</span></span>
      <span className={`toggle__track ${on ? 'is-on' : ''}`}><span className="toggle__knob" /></span>
    </button>
  );
}

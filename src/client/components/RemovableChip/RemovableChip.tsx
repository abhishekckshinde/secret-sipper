import { CrossIcon } from '../CrossIcon';
import './RemovableChip.css';

/** A name tag that removes itself when tapped. */
export function RemovableChip({ label, onRemove, disabled }: { label: string; onRemove: () => void; disabled?: boolean }) {
  return (
    <button type="button" className="chip" aria-label={`Remove ${label}`} disabled={disabled} onClick={onRemove}>
      {label}<CrossIcon size={12} />
    </button>
  );
}

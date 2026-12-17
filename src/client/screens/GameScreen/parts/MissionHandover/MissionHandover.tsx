import { Button } from '../../../../components/Button';
import './MissionHandover.css';

/** Keeps a secret mission hidden until the right person has the phone. */
export function MissionHandover({ name, onReveal }: { name: string; onReveal: () => void }) {
  return (
    <div className="mission">
      <p className="mission__text">Hand the phone to {name}. Everyone else, look away.</p>
      <Button size="lg" onClick={onReveal}>Show my mission</Button>
    </div>
  );
}

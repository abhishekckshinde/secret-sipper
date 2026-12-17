import { Sheet } from '../../components/Sheet';
import './HelpSheet.css';

const STEPS = [
  'Sit in a circle with a drink each. Keep the phone in the middle.',
  'Unwrap a card and do what it says. Some are for everyone, some are for one person.',
  "Swapping gifts? At gift time, open yours and guess who it's from. Guess right and the giver takes 2 sips. Guess wrong and you do.",
  'Some cards have a timer. Clear a bit of space, press start and go.',
  "Don't like a card, or not up for a physical one? Swap it, no penalty.",
];

export function HelpSheet({ onClose }: { onClose: () => void }) {
  return (
    <Sheet title="How to play" closeLabel="Got it" onClose={onClose}>
      <ol className="help-steps">{STEPS.map((step) => <li key={step}>{step}</li>)}</ol>
    </Sheet>
  );
}

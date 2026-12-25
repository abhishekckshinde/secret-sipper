import type { Level } from '@/lib/cards';
import { GAPS, planLabel, type Settings } from '@/lib/game';
import { cn } from '@/lib/utils';

import { PAPER } from './kindStyles';
import { Button } from './ui/button';

interface MoodScreenProps {
  settings: Settings;
  playerCount: number;
  onBack: () => void;
  onChange: (change: Partial<Settings>) => void;
  onStart: () => void;
}

const LEVELS: { id: Level; name: string; about: string; paper: string }[] = [
  { id: 'mild', name: 'Mild', about: 'Safe even with parents in the room.', paper: PAPER.water },
  {
    id: 'cheeky',
    name: 'Cheeky',
    about: 'Adds crushes, exes and double meanings. Nothing raunchy.',
    paper: PAPER.dare,
  },
];

export function MoodScreen({ settings, playerCount, onBack, onChange, onStart }: MoodScreenProps) {
  const { gifts } = settings;
  return (
    <div className="stagger flex flex-1 flex-col gap-4.5 px-5 pt-4 pb-[max(22px,env(safe-area-inset-bottom))]">
      <Button
        variant="link"
        size="none"
        className="min-h-11 self-start pr-3 no-underline"
        onClick={onBack}
      >
        Back
      </Button>
      <h1 className="gradient-title m-0 text-title">Set the mood</h1>

      <div className="grid grid-cols-2 gap-3">
        {LEVELS.map((level) => {
          const on = settings.level === level.id;
          return (
            <button
              key={level.id}
              type="button"
              aria-pressed={on}
              aria-label={level.name}
              aria-describedby={`level-${level.id}`}
              onClick={() => onChange({ level: level.id })}
              className={cn(
                'flex flex-col overflow-hidden rounded-tile bg-surface p-0 text-left text-ink',
                on ? 'shadow-picked' : 'inset-ring-[1.5px] inset-ring-line'
              )}
            >
              <span className={cn('block h-23', level.paper)} />
              <span className="flex flex-col gap-1 px-3.5 pt-3.5 pb-4.5">
                <span className="font-display text-level">{level.name}</span>
                <span id={`level-${level.id}`} className="text-small">
                  {level.about}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={gifts}
        aria-label="Mystery gift swap"
        aria-describedby="gift-note"
        onClick={() => onChange({ gifts: !gifts })}
        className="flex items-center justify-between gap-4 rounded-tile bg-glass px-4 py-3.5 text-left inset-ring-[1.5px] inset-ring-line-faint"
      >
        <span className="flex flex-col gap-0.5">
          <span className="text-ui font-extrabold">Mystery gift swap</span>
          <span id="gift-note" className="text-small">
            {gifts
              ? 'On. Everyone opens a gift and guesses who gave it.'
              : 'Off. Just cards and drinks.'}
          </span>
        </span>
        <span
          className={cn(
            'box-border h-8.5 w-14.5 flex-none rounded-full p-1 transition-colors duration-250',
            gifts ? 'bg-linear-120 from-mango-1 to-mango-2' : 'bg-switch-off'
          )}
        >
          <span
            className={cn(
              'block size-6.5 rounded-full bg-white shadow-knob transition-transform duration-280 ease-knob',
              gifts && 'translate-x-6'
            )}
          />
        </span>
      </button>

      <h2 className="m-0 text-lead font-extrabold">
        {gifts ? 'Cards between gifts' : 'Cards per player'}
      </h2>
      <div className="grid grid-cols-3 gap-2.5">
        {GAPS.map((gap) => {
          const on = settings.gap === gap.value;
          return (
            <button
              key={gap.value}
              type="button"
              aria-pressed={on}
              onClick={() => onChange({ gap: gap.value })}
              className={cn(
                'flex min-h-18 flex-col items-center justify-center rounded-button inset-ring-2 inset-ring-ink-soft',
                on ? 'bg-linear-120 from-mango-1 to-mango-2 text-white' : 'bg-transparent text-ink'
              )}
            >
              <span className="text-choice font-extrabold">{gap.value}</span>
              <span className="text-small font-semibold">{gap.name}</span>
            </button>
          );
        })}
      </div>
      <p className="m-0">{planLabel(playerCount, settings)}</p>
      <Button className="mt-auto" onClick={onStart}>
        Start the party
      </Button>
    </div>
  );
}

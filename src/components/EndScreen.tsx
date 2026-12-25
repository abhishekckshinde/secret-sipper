import type { Award } from '@/lib/game';
import { cn } from '@/lib/utils';

import { PAPER } from './kindStyles';
import { Button } from './ui/button';

interface EndScreenProps {
  awards: Award[];
  onAgain: () => void;
  onWipe: () => void;
}

export function EndScreen({ awards, onAgain, onWipe }: EndScreenProps) {
  return (
    <div className="stagger flex flex-1 flex-col gap-4.5 px-5 pt-13 pb-[max(22px,env(safe-area-inset-bottom))]">
      <h1 className="gradient-title m-0 text-ending">That&apos;s a wrap</h1>
      {awards.length > 0 && (
        <ul className="stagger m-0 flex list-none flex-col gap-3.5 p-0">
          {awards.map((award) => (
            <li key={award.title} className="overflow-hidden rounded-tile bg-surface text-ink">
              <div className={cn('h-5.5', PAPER[award.kind])} />
              <div className="flex flex-col gap-1 px-4.5 pt-4 pb-4.5">
                <h2 className="m-0 font-display text-award font-normal text-berry">
                  {award.title}
                </h2>
                <div className="text-who font-extrabold wrap-anywhere">{award.who}</div>
                <div className="text-note">{award.why}</div>
              </div>
            </li>
          ))}
        </ul>
      )}
      <p className="m-0">
        Drink some water, finish the snacks, and text the group when you&apos;re home.
      </p>
      <div className="mt-auto flex flex-col gap-2.5">
        <Button onClick={onAgain}>Play again, same people</Button>
        <Button variant="outline" size="md" onClick={onWipe}>
          Finish and delete names
        </Button>
      </div>
    </div>
  );
}

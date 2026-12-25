import { MAX_PLAYERS, MIN_PLAYERS, NAME_MAX, type Player } from '@/lib/game';

import { CloseIcon } from './CloseIcon';
import { Button } from './ui/button';

interface PlayersScreenProps {
  players: Player[];
  onBack: () => void;
  onNext: () => void;
  onFewer: () => void;
  onMore: () => void;
  onRename: (id: string, name: string) => void;
  onDrop: (id: string) => void;
}

const stepper = 'size-15 rounded-field bg-white text-sheet font-bold text-berry shadow-key';

export function PlayersScreen({
  players,
  onBack,
  onNext,
  onFewer,
  onMore,
  onRename,
  onDrop,
}: PlayersScreenProps) {
  const atMin = players.length <= MIN_PLAYERS;
  const atMax = players.length >= MAX_PLAYERS;
  return (
    <div className="stagger flex flex-1 flex-col gap-4.5 px-5 pt-4">
      <Button
        variant="link"
        size="none"
        className="min-h-11 self-start pr-3 no-underline"
        onClick={onBack}
      >
        Back
      </Button>
      <h1 className="gradient-title m-0 text-title">Who&apos;s playing?</h1>
      <div className="flex items-center justify-between rounded-tile bg-linear-120 from-count-1 to-count-2 p-2.5">
        <button
          type="button"
          onClick={onFewer}
          disabled={atMin}
          aria-label="One player fewer"
          className={stepper}
        >
          −
        </button>
        <div aria-live="polite" className="text-center">
          <div className="font-display text-count">{players.length}</div>
          <div className="text-small font-bold">players</div>
        </div>
        <button
          type="button"
          onClick={onMore}
          disabled={atMax}
          aria-label="One more player"
          className={stepper}
        >
          +
        </button>
      </div>
      <div className="pop-children flex flex-col gap-2 pb-3">
        {players.map((player, i) => (
          <div key={player.id} className="flex items-center gap-2">
            <input
              value={player.name}
              onChange={(e) => onRename(player.id, e.target.value)}
              placeholder={`Player ${i + 1}`}
              aria-label={`Name of player ${i + 1}`}
              maxLength={NAME_MAX}
              autoComplete="off"
              enterKeyHint="next"
              className="h-13 min-w-0 flex-1 rounded-field border-[1.5px] border-line bg-surface px-4 text-ui font-bold text-ink"
            />
            <button
              type="button"
              onClick={() => onDrop(player.id)}
              disabled={atMin}
              aria-label={`Remove ${player.name || `player ${i + 1}`}`}
              className="grid h-13 w-12 place-items-center rounded-field bg-transparent"
            >
              <CloseIcon size={20} />
            </button>
          </div>
        ))}
      </div>
      <div className="sticky bottom-0 z-3 -mx-5 mt-auto bg-linear-to-b from-fade/0 to-fade to-[34%] px-5 pt-3.5 pb-[max(22px,env(safe-area-inset-bottom))]">
        <Button className="w-full" onClick={onNext}>
          Next
        </Button>
      </div>
    </div>
  );
}

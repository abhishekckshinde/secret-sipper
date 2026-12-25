'use client';

import * as Dialog from '@radix-ui/react-dialog';

import { MAX_PLAYERS, MIN_PLAYERS, NAME_MAX, type Player } from '@/lib/game';

import { CloseIcon } from './CloseIcon';
import type { Sheet } from './useParty';
import { Button } from './ui/button';

interface PartySheetProps {
  sheet: Sheet;
  players: Player[];
  late: string;
  onClose: () => void;
  onHelp: () => void;
  onTypeLate: (name: string) => void;
  onAddLate: () => void;
  onRemove: (id: string) => void;
  onFinish: () => void;
}

/**
 * The bottom sheet for "How to play" and the party menu. Radix Dialog gives
 * it the focus trap, Escape to close and the inert background
 * (portfolio-web ARCHITECTURE.md §7: Radix over hand-rolled ARIA).
 */
export function PartySheet({
  sheet,
  players,
  late,
  onClose,
  onHelp,
  onTypeLate,
  onAddLate,
  onRemove,
  onFinish,
}: PartySheetProps) {
  const isMenu = sheet === 'menu';
  const atMin = players.length <= MIN_PLAYERS;
  const canAdd = late.trim().length > 0 && players.length < MAX_PLAYERS;
  return (
    <Dialog.Root open={sheet !== null} onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-5 animate-fade bg-scrim" />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed inset-x-0 bottom-0 z-6 mx-auto box-border flex max-h-[88vh] w-full max-w-table animate-sheet-up flex-col gap-3.5 overflow-y-auto rounded-t-sheet bg-surface px-5 pt-6 pb-[max(24px,env(safe-area-inset-bottom))] font-body text-ink"
        >
          <Dialog.Title className="m-0 font-display text-sheet font-normal text-berry">
            {isMenu ? 'Party menu' : 'How to play'}
          </Dialog.Title>

          {isMenu ? (
            <>
              <form
                className="flex gap-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (canAdd) onAddLate();
                }}
              >
                <input
                  value={late}
                  onChange={(e) => onTypeLate(e.target.value)}
                  placeholder="Late arrival's name"
                  aria-label="Late arrival's name"
                  maxLength={NAME_MAX}
                  autoComplete="off"
                  className="h-13 min-w-0 flex-1 rounded-field border-2 border-ink bg-white px-3.5 text-body font-bold text-ink"
                />
                <Button
                  type="submit"
                  size="none"
                  className="min-h-13 rounded-field px-5"
                  disabled={!canAdd}
                >
                  Add
                </Button>
              </form>
              <div className="flex flex-wrap gap-2">
                {players.map((player) => (
                  <button
                    key={player.id}
                    type="button"
                    onClick={() => onRemove(player.id)}
                    disabled={atMin}
                    aria-label={`Remove ${player.name}`}
                    className="flex min-h-11 items-center gap-2 rounded-field bg-linear-120 from-chip-1 to-chip-2 px-3 font-bold"
                  >
                    {player.name}
                    <CloseIcon size={12} />
                  </button>
                ))}
              </div>
              <Button variant="ink" size="md" onClick={onHelp}>
                How to play
              </Button>
              <Button variant="danger" size="md" onClick={onFinish}>
                End the game
              </Button>
            </>
          ) : (
            <ol className="m-0 flex list-decimal flex-col gap-3 pl-5.5 text-ui">
              <li>Sit in a circle with a drink each. Keep the phone in the middle.</li>
              <li>
                Unwrap a card and do what it says. Some are for everyone, some are for one person.
              </li>
              <li>
                Swapping gifts? At gift time, open yours and guess who it&apos;s from. Guess right
                and the giver takes 2 sips. Guess wrong and you do.
              </li>
              <li>Some cards have a timer. Clear a bit of space, press start and go.</li>
              <li>Don&apos;t like a card, or not up for a physical one? Swap it, no penalty.</li>
            </ol>
          )}

          <Dialog.Close asChild>
            <Button variant="close" size="none" className="min-h-13.5 rounded-button">
              {isMenu ? 'Back to the game' : 'Got it'}
            </Button>
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

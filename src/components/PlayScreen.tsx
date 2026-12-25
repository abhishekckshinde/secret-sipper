import { KIND_INFO } from '@/lib/cards';
import { activeRule, giftOutcome, nameOf, progressLabel, type DeckCard } from '@/lib/game';
import { cn } from '@/lib/utils';

import { ChallengeTimer } from './ChallengeTimer';
import { PAPER, RIBBON } from './kindStyles';
import { PeelOverlay } from './PeelOverlay';
import type { PartyActions, PartyState } from './useParty';
import { WrappedCard } from './WrappedCard';
import { Button } from './ui/button';

interface PlayScreenProps {
  state: PartyState;
  actions: PartyActions;
}

const chip = 'bg-linear-120 from-chip-1 to-chip-2';

export function PlayScreen({ state, actions }: PlayScreenProps) {
  const { deck, pos, phase, players, results, timer, fresh, swaps } = state;
  const current: DeckCard | undefined = deck[pos];
  if (!current) return null;

  const { kind, card } = current;
  const info = KIND_INFO[kind];
  const to = current.to ? nameOf(players, current.to) : 'Everyone';
  const last = deck.length - 1 === pos;

  let text = card?.text ?? '';
  let foot =
    phase === 'answer'
      ? 'First one right picks who takes 2 sips. Nobody got it? Everyone sips.'
      : info.foot;
  const result = results.at(-1);
  if (kind === 'gift' && phase === 'result' && result)
    ({ text, foot } = giftOutcome(result, players));

  const picking = phase === 'guess' || phase === 'own';
  const rule = activeRule(deck, pos);
  const isTimed = kind === 'timed' && phase === 'open' && card;
  const seconds = card?.seconds ?? 60;
  const live = timer && timer.pos === pos && timer.cardId === card?.id ? timer.left : null;
  const showText = phase === 'open' || phase === 'answer' || phase === 'result';
  const textAnimation = fresh ? 'animate-rise-late' : swaps ? 'animate-swap' : '';

  return (
    <div className="flex flex-1 flex-col gap-3.5 px-5 pt-3.5 pb-[max(20px,env(safe-area-inset-bottom))]">
      <header className="flex items-center justify-between">
        <h1 className="sr-only">Secret Sipper</h1>
        <p className="m-0 font-bold" aria-live="polite">
          {progressLabel(deck, pos)}
        </p>
        <Button variant="glass" size="sm" className="px-4" onClick={actions.openMenu}>
          Menu
        </Button>
      </header>

      {phase === 'wrapped' ? (
        <WrappedCard key={pos} kind={kind} to={to} onUnwrap={actions.unwrap} />
      ) : (
        <>
          <section
            aria-label={info.name}
            className={cn(
              'relative z-0 flex min-h-107.5 flex-1 flex-col overflow-hidden rounded-card bg-linear-170 from-card-top to-card-bottom text-ink shadow-card',
              RIBBON[kind]
            )}
          >
            <div className={cn('h-6.5 flex-none', PAPER[kind])} />
            <div className="flex flex-1 flex-col gap-4 p-5.5">
              <div className="flex flex-col gap-0.5">
                <h2 className="m-0 font-display text-kind font-normal text-berry">{info.name}</h2>
                <div className="font-bold">For {current.to ? to : 'everyone'}</div>
              </div>

              {showText && (
                <p
                  key={`${card?.id ?? 'gift'}-${swaps}`}
                  className={cn(
                    'my-auto text-card font-extrabold tracking-[-0.01em] text-pretty',
                    textAnimation
                  )}
                >
                  {text}
                </p>
              )}

              {phase === 'answer' && card?.answer && (
                <div
                  aria-live="polite"
                  className="flex animate-pop-in flex-col gap-1 border-t-3 border-dotted border-answer-rule pt-4"
                >
                  <span className="font-bold">Answer</span>
                  <span className="text-answer font-extrabold text-pretty text-berry">
                    {card.answer}
                  </span>
                </div>
              )}

              {isTimed && (
                <ChallengeTimer
                  seconds={seconds}
                  left={live}
                  onStart={() => actions.startTimer(seconds, card.id)}
                />
              )}

              {phase === 'hidden' && (
                <div className="my-auto flex flex-col gap-4.5">
                  <p className="m-0 text-answer font-extrabold">
                    Hand the phone to {to}. Everyone else, look away.
                  </p>
                  <Button
                    size="none"
                    className="min-h-14.5 rounded-button text-ui"
                    onClick={actions.reveal}
                  >
                    Show my mission
                  </Button>
                </div>
              )}

              {picking && (
                <>
                  <p className="m-0 text-prompt font-extrabold text-pretty">
                    {phase === 'guess'
                      ? `${to}, open your gift. Who's it from?`
                      : `${to} says ${nameOf(players, state.guess)}. Real giver, own up!`}
                  </p>
                  <div className="pop-children grid grid-cols-2 gap-2.5">
                    {players
                      .filter((p) => p.id !== current.to)
                      .map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() =>
                            phase === 'guess' ? actions.pickGuess(p.id) : actions.ownUp(p.id)
                          }
                          className={cn(
                            'min-h-13.5 rounded-field px-2.5 py-1.5 font-extrabold wrap-anywhere',
                            chip
                          )}
                        >
                          {p.name}
                        </button>
                      ))}
                  </div>
                  {phase === 'own' && (
                    <Button
                      variant="link"
                      size="none"
                      className="min-h-12"
                      onClick={() => actions.ownUp(null)}
                    >
                      Nobody&apos;s owning up
                    </Button>
                  )}
                </>
              )}

              {foot && !picking && phase !== 'hidden' && (
                <div
                  className={cn('mt-auto rounded-button px-4 py-3.5 font-bold text-pretty', chip)}
                >
                  {foot}
                </div>
              )}
            </div>
            {fresh && <PeelOverlay kind={kind} />}
          </section>

          {phase === 'open' && (kind === 'dare' || kind === 'timed') && (
            <div className="grid grid-cols-2 gap-2.5">
              <Button
                size="none"
                className="min-h-14.5 rounded-button text-ui"
                onClick={actions.dareDone}
              >
                Did it
              </Button>
              <Button
                variant="outline"
                size="none"
                className="min-h-14.5 rounded-button text-ui font-extrabold"
                onClick={actions.next}
              >
                {kind === 'timed' ? 'Gave up' : 'Took the sips'}
              </Button>
            </div>
          )}
          {phase === 'open' && kind === 'trick' && (
            <Button onClick={actions.showAnswer}>Show the answer</Button>
          )}
          {((phase === 'open' && !['dare', 'timed', 'trick'].includes(kind)) ||
            phase === 'answer' ||
            phase === 'result') && (
            <Button onClick={actions.next}>
              {last ? 'See the awards' : kind === 'mission' ? 'Got it, hide it' : 'Next card'}
            </Button>
          )}
          {phase === 'open' && kind !== 'water' && (
            <Button variant="link" size="sm" onClick={actions.swap}>
              Not this one, swap it
            </Button>
          )}
        </>
      )}

      {rule && (
        <div className="animate-rise rounded-button bg-glass px-4 py-3 text-note inset-ring-[1.5px] inset-ring-line-faint">
          <strong>Aunty&apos;s rule:</strong> {rule.text}
        </div>
      )}
    </div>
  );
}

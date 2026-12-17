import type { Dispatch } from 'react';
import { Button } from '../../../../components/Button';
import type { GameAction } from '../../../../game/game';
import type { GameState } from '../../../../game/types';
import { isLastCard, type CardView } from '../../../../game/view';
import './CardActions.css';

type Props = { game: GameState; card: CardView; dispatch: Dispatch<GameAction> };

/** The buttons under an opened card. */
export function CardActions({ game, card, dispatch }: Props) {
  const { phase } = game;
  const open = phase === 'open';
  const isChallenge = card.kind === 'dare' || card.kind === 'timed';
  const waitsForAnswer = card.kind === 'trick';
  const showsNext = (open && !isChallenge && !waitsForAnswer) || phase === 'answer' || phase === 'result';
  const nextLabel = isLastCard(game) ? 'See the awards' : card.kind === 'mission' ? 'Got it, hide it' : 'Next card';

  return (
    <>
      {open && isChallenge && (
        <div className="card-actions__pair">
          <Button size="lg" onClick={() => dispatch({ type: 'completeDare' })}>Did it</Button>
          <Button size="lg" variant="secondary" onClick={() => dispatch({ type: 'next' })}>{card.kind === 'timed' ? 'Gave up' : 'Took the sips'}</Button>
        </div>
      )}
      {open && waitsForAnswer && <Button size="lg" onClick={() => dispatch({ type: 'showAnswer' })}>Show the answer</Button>}
      {showsNext && <Button size="lg" onClick={() => dispatch({ type: 'next' })}>{nextLabel}</Button>}
      {open && card.kind !== 'water' && <Button variant="link" onClick={() => dispatch({ type: 'swap' })}>Not this one, swap it</Button>}
    </>
  );
}

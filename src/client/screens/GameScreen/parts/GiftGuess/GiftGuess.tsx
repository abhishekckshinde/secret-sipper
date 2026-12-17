import type { Dispatch } from 'react';
import { Button } from '../../../../components/Button';
import type { GameAction } from '../../../../game/game';
import { currentCard } from '../../../../game/game';
import { nameOf } from '../../../../game/players';
import type { GameState } from '../../../../game/types';
import './GiftGuess.css';

type Props = { game: GameState; recipient: string; dispatch: Dispatch<GameAction> };

/** Gift time: the recipient guesses who gave it, then the real giver owns up. */
export function GiftGuess({ game, recipient, dispatch }: Props) {
  const guessing = game.phase === 'guess';
  const others = game.players.filter((p) => p.id !== currentCard(game).to);
  const prompt = guessing
    ? `${recipient}, open your gift. Who's it from?`
    : `${recipient} says ${nameOf(game.players, game.guess)}. Real giver, own up!`;

  const pick = (id: string) => dispatch(guessing ? { type: 'guessGiver', guess: id } : { type: 'revealGiver', giver: id });

  return (
    <>
      <p className="gift-guess__prompt">{prompt}</p>
      <div className="gift-guess__names pop-in">
        {others.map((p) => <button key={p.id} type="button" className="gift-guess__name" onClick={() => pick(p.id)}>{p.name}</button>)}
      </div>
      {!guessing && <Button variant="link" onClick={() => dispatch({ type: 'revealGiver', giver: null })}>Nobody's owning up</Button>}
    </>
  );
}

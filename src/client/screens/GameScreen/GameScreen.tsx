import type { Dispatch } from 'react';
import { Button } from '../../components/Button';
import { Notice } from '../../components/Notice';
import { WrappedCard } from '../../components/WrappedCard';
import type { GameAction } from '../../game/game';
import type { GameState } from '../../game/types';
import { activeRule, describeCard, progressLabel } from '../../game/view';
import { useJustOpened } from '../../hooks/useJustOpened';
import { CardActions } from './parts/CardActions';
import { OpenedCard } from './parts/OpenedCard';
import './GameScreen.css';

type Props = { game: GameState; dispatch: Dispatch<GameAction>; onOpenMenu: () => void; onCelebrate: () => void };

/** One card at a time: wrapped, then opened with what to do. */
export function GameScreen({ game, dispatch, onOpenMenu, onCelebrate }: Props) {
  const card = describeCard(game);
  const rule = activeRule(game);
  const justOpened = useJustOpened(game);

  return (
    <div className="game">
      <header className="game__header">
        <div className="game__progress">{progressLabel(game)}</div>
        <Button variant="glass" onClick={onOpenMenu}>Menu</Button>
      </header>

      {game.phase === 'wrapped' ? (
        <WrappedCard key={game.position} kind={card.kind} to={card.forName} tag={card.tag} onUnwrap={() => dispatch({ type: 'unwrap' })} />
      ) : (
        <>
          <OpenedCard game={game} card={card} justOpened={justOpened} dispatch={dispatch} onCelebrate={onCelebrate} />
          <CardActions game={game} card={card} dispatch={dispatch} />
        </>
      )}

      {rule && <Notice><strong>Aunty's rule:</strong> {rule}</Notice>}
    </div>
  );
}

import { useEffect, useState, type Dispatch } from 'react';
import { Button } from '../../components/Button';
import { WrappedCard } from '../../components/GiftWrap';
import { Notice } from '../../components/Notice';
import type { GameAction } from '../../game/game';
import type { GameState } from '../../game/types';
import { activeRule, describeCard, progressLabel } from '../../game/view';
import { WRAPPING } from '../../theme/papers';
import { CardActions } from './CardActions';
import { OpenedCard } from './OpenedCard';
import './GameScreen.css';

type Props = { game: GameState; dispatch: Dispatch<GameAction>; onOpenMenu: () => void; onCelebrate: () => void };

const UNWRAP_MS = 1050;

/** One card at a time: wrapped, then opened with what to do. */
export function GameScreen({ game, dispatch, onOpenMenu, onCelebrate }: Props) {
  const card = describeCard(game);
  const wrapping = WRAPPING[card.kind];
  const rule = activeRule(game);
  const justOpened = useJustOpened(game);

  return (
    <div className="game">
      <header className="game__header">
        <div className="game__progress">{progressLabel(game)}</div>
        <Button variant="glass" onClick={onOpenMenu}>Menu</Button>
      </header>

      {game.phase === 'wrapped' ? (
        <WrappedCard key={game.position} wrapping={wrapping} to={card.forName} tag={card.tag} onUnwrap={() => dispatch({ type: 'unwrap' })} />
      ) : (
        <>
          <OpenedCard game={game} card={card} wrapping={wrapping} justOpened={justOpened} dispatch={dispatch} onCelebrate={onCelebrate} />
          <CardActions game={game} card={card} dispatch={dispatch} />
        </>
      )}

      {rule && <Notice><strong>Aunty's rule:</strong> {rule}</Notice>}
    </div>
  );
}

/** True for about a second after a card is unwrapped, while the paper tears away. */
function useJustOpened(game: GameState) {
  const [openedAt, setOpenedAt] = useState<number | null>(null);
  const [wasWrapped, setWasWrapped] = useState(game.phase === 'wrapped');

  if (wasWrapped !== (game.phase === 'wrapped')) {
    setWasWrapped(game.phase === 'wrapped');
    setOpenedAt(game.phase === 'wrapped' ? null : game.position);
  }

  useEffect(() => {
    if (openedAt === null) return;
    const timer = setTimeout(() => setOpenedAt(null), UNWRAP_MS);
    return () => clearTimeout(timer);
  }, [openedAt]);

  return openedAt === game.position;
}

import { useEffect, useState } from 'react';
import type { GameState } from '../game/types';

const UNWRAP_MS = 1050;

/** True for about a second after a card is unwrapped, while the paper tears away. */
export function useJustOpened(game: GameState) {
  const isWrapped = game.phase === 'wrapped';
  const [openedAt, setOpenedAt] = useState<number | null>(null);
  const [wasWrapped, setWasWrapped] = useState(isWrapped);

  if (wasWrapped !== isWrapped) {
    setWasWrapped(isWrapped);
    setOpenedAt(isWrapped ? null : game.position);
  }

  useEffect(() => {
    if (openedAt === null) return;
    const timer = setTimeout(() => setOpenedAt(null), UNWRAP_MS);
    return () => clearTimeout(timer);
  }, [openedAt]);

  return openedAt === game.position;
}

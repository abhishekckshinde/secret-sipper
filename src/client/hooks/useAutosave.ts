import { useCallback, useEffect, useRef } from 'react';
import { useServices } from '../services/ServicesContext';
import type { GameState } from '../game/types';

const SAVE_DELAY_MS = 700;

/**
 * Saves the game shortly after each change, and once more if the page is closed or reloaded.
 * Returns `flush`, which saves straight away if anything is still unsaved.
 */
export function useAutosave(id: string, game: GameState) {
  const { parties } = useServices();
  const latest = useRef(game);
  const saved = useRef(game);
  latest.current = game;

  const flush = useCallback(async () => {
    const game = latest.current;
    if (game === saved.current) return;
    saved.current = game;
    await parties.save(id, game);
  }, [id, parties]);

  useEffect(() => {
    if (game === saved.current) return;
    const timer = setTimeout(() => void flush(), SAVE_DELAY_MS);
    return () => clearTimeout(timer);
  }, [game, flush]);

  useEffect(() => {
    const onExit = () => {
      if (latest.current === saved.current) return;
      saved.current = latest.current;
      parties.saveOnExit(id, latest.current);
    };
    window.addEventListener('pagehide', onExit);
    return () => window.removeEventListener('pagehide', onExit);
  }, [id, parties]);

  return flush;
}

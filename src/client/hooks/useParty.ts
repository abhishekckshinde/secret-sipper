// Loads a party from the server and keeps its game saved while you play.
import { useCallback, useEffect, useRef, useState } from 'react';
import { useServices } from '../services/ServicesContext';
import type { GameState } from '../game/types';

export type PartyStatus =
  | { status: 'loading' }
  | { status: 'locked'; lockedUntil: number }
  | { status: 'ready'; game: GameState }
  | { status: 'missing' }
  | { status: 'offline' };

export type UnlockOutcome = { ok: true } | { ok: false; message: string; lockedUntil?: number };

const SAVE_DELAY_MS = 700;

export function useParty(id: string) {
  const { parties, memory } = useServices();
  const [party, setParty] = useState<PartyStatus>({ status: 'loading' });

  const open = useCallback((game: GameState) => { memory.remember(id); setParty({ status: 'ready', game }); }, [id, memory]);

  useEffect(() => {
    let current = true;
    setParty({ status: 'loading' });
    parties.load(id).then((r) => {
      if (!current) return;
      if (r.status === 'ok') open(r.game);
      else if (r.status === 'locked') setParty({ status: 'locked', lockedUntil: Date.now() + r.waitMs });
      else { if (r.status === 'missing') memory.forget(id); setParty({ status: r.status }); }
    });
    return () => { current = false; };
  }, [id, parties, memory, open]);

  const unlock = useCallback(async (pin: string): Promise<UnlockOutcome> => {
    const r = await parties.join(id, pin);
    switch (r.status) {
      case 'ok': open(r.game); return { ok: true };
      case 'wrong_pin': return { ok: false, message: `That's not it. ${r.attemptsLeft} ${r.attemptsLeft === 1 ? 'try' : 'tries'} left.` };
      case 'locked_out': return { ok: false, message: '', lockedUntil: Date.now() + r.waitMs };
      case 'missing': memory.forget(id); setParty({ status: 'missing' }); return { ok: false, message: '' };
      case 'offline': return { ok: false, message: "Couldn't reach the game. Check your connection and try again." };
    }
  }, [id, parties, memory, open]);

  const lock = useCallback(async () => {
    await parties.lock(id);
    setParty({ status: 'locked', lockedUntil: 0 });
  }, [id, parties]);

  const remove = useCallback(async () => {
    await parties.remove(id);
    memory.forget(id);
  }, [id, parties, memory]);

  return { party, unlock, lock, remove };
}

/** Saves the game shortly after each change, and once more if the page is closed or reloaded. */
export function useAutosave(id: string, game: GameState) {
  const { parties } = useServices();
  const latest = useRef(game);
  const pending = useRef(false);
  const first = useRef(true);

  useEffect(() => {
    latest.current = game;
    if (first.current) { first.current = false; return; }
    pending.current = true;
    const timer = setTimeout(() => { pending.current = false; void parties.save(id, game); }, SAVE_DELAY_MS);
    return () => clearTimeout(timer);
  }, [id, game, parties]);

  useEffect(() => {
    const flush = () => { if (pending.current) { pending.current = false; parties.saveOnExit(id, latest.current); } };
    window.addEventListener('pagehide', flush);
    return () => window.removeEventListener('pagehide', flush);
  }, [id, parties]);
}

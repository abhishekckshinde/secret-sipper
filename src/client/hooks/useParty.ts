// Loads a party from the server, and unlocks, locks or deletes it.
import { useCallback, useEffect, useState } from 'react';
import { useServices } from '../services/ServicesContext';
import type { GameState } from '../game/types';
import { OFFLINE_MESSAGE, wrongPinMessage } from '../messages';
import type { PinFeedback } from '../screens/PinScreen';

export type PartyStatus =
  | { status: 'loading' }
  | { status: 'locked'; lockedUntil: number }
  | { status: 'ready'; game: GameState }
  | { status: 'missing' }
  | { status: 'offline' };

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

  /** Tries a PIN. Returns nothing when it works, otherwise what the PIN screen should show. */
  const unlock = useCallback(async (pin: string): Promise<PinFeedback> => {
    const r = await parties.join(id, pin);
    switch (r.status) {
      case 'ok': open(r.game); return;
      case 'wrong_pin': return { message: wrongPinMessage(r.attemptsLeft) };
      case 'locked_out': return { message: '', lockedUntil: Date.now() + r.waitMs };
      case 'missing': memory.forget(id); setParty({ status: 'missing' }); return;
      case 'offline': return { message: OFFLINE_MESSAGE };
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

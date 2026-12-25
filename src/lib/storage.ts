/**
 * The saved party, in this phone's localStorage only. Names never leave the
 * device: there is no server copy, by design (hosting plan, "Game design").
 */
import type { DeckCard, GiftResult, Phase, Player, Settings } from './game';

const KEY = 'secret-sipper-v3';

export interface SavedParty {
  v: 3;
  screen: 'game' | 'end';
  players: Player[];
  settings: Settings;
  deck: DeckCard[];
  pos: number;
  phase: Phase;
  guess: string | null;
  results: GiftResult[];
  dares: Record<string, number>;
}

function looksSaved(value: unknown): value is SavedParty {
  if (!value || typeof value !== 'object') return false;
  const v = value as Partial<SavedParty>;
  return (
    v.v === 3 &&
    (v.screen === 'game' || v.screen === 'end') &&
    Array.isArray(v.players) &&
    Array.isArray(v.deck) &&
    v.deck.length > 0 &&
    typeof v.pos === 'number' &&
    v.pos >= 0 &&
    v.pos < v.deck.length
  );
}

export function loadParty(): SavedParty | null {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    return looksSaved(parsed) ? parsed : null;
  } catch {
    // Private mode, storage disabled, or a corrupt entry: start fresh.
    return null;
  }
}

export function saveParty(party: SavedParty): void {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(party));
  } catch {
    // Storage full or blocked. The game still plays; it just won't resume.
  }
}

export function clearParty(): void {
  try {
    window.localStorage.removeItem(KEY);
  } catch {
    // Nothing to clear.
  }
}

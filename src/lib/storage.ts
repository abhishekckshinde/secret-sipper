/**
 * The saved party, in this phone's localStorage only. Names never leave the
 * device: there is no server copy, by design (hosting plan, "Game design").
 */
import { KIND_INFO } from './cards';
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

const PHASES: readonly string[] = [
  'wrapped',
  'open',
  'hidden',
  'guess',
  'own',
  'answer',
  'result',
] satisfies Phase[];

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

const isPlayer = (value: unknown) =>
  isObject(value) && typeof value.id === 'string' && typeof value.name === 'string';

const isDeckCard = (value: unknown) =>
  isObject(value) &&
  typeof value.kind === 'string' &&
  Object.hasOwn(KIND_INFO, value.kind) &&
  (value.kind === 'gift' || (isObject(value.card) && typeof value.card.text === 'string'));

/**
 * Checks everything the screens read. A half-broken entry that got through
 * would crash the game again on every resume, with no way out for the player.
 */
export function looksSaved(value: unknown): value is SavedParty {
  if (!isObject(value)) return false;
  const v = value as Partial<SavedParty>;
  return (
    v.v === 3 &&
    (v.screen === 'game' || v.screen === 'end') &&
    Array.isArray(v.players) &&
    v.players.every(isPlayer) &&
    isObject(v.settings) &&
    Array.isArray(v.results) &&
    v.results.every(isObject) &&
    isObject(v.dares) &&
    typeof v.phase === 'string' &&
    PHASES.includes(v.phase) &&
    Array.isArray(v.deck) &&
    v.deck.every(isDeckCard) &&
    typeof v.pos === 'number' &&
    Number.isInteger(v.pos) &&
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

// Small helpers to set up a game in a known state.
import { newGame } from '../../src/client/game/game';
import { seededRandom } from './random';
import { DEFAULT_SETTINGS } from '../../src/client/game/rules';
import type { DealtCard, GameState, Player, Settings } from '../../src/client/game/types';

export const players = (...names: string[]): Player[] => names.map((name, i) => ({ id: `p${i}`, name }));

export const settings = (overrides: Partial<Settings> = {}): Settings => ({ ...DEFAULT_SETTINGS, ...overrides });

const NAMES = ['Priya', 'Arjun', 'Meera', 'Imran'];

export const aGame = (overrides: Partial<Settings> = {}, names = NAMES) =>
  newGame(players(...names), settings(overrides), seededRandom(42));

/** A game whose deck is exactly these cards, sitting on the first one. */
export const aGameWithDeck = (deck: DealtCard[], names = NAMES): GameState => ({
  ...aGame({}, names), deck, position: 0, phase: 'wrapped',
});

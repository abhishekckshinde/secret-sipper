// Small helpers to set up a game in a known state.
import { newGame } from '../../src/client/game/game';
import { seededRandom } from '../../src/client/game/random';
import type { DealtCard, GameState, Player, Settings } from '../../src/client/game/types';

export const players = (...names: string[]): Player[] => names.map((name, i) => ({ id: `p${i}`, name }));

export const settings = (overrides: Partial<Settings> = {}): Settings => ({ level: 'cheeky', cardsPerTurn: 3, gifts: true, ...overrides });

export const aGame = (overrides: Partial<Settings> = {}, names = ['Priya', 'Arjun', 'Meera', 'Imran']) =>
  newGame(players(...names), settings(overrides), seededRandom(42));

/** A game whose deck is exactly these cards, sitting on the first one. */
export const aGameWithDeck = (deck: DealtCard[], names = ['Priya', 'Arjun', 'Meera', 'Imran']): GameState => ({
  ...aGame({}, names), deck, position: 0, phase: 'wrapped',
});

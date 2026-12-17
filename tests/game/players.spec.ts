import { expect } from 'vitest';
import { awardsFor } from '../../src/client/game/awards';
import { gameReducer } from '../../src/client/game/game';
import { withFinalNames } from '../../src/client/game/players';
import { seededRandom } from '../../src/client/game/random';
import { feature, scenario } from '../support/bdd';
import { aGame, aGameWithDeck, players } from '../support/builders';

feature('Player names', () => {
  scenario('empty names become "Player N" and repeats get numbered', () => {
    const named = withFinalNames(players('Sam', '', 'sam', 'Alex'));
    expect(named.map((p) => p.name)).toEqual(['Sam', 'Player 2', 'sam 2', 'Alex']);
  });
});

feature('Late arrivals and early leavers', () => {
  scenario('a late arrival is added with their own turn at the end', () => {
    const game = aGame();
    const after = gameReducer(game, { type: 'addPlayer', name: 'Kavya' }, seededRandom(3));
    const kavya = after.players.find((p) => p.name === 'Kavya')!;
    expect(after.players).toHaveLength(5);
    expect(after.deck.at(-1)).toEqual({ kind: 'gift', to: kavya.id });
  });

  scenario('someone leaving takes their upcoming cards with them', () => {
    const game = aGameWithDeck([{ kind: 'never', index: 0 }, { kind: 'gift', to: 'p1' }, { kind: 'truth', index: 0, to: 'p1' }, { kind: 'gift', to: 'p2' }]);
    const after = gameReducer(game, { type: 'removePlayer', id: 'p1' });
    expect(after.players.map((p) => p.name)).not.toContain('Arjun');
    expect(after.deck.some((c) => c.to === 'p1')).toBe(false);
  });

  scenario('the table never drops below three players', () => {
    const game = aGame({}, ['A', 'B', 'C']);
    expect(gameReducer(game, { type: 'removePlayer', id: 'p0' }).players).toHaveLength(3);
  });
});

feature('Awards at the end', () => {
  scenario('sneaky givers, good guessers and the dare champion get awards', () => {
    const game = {
      ...aGame(),
      results: [{ to: 'p0', guess: 'p1', giver: 'p2' }, { to: 'p1', guess: 'p3', giver: 'p3' }],
      dares: { p0: 2, p1: 1 },
    };
    expect(awardsFor(game).map((a) => `${a.title}: ${a.who}`)).toEqual([
      'Best-kept secret: Meera',
      'Chief detective: Arjun',
      'Star performer: Priya',
    ]);
  });

  scenario('a quiet night has no awards', () => {
    expect(awardsFor(aGame())).toEqual([]);
  });
});

// The game as a pure reducer: (state, action) → new state. No React, no network, easy to test.
import { dealDeck, dealLateTurn, swapIndex } from './deck';
import { withFinalNames } from './players';
import { MAX_PLAYERS, MIN_PLAYERS } from './rules';
import { randomId } from './random';
import type { GameState, Player, PlayerId, Random, Settings } from './types';

export type GameAction =
  | { type: 'unwrap' }
  | { type: 'revealMission' }
  | { type: 'showAnswer' }
  | { type: 'guessGiver'; guess: PlayerId }
  | { type: 'revealGiver'; giver: PlayerId | null }
  | { type: 'completeDare' }
  | { type: 'next' }
  | { type: 'swap' }
  | { type: 'addPlayer'; name: string }
  | { type: 'removePlayer'; id: PlayerId }
  | { type: 'playAgain' }
  | { type: 'finish' };

export function newGame(players: Player[], settings: Settings, random: Random = Math.random): GameState {
  const named = withFinalNames(players);
  return {
    players: named, settings, deck: dealDeck(named.map((p) => p.id), settings, random),
    position: 0, phase: 'wrapped', guess: null, results: [], dares: {}, finished: false, swaps: 0, cheers: 0,
  };
}

export const currentCard = (s: GameState) => s.deck[s.position];

const cheer = (s: GameState): GameState => ({ ...s, cheers: s.cheers + 1 });

function next(s: GameState): GameState {
  const position = s.position + 1;
  if (position >= s.deck.length) return cheer({ ...s, finished: true });
  return { ...s, position, phase: 'wrapped', guess: null };
}

function unwrap(s: GameState): GameState {
  const kind = currentCard(s).kind;
  return { ...s, phase: kind === 'gift' ? 'guess' : kind === 'mission' ? 'hidden' : 'open' };
}

function addPlayer(s: GameState, name: string, random: Random): GameState {
  if (!name.trim() || s.players.length >= MAX_PLAYERS) return s;
  const newcomer = { id: randomId(random), name };
  const players = withFinalNames([...s.players, newcomer]);
  const extra = dealLateTurn(players.map((p) => p.id), newcomer.id, s.settings, random);
  return { ...s, players, deck: [...s.deck, ...extra] };
}

function removePlayer(s: GameState, id: PlayerId): GameState {
  if (s.players.length <= MIN_PLAYERS) return s;
  const played = s.deck.slice(0, s.position);
  const upcoming = s.deck.slice(s.position).filter((c) => c.to !== id);
  const wasTheirCard = currentCard(s)?.to === id;
  return {
    ...s,
    players: s.players.filter((p) => p.id !== id),
    deck: [...played, ...upcoming],
    results: s.results.filter((r) => r.to !== id && r.giver !== id),
    ...(wasTheirCard ? { phase: 'wrapped' as const, guess: null } : {}),
    ...(upcoming.length ? {} : { finished: true }),
  };
}

export function gameReducer(s: GameState, action: GameAction, random: Random = Math.random): GameState {
  switch (action.type) {
    case 'unwrap': return unwrap(s);
    case 'revealMission': return { ...s, phase: 'open' };
    case 'showAnswer': return { ...s, phase: 'answer' };
    case 'guessGiver': return { ...s, guess: action.guess, phase: 'own' };
    case 'revealGiver': {
      const to = currentCard(s).to!;
      return cheer({ ...s, results: [...s.results, { to, guess: s.guess, giver: action.giver }], phase: 'result' });
    }
    case 'completeDare': {
      const to = currentCard(s).to!;
      return next(cheer({ ...s, dares: { ...s.dares, [to]: (s.dares[to] ?? 0) + 1 } }));
    }
    case 'next': return next(s);
    case 'swap': {
      const card = currentCard(s);
      const index = swapIndex(s.deck, card, s.settings.level, random);
      return { ...s, swaps: s.swaps + 1, deck: s.deck.map((c, n) => (n === s.position ? { ...c, index } : c)) };
    }
    case 'addPlayer': return addPlayer(s, action.name, random);
    case 'removePlayer': return removePlayer(s, action.id);
    case 'playAgain': return { ...newGame(s.players, s.settings, random), cheers: s.cheers };
    case 'finish': return cheer({ ...s, finished: true });
  }
}

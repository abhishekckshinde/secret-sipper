// Fixed numbers and per-kind rules of the game.
import type { CardKind, Settings } from './types';

export const MIN_PLAYERS = 3;
export const MAX_PLAYERS = 20;
export const DEFAULT_PLAYER_SLOTS = 6;
export const NAME_MAX_LENGTH = 14;
export const PIN_LENGTH = 4;
/** House rules and missions last this many cards. */
export const RULE_LASTS = 4;
/** A water break comes before every Nth player's turn. */
export const WATER_EVERY = 3;

export const DEFAULT_SETTINGS: Settings = { level: 'cheeky', cardsPerTurn: 3, gifts: true };

/** How often each kind is dealt: one bag of these, shuffled, then drawn until empty. */
export const KIND_BAG: CardKind[] = [
  'never', 'never', 'never', 'likely', 'likely', 'likely', 'truth', 'truth', 'truth',
  'dare', 'dare', 'timed', 'timed', 'timed', 'trick', 'trick', 'trick',
  'first', 'first', 'round', 'round', 'mission', 'rule',
];

/** Kinds addressed to one player rather than the whole table. */
export const PERSONAL_KINDS: ReadonlySet<CardKind> = new Set(['truth', 'dare', 'timed', 'mission']);

export const LENGTH_OPTIONS = [
  { value: 2, name: 'Quick' },
  { value: 3, name: 'Classic' },
  { value: 4, name: 'Long' },
] as const;

export const LEVEL_OPTIONS = [
  { value: 'mild', name: 'Mild', about: 'Safe even with parents in the room.' },
  { value: 'cheeky', name: 'Cheeky', about: 'Adds crushes, exes and double meanings. Nothing raunchy.' },
] as const;

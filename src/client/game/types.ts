// The words the game uses, in one place.

export type PlayerId = string;
export type Player = { id: PlayerId; name: string };

export type CardKind =
  | 'never' | 'likely' | 'truth' | 'dare' | 'trick' | 'first'
  | 'timed' | 'mission' | 'rule' | 'round' | 'water' | 'gift';

/** One card's wording. */
export type CardText = {
  text: string;
  /** Only dealt on the Cheeky level. */
  cheeky?: true;
  /** Trick questions: the answer revealed after guesses. */
  answer?: string;
  /** Timed challenges: how long the countdown runs. */
  seconds?: number;
};

/** A card in this party's deck. */
export type DealtCard = {
  kind: CardKind;
  /** Which card of that kind (not used by gift cards). */
  index?: number;
  /** The player it's for. Cards without one are for everyone. */
  to?: PlayerId;
};

export type Level = 'mild' | 'cheeky';

export type Settings = {
  level: Level;
  /** Cards between gifts, or cards per player when gifts are off. */
  cardsPerTurn: number;
  gifts: boolean;
};

/**
 * Where the current card is up to.
 * wrapped → (open | hidden mission | guess gift) → answer (trick) / own → result (gift)
 */
export type Phase = 'wrapped' | 'open' | 'hidden' | 'answer' | 'guess' | 'own' | 'result';

export type GiftResult = { to: PlayerId; guess: PlayerId | null; giver: PlayerId | null };

/** Everything needed to carry on a party. This is what gets saved. */
export type GameState = {
  players: Player[];
  settings: Settings;
  deck: DealtCard[];
  position: number;
  phase: Phase;
  guess: PlayerId | null;
  results: GiftResult[];
  /** Dares and challenges completed per player. */
  dares: Record<PlayerId, number>;
  finished: boolean;
  /** Counts swaps, so the card text can animate in again. */
  swaps: number;
  /** Goes up whenever the room deserves confetti. */
  cheers: number;
};

/** Source of randomness. Swappable so tests are repeatable. */
export type Random = () => number;

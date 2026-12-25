/**
 * The game rules as pure functions: dealing, swapping, late arrivals,
 * awards. No React and no storage, so every rule is unit-tested with a seeded
 * random source (game.test.ts).
 *
 * A dealt card carries its own text (`card`), not an index into the bank.
 * The bank can change under a saved party when admin edits D1; a saved deck
 * keeps playing the cards it was dealt.
 */
import type { Bank, CardText, DealKind, Kind, Level } from './cards';

export const MIN_PLAYERS = 3;
export const MAX_PLAYERS = 20;
export const NAME_MAX = 14;

export type Rand = () => number;

export interface Player {
  id: string;
  name: string;
}

export interface DeckCard {
  kind: Kind;
  /** Absent only on gift cards. */
  card?: CardText;
  /** Player id for a personal card or a gift; absent when the card is for everyone. */
  to?: string;
}

/**
 * wrapped → open for most cards; gift: wrapped → guess → own → result;
 * mission: wrapped → hidden → open; trick: open → answer.
 */
export type Phase = 'wrapped' | 'open' | 'hidden' | 'guess' | 'own' | 'answer' | 'result';

export interface GiftResult {
  /** Who opened the gift. */
  to: string;
  guess: string | null;
  /** The real giver, or null when nobody owned up. */
  santa: string | null;
}

export interface Settings {
  level: Level;
  /** Cards between gifts, or cards per player with gifts off. */
  gap: number;
  gifts: boolean;
}

export const GAPS = [
  { value: 2, name: 'Quick' },
  { value: 3, name: 'Classic' },
  { value: 4, name: 'Long' },
] as const;

/**
 * How often each kind comes up: the dealer empties a shuffled copy of this
 * bag before refilling it. Water breaks are not in it; they land after every
 * third player's run instead.
 */
const BAG: readonly DealKind[] = [
  'never',
  'never',
  'never',
  'likely',
  'likely',
  'likely',
  'truth',
  'truth',
  'truth',
  'dare',
  'dare',
  'timed',
  'timed',
  'timed',
  'trick',
  'trick',
  'trick',
  'first',
  'first',
  'round',
  'round',
  'mission',
  'rule',
];

/** Kinds dealt to one named player rather than the whole table. */
const PERSONAL: ReadonlySet<Kind> = new Set(['truth', 'dare', 'timed', 'mission']);

/** Cards a rule card or a mission stays live for. */
export const RULE_SPAN = 4;

export function shuffle<T>(items: readonly T[], rand: Rand = Math.random): T[] {
  const out = items.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j] as T, out[i] as T];
  }
  return out;
}

export function uid(rand: Rand = Math.random): string {
  return Math.floor(rand() * 36 ** 8)
    .toString(36)
    .padStart(8, '0');
}

export function blankPlayers(count: number, rand: Rand = Math.random): Player[] {
  return Array.from({ length: count }, () => ({ id: uid(rand), name: '' }));
}

/** Blank names become "Player 3"; repeats become "Sam 2", so every guess button is unambiguous. */
export function nameAll(players: readonly Player[]): Player[] {
  const taken = new Set<string>();
  return players.map((player, i) => {
    const base = player.name.trim() || `Player ${i + 1}`;
    let name = base;
    // Count up until it is free: "Sam 2" may be a name someone typed.
    for (let n = 2; taken.has(name.toLowerCase()); n++) name = `${base} ${n}`;
    taken.add(name.toLowerCase());
    return { ...player, name };
  });
}

export function nameOf(players: readonly Player[], id: string | null | undefined): string {
  return players.find((p) => p.id === id)?.name ?? 'Someone';
}

/** Cards allowed at this level: mild parties never see cheeky cards. */
export function usable(bank: Bank, kind: DealKind, level: Level): CardText[] {
  return bank[kind].filter((card) => level === 'cheeky' || card.level === 'mild');
}

interface DealContext {
  bag: DealKind[];
  pool: Partial<Record<DealKind, CardText[]>>;
  /** Players still owed a personal card this round. */
  turn: string[];
  ids: string[];
  /** Cards already in the deck: skipped until their kind runs out. */
  used: ReadonlySet<string>;
  last?: DealKind;
}

function context(ids: string[], used: ReadonlySet<string> = new Set()): DealContext {
  return { bag: [], pool: {}, turn: [], ids, used };
}

function draw(ctx: DealContext, bank: Bank, level: Level, rand: Rand): DeckCard | null {
  // Bounded: a bank with retired kinds must not loop forever.
  for (let tries = 0; tries < 60; tries++) {
    if (!ctx.bag.length) ctx.bag = shuffle(BAG, rand);
    const kind = ctx.bag.pop();
    if (!kind || (kind === ctx.last && tries < 30)) continue;
    let pool = ctx.pool[kind];
    if (!pool?.length) {
      const all = usable(bank, kind, level);
      const unseen = all.filter((card) => !ctx.used.has(card.id));
      pool = shuffle(unseen.length ? unseen : all, rand);
      ctx.pool[kind] = pool;
    }
    const card = pool.pop();
    if (!card) continue;
    ctx.last = kind;
    const out: DeckCard = { kind, card };
    if (PERSONAL.has(kind)) {
      if (!ctx.turn.length) ctx.turn = shuffle(ctx.ids, rand);
      out.to = ctx.turn.pop();
    }
    return out;
  }
  return null;
}

/** One player's run: `gap` cards, then their gift if gifts are on. */
function segment(
  to: string,
  settings: Settings,
  bank: Bank,
  ctx: DealContext,
  rand: Rand
): DeckCard[] {
  const out: DeckCard[] = [];
  for (let n = 0; n < settings.gap; n++) {
    const card = draw(ctx, bank, settings.level, rand);
    if (card) out.push(card);
  }
  if (settings.gifts) out.push({ kind: 'gift', to });
  return out;
}

export function deal(
  players: readonly Player[],
  settings: Settings,
  bank: Bank,
  rand: Rand = Math.random
): DeckCard[] {
  const ids = players.map((p) => p.id);
  const ctx = context(ids);
  const water = bank.water[0];
  const deck: DeckCard[] = [];
  shuffle(ids, rand).forEach((id, n) => {
    if (n && n % 3 === 0 && water) deck.push({ kind: 'water', card: water });
    deck.push(...segment(id, settings, bank, ctx, rand));
  });
  return deck;
}

/**
 * Replace the card at `pos` with another of the same kind, preferring one not
 * already in the deck. Returns the deck unchanged when there is no other card.
 */
export function swapCard(
  deck: readonly DeckCard[],
  pos: number,
  bank: Bank,
  level: Level,
  rand: Rand = Math.random
): DeckCard[] {
  const current = deck[pos];
  if (!current?.card || current.kind === 'gift') return deck.slice();
  const kind = current.kind;
  const used = new Set(deck.filter((c) => c.kind === kind).map((c) => c.card?.id));
  const others = usable(bank, kind, level).filter((c) => c.id !== current.card?.id);
  const fresh = others.filter((c) => !used.has(c.id));
  const pick = shuffle(fresh.length ? fresh : others, rand)[0];
  if (!pick) return deck.slice();
  return deck.map((c, n) => (n === pos ? { ...c, card: pick } : c));
}

/** A late arrival joins the table and gets their own run at the end of the deck. */
export function addPlayer(
  name: string,
  players: readonly Player[],
  deck: readonly DeckCard[],
  settings: Settings,
  bank: Bank,
  rand: Rand = Math.random
): { players: Player[]; deck: DeckCard[] } | null {
  if (!name.trim() || players.length >= MAX_PLAYERS) return null;
  const player = { id: uid(rand), name: name.slice(0, NAME_MAX) };
  const all = nameAll([...players, player]);
  const used = new Set(deck.flatMap((c) => (c.card ? [c.card.id] : [])));
  const ctx = context(
    all.map((p) => p.id),
    used
  );
  return { players: all, deck: [...deck, ...segment(player.id, settings, bank, ctx, rand)] };
}

/** The parts of a party that change when someone leaves. */
export interface Table {
  players: Player[];
  deck: DeckCard[];
  pos: number;
  phase: Phase;
  guess: string | null;
  results: GiftResult[];
  dares: Record<string, number>;
}

export interface Removal {
  table: Table;
  /** The table moved to a different card, so any running timer is over. */
  moved: boolean;
  /** Nothing is left to play. */
  finished: boolean;
}

/**
 * Someone leaves: their unplayed cards and gift go, and so do their dares and
 * the gift results they were part of. Cards already played stay, so `pos`
 * still points at the same place.
 */
export function removePlayer(id: string, table: Table): Removal | null {
  const { players, deck, pos, phase, guess, results, dares } = table;
  if (players.length <= MIN_PLAYERS) return null;
  const theirs = deck[pos]?.to === id;
  // The result on screen names them as the giver. That gift is over, so move on.
  const revealed = !theirs && phase === 'result' && results.at(-1)?.santa === id;
  const moved = theirs || revealed;
  const next = revealed ? pos + 1 : pos;
  const left = [...deck.slice(0, next), ...deck.slice(next).filter((c) => c.to !== id)];
  const accused = !moved && phase === 'own' && guess === id;
  return {
    table: {
      players: players.filter((p) => p.id !== id),
      deck: left,
      // Stay on a real card even when the party is over, so it can be resumed.
      pos: Math.max(0, Math.min(next, left.length - 1)),
      phase: moved ? 'wrapped' : accused ? 'guess' : phase,
      guess: moved || accused ? null : guess,
      results: results.filter((r) => r.to !== id && r.santa !== id),
      dares: Object.fromEntries(Object.entries(dares).filter(([player]) => player !== id)),
    },
    moved,
    finished: next >= left.length,
  };
}

/** The rule card in play: one dealt within the last RULE_SPAN cards. */
export function activeRule(deck: readonly DeckCard[], pos: number): CardText | undefined {
  for (let i = pos - 1; i >= 0 && i >= pos - RULE_SPAN; i--) {
    const card = deck[i];
    if (card?.kind === 'rule') return card.card;
  }
  return undefined;
}

export function progressLabel(deck: readonly DeckCard[], pos: number): string {
  const gifts = deck.filter((c) => c.kind === 'gift').length;
  if (!gifts) return `Card ${pos + 1} of ${deck.length}`;
  const opened = deck.slice(0, pos).filter((c) => c.kind === 'gift').length;
  return `Gift ${Math.min(opened + 1, gifts)} of ${gifts}`;
}

export interface GiftOutcome {
  text: string;
  foot: string;
}

export function giftOutcome(result: GiftResult, players: readonly Player[]): GiftOutcome {
  if (!result.santa) return { text: 'The mystery lives on.', foot: 'Everyone takes a sip.' };
  const santa = nameOf(players, result.santa);
  if (result.santa === result.guess) {
    return { text: `Busted! It was ${santa}.`, foot: `${santa} takes 2 sips.` };
  }
  return {
    text: `Fooled you! It was ${santa} all along.`,
    foot: `${nameOf(players, result.to)} takes 2 sips.`,
  };
}

export interface Award {
  title: string;
  who: string;
  why: string;
  /** Which wrapping paper the award card wears. */
  kind: Kind;
}

export function awards(
  players: readonly Player[],
  results: readonly GiftResult[],
  dares: Readonly<Record<string, number>>
): Award[] {
  const names = (ids: string[]) => [...new Set(ids)].map((id) => nameOf(players, id)).join(', ');
  const out: Award[] = [];
  const hid = results.filter((r) => r.santa && r.santa !== r.guess).map((r) => r.santa as string);
  const caught = results.filter((r) => r.santa && r.santa === r.guess).map((r) => r.to);
  if (hid.length) {
    out.push({
      title: 'Best-kept secret',
      who: names(hid),
      why: 'Gave a gift and got away with it.',
      kind: 'gift',
    });
  }
  if (caught.length) {
    out.push({
      title: 'Chief detective',
      who: names(caught),
      why: 'Guessed who their gift was from.',
      kind: 'likely',
    });
  }
  const top = Math.max(0, ...Object.values(dares));
  if (top) {
    out.push({
      title: 'Star performer',
      who: names(Object.keys(dares).filter((id) => dares[id] === top)),
      why: top === 1 ? '1 dare or challenge done.' : `${top} dares and challenges done.`,
      kind: 'rule',
    });
  }
  return out;
}

export function planLabel(players: number, settings: Settings): string {
  const cards = players * settings.gap;
  return settings.gifts
    ? `${players} gifts to open and ${cards} cards to play.`
    : `${cards} cards to play, plus water breaks.`;
}

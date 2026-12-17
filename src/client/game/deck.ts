// Dealing: builds a party's deck from the settings and players.
import { CARDS } from './cards';
import { shuffle } from './random';
import { KIND_BAG, PERSONAL_KINDS, WATER_EVERY } from './rules';
import type { CardKind, DealtCard, Level, PlayerId, Random, Settings } from './types';

type DealableKind = Exclude<CardKind, 'gift'>;

/** Card numbers of a kind that suit the level. */
export const cardsFor = (kind: DealableKind, level: Level) =>
  CARDS[kind].map((_, i) => i).filter((i) => level === 'cheeky' || !CARDS[kind][i].cheeky);

/** Remembers what's been dealt so kinds don't repeat back to back and cards don't repeat at all. */
class Dealer {
  private bag: CardKind[] = [];
  private pools: Partial<Record<DealableKind, number[]>> = {};
  private turnOrder: PlayerId[] = [];
  private lastKind: CardKind | '' = '';

  constructor(private readonly playerIds: PlayerId[], private readonly level: Level, private readonly random: Random) {}

  private nextKind(): DealableKind {
    let kind: CardKind;
    let tries = 0;
    do {
      if (!this.bag.length) this.bag = shuffle(KIND_BAG, this.random);
      kind = this.bag.pop()!;
      tries++;
    } while (tries < 30 && kind === this.lastKind);
    this.lastKind = kind;
    return kind as DealableKind;
  }

  private nextIndex(kind: DealableKind) {
    if (!this.pools[kind]?.length) this.pools[kind] = shuffle(cardsFor(kind, this.level), this.random);
    return this.pools[kind]!.pop()!;
  }

  private nextPlayer() {
    if (!this.turnOrder.length) this.turnOrder = shuffle(this.playerIds, this.random);
    return this.turnOrder.pop()!;
  }

  card(): DealtCard {
    const kind = this.nextKind();
    const card: DealtCard = { kind, index: this.nextIndex(kind) };
    if (PERSONAL_KINDS.has(kind)) card.to = this.nextPlayer();
    return card;
  }
}

/** One player's turn: some cards, then (with gifts on) their gift. */
function turn(dealer: Dealer, giftFor: PlayerId, settings: Settings): DealtCard[] {
  const cards = Array.from({ length: settings.cardsPerTurn }, () => dealer.card());
  return settings.gifts ? [...cards, { kind: 'gift', to: giftFor }] : cards;
}

export function dealDeck(playerIds: PlayerId[], settings: Settings, random: Random = Math.random): DealtCard[] {
  const dealer = new Dealer(playerIds, settings.level, random);
  return shuffle(playerIds, random).flatMap((id, n) => {
    const water: DealtCard[] = n > 0 && n % WATER_EVERY === 0 ? [{ kind: 'water', index: 0 }] : [];
    return [...water, ...turn(dealer, id, settings)];
  });
}

/** Extra turn for someone who arrives late. */
export function dealLateTurn(playerIds: PlayerId[], newcomer: PlayerId, settings: Settings, random: Random = Math.random) {
  return turn(new Dealer(playerIds, settings.level, random), newcomer, settings);
}

/** Another card of the same kind, preferring ones not yet in the deck. */
export function swapIndex(deck: DealtCard[], card: DealtCard, level: Level, random: Random = Math.random): number {
  const kind = card.kind as DealableKind;
  const used = deck.filter((c) => c.kind === kind).map((c) => c.index);
  const others = cardsFor(kind, level).filter((i) => i !== card.index);
  const unused = others.filter((i) => !used.includes(i));
  return shuffle(unused.length ? unused : others, random)[0] ?? card.index ?? 0;
}

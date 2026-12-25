import { describe, expect, it } from 'vitest';

import { DEAL_KINDS, bankFromRows, isPlayable } from './cards';
import { FALLBACK_BANK } from './deckSource';
import { FALLBACK_ROWS } from './fallbackDeck';
import {
  activeRule,
  addPlayer,
  awards,
  deal,
  giftOutcome,
  nameAll,
  progressLabel,
  removePlayer,
  shuffle,
  swapCard,
  type DeckCard,
  type Player,
  type Settings,
  type Table,
} from './game';

/** mulberry32: a seeded source so every deal in these tests is repeatable. */
function seeded(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const players = (n: number): Player[] =>
  Array.from({ length: n }, (_, i) => ({ id: `p${i}`, name: `Name ${i}` }));

const classic: Settings = { level: 'cheeky', gap: 3, gifts: true };

describe('the bundled deck', () => {
  it('converts every design card and leaves the bank playable', () => {
    const bank = bankFromRows(FALLBACK_ROWS);
    const total = DEAL_KINDS.reduce((sum, kind) => sum + bank[kind].length, 0);
    expect(total).toBe(FALLBACK_ROWS.length);
    expect(isPlayable(bank)).toBe(true);
  });

  it('gives every trick question an answer and every timed card seconds', () => {
    expect(FALLBACK_BANK.trick.every((c) => c.answer)).toBe(true);
    expect(FALLBACK_BANK.timed.every((c) => c.seconds && c.seconds > 0)).toBe(true);
  });

  it('drops rows it cannot trust', () => {
    const bank = bankFromRows([
      { id: 'a', kind: 'nope', text: 'x', level: 'mild', answer: null, seconds: null },
      { id: 'b', kind: 'never', text: '  ', level: 'mild', answer: null, seconds: null },
      { id: 'c', kind: 'timed', text: 'Run', level: 'mild', answer: null, seconds: null },
      { id: 'd', kind: 'never', text: 'ok', level: 'spicy', answer: null, seconds: null },
      { id: 'e', kind: 'never', text: 'kept', level: 'mild', answer: null, seconds: null },
    ]);
    expect(bank.never.map((c) => c.id)).toEqual(['e']);
    expect(bank.timed).toEqual([]);
  });
});

describe('shuffle', () => {
  it('returns a permutation and leaves the input alone', () => {
    const input = [1, 2, 3, 4, 5, 6];
    const out = shuffle(input, seeded(1));
    expect(out.slice().sort()).toEqual(input);
    expect(input).toEqual([1, 2, 3, 4, 5, 6]);
  });
});

describe('nameAll', () => {
  it('never gives two players the same name', () => {
    const named = nameAll(['Sam', 'Sam 2', 'sam', ''].map((name, i) => ({ id: `${i}`, name })));
    expect(named.map((p) => p.name)).toEqual(['Sam', 'Sam 2', 'sam 3', 'Player 4']);
  });

  it('fills blanks and numbers repeated names', () => {
    const named = nameAll([
      { id: 'a', name: ' Sam ' },
      { id: 'b', name: '' },
      { id: 'c', name: 'sam' },
    ]);
    expect(named.map((p) => p.name)).toEqual(['Sam', 'Player 2', 'sam 2']);
  });
});

describe('deal', () => {
  it('deals gap cards and a gift per player, plus a water break every third player', () => {
    const deck = deal(players(7), classic, FALLBACK_BANK, seeded(2));
    const gifts = deck.filter((c) => c.kind === 'gift');
    const water = deck.filter((c) => c.kind === 'water');
    expect(gifts).toHaveLength(7);
    expect(new Set(gifts.map((c) => c.to)).size).toBe(7);
    expect(water).toHaveLength(2);
    expect(deck).toHaveLength(7 * 3 + 7 + 2);
  });

  it('deals no gifts when they are off', () => {
    const deck = deal(players(4), { ...classic, gifts: false }, FALLBACK_BANK, seeded(3));
    expect(deck.some((c) => c.kind === 'gift')).toBe(false);
    expect(deck).toHaveLength(4 * 3 + 1);
  });

  it('never deals a cheeky card to a mild party', () => {
    for (let seed = 0; seed < 20; seed++) {
      const deck = deal(
        players(10),
        { ...classic, level: 'mild', gap: 4 },
        FALLBACK_BANK,
        seeded(seed)
      );
      expect(deck.every((c) => !c.card || c.card.level === 'mild')).toBe(true);
    }
  });

  it('names a player on every personal card', () => {
    const deck = deal(players(6), classic, FALLBACK_BANK, seeded(4));
    const personal = deck.filter((c) => ['truth', 'dare', 'timed', 'mission'].includes(c.kind));
    expect(personal.length).toBeGreaterThan(0);
    expect(personal.every((c) => c.to?.startsWith('p'))).toBe(true);
  });

  it('copes with a bank that has lost a whole kind', () => {
    const bank = { ...FALLBACK_BANK, dare: [], water: [] };
    const deck = deal(players(5), classic, bank, seeded(5));
    expect(deck.some((c) => c.kind === 'dare' || c.kind === 'water')).toBe(false);
    expect(deck.filter((c) => c.kind !== 'gift')).toHaveLength(15);
  });
});

describe('swapCard', () => {
  it('swaps to another card of the same kind', () => {
    const card = FALLBACK_BANK.dare[0];
    const deck: DeckCard[] = [{ kind: 'dare', card, to: 'p0' }];
    const out = swapCard(deck, 0, FALLBACK_BANK, 'cheeky', seeded(6));
    expect(out[0]?.kind).toBe('dare');
    expect(out[0]?.card?.id).not.toBe(card?.id);
    expect(out[0]?.to).toBe('p0');
  });

  it('leaves gifts alone', () => {
    const deck: DeckCard[] = [{ kind: 'gift', to: 'p0' }];
    expect(swapCard(deck, 0, FALLBACK_BANK, 'cheeky')).toEqual(deck);
  });
});

describe('late arrivals and leavers', () => {
  it('adds a late player with their own run at the end', () => {
    const start = deal(players(3), classic, FALLBACK_BANK, seeded(7));
    const out = addPlayer('Zoe', players(3), start, classic, FALLBACK_BANK, seeded(8));
    expect(out?.players).toHaveLength(4);
    expect(out?.deck.at(-1)).toMatchObject({ kind: 'gift' });
    expect(out?.deck.length).toBe(start.length + 4);
  });

  it('deals a late player cards the table has not seen', () => {
    const start = deal(players(6), classic, FALLBACK_BANK, seeded(9));
    for (let seed = 0; seed < 50; seed++) {
      const out = addPlayer('Zoe', players(6), start, classic, FALLBACK_BANK, seeded(seed));
      const old = new Set(start.map((c) => c.card?.id));
      // Rules are few enough to run out, and then a repeat is fine.
      const added = out?.deck.slice(start.length).filter((c) => c.card && c.kind !== 'rule');
      expect(added?.some((c) => old.has(c.card?.id))).toBe(false);
    }
  });

  const gifts = (...to: string[]): DeckCard[] => to.map((id) => ({ kind: 'gift', to: id }));
  const table = (change: Partial<Table>): Table => ({
    players: players(4),
    deck: gifts('p1', 'p0', 'p1', 'p2'),
    pos: 1,
    phase: 'wrapped',
    guess: null,
    results: [],
    dares: {},
    ...change,
  });

  it('removes a leaver’s unplayed cards and keeps the played ones', () => {
    const out = removePlayer(
      'p1',
      table({ results: [{ to: 'p3', guess: 'p1', santa: 'p1' }], dares: { p1: 3, p2: 1 } })
    );
    expect(out?.table.deck.map((c) => c.to)).toEqual(['p1', 'p0', 'p2']);
    expect(out?.table.results).toEqual([]);
    expect(out?.table.dares).toEqual({ p2: 1 });
    expect(out?.moved).toBe(false);
  });

  it('asks for a new guess when the accused leaves', () => {
    const out = removePlayer('p3', table({ phase: 'own', guess: 'p3' }));
    expect(out?.table).toMatchObject({ pos: 1, phase: 'guess', guess: null });
  });

  it('moves on when the giver on screen leaves', () => {
    const results = [
      { to: 'p1', guess: 'p0', santa: 'p2' },
      { to: 'p0', guess: 'p2', santa: 'p3' },
    ];
    const out = removePlayer('p3', table({ phase: 'result', guess: 'p2', results }));
    expect(out?.table).toMatchObject({ pos: 2, phase: 'wrapped', guess: null });
    expect(out?.moved).toBe(true);
  });

  it('ends on a real card when the last card leaves with its player', () => {
    const out = removePlayer('p2', table({ pos: 3 }));
    expect(out?.finished).toBe(true);
    expect(out?.table.pos).toBe(2);
  });

  it('refuses to drop below the minimum table', () => {
    expect(removePlayer('p0', table({ players: players(3) }))).toBeNull();
  });
});

describe('rules, progress and awards', () => {
  const rule = FALLBACK_BANK.rule[0];
  const filler: DeckCard = { kind: 'never', card: FALLBACK_BANK.never[0] };

  it('keeps a rule live for four cards', () => {
    const deck: DeckCard[] = [{ kind: 'rule', card: rule }, filler, filler, filler, filler, filler];
    expect(activeRule(deck, 4)).toBe(rule);
    expect(activeRule(deck, 5)).toBeUndefined();
  });

  it('counts gifts when there are gifts, cards otherwise', () => {
    const deck: DeckCard[] = [
      filler,
      { kind: 'gift', to: 'p0' },
      filler,
      { kind: 'gift', to: 'p1' },
    ];
    expect(progressLabel(deck, 2)).toBe('Gift 2 of 2');
    expect(progressLabel([filler, filler], 1)).toBe('Card 2 of 2');
  });

  it('scores the gift guess', () => {
    const table = players(3);
    expect(giftOutcome({ to: 'p0', guess: 'p1', santa: 'p1' }, table).foot).toBe(
      'Name 1 takes 2 sips.'
    );
    expect(giftOutcome({ to: 'p0', guess: 'p1', santa: 'p2' }, table).foot).toBe(
      'Name 0 takes 2 sips.'
    );
    expect(giftOutcome({ to: 'p0', guess: 'p1', santa: null }, table).text).toBe(
      'The mystery lives on.'
    );
  });

  it('hands out awards from gift results and dares', () => {
    const list = awards(
      players(4),
      [
        { to: 'p0', guess: 'p1', santa: 'p2' },
        { to: 'p1', guess: 'p3', santa: 'p3' },
      ],
      { p2: 2, p3: 1 }
    );
    expect(list.map((a) => [a.title, a.who])).toEqual([
      ['Best-kept secret', 'Name 2'],
      ['Chief detective', 'Name 1'],
      ['Star performer', 'Name 2'],
    ]);
  });
});

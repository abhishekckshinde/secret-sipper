/**
 * Card types, the rules text for each kind, and the one function that turns
 * rows from the API (or the bundled fallback) into a typed bank.
 *
 * No runtime imports: the Worker and scripts/seed-sql.ts share this file.
 */

export const DEAL_KINDS = [
  'never',
  'likely',
  'truth',
  'dare',
  'trick',
  'first',
  'timed',
  'mission',
  'rule',
  'round',
  'water',
] as const;

/** A kind with cards in the question bank. */
export type DealKind = (typeof DEAL_KINDS)[number];
/** Every kind that can sit in a dealt deck; a gift card has no text of its own. */
export type Kind = DealKind | 'gift';
export type Level = 'mild' | 'cheeky';

/** One row of the `cards` table, and of the /api/deck payload. */
export interface CardRow {
  id: string;
  kind: string;
  text: string;
  level: string;
  answer: string | null;
  seconds: number | null;
}

export interface CardText {
  id: string;
  kind: DealKind;
  text: string;
  level: Level;
  /** Trick questions only. */
  answer?: string;
  /** Timed challenges only. */
  seconds?: number;
}

export type Bank = Record<DealKind, CardText[]>;

export interface KindInfo {
  name: string;
  /** The line on the gift tag before the card is unwrapped. */
  tag: string;
  /** The drinking rule under the card. Empty for gifts, whose rule depends on the guess. */
  foot: string;
}

export const KIND_INFO: Record<Kind, KindInfo> = {
  never: { name: 'Never have I ever', tag: 'Never have I ever', foot: 'Sip if you have.' },
  likely: {
    name: 'Most likely to',
    tag: 'Most likely to',
    foot: 'Count to three and point. Most fingers takes a sip.',
  },
  truth: { name: 'Truth or sip', tag: 'Truth or sip', foot: 'Answer honestly, or take 2 sips.' },
  dare: { name: 'Dare', tag: 'A dare', foot: 'Do it and hand out 2 sips. Or take 2 yourself.' },
  trick: {
    name: 'Trick question',
    tag: 'A trick question',
    foot: 'Shout it out. First one right picks who drinks. Filthy guesses take a sip.',
  },
  first: {
    name: 'First to shout',
    tag: 'First to shout',
    foot: 'First to say one picks who takes 2 sips.',
  },
  timed: {
    name: 'Beat the clock',
    tag: 'A timed challenge',
    foot: 'Finish it and hand out 3 sips. Give up and take 2.',
  },
  mission: {
    name: 'Secret mission',
    tag: 'Top secret',
    foot: 'You have the next 4 cards. If nobody catches you, hand out 3 sips. If they do, take 3.',
  },
  rule: {
    name: "Aunty's rule",
    tag: 'Aunty has a rule',
    foot: 'Lasts for the next 4 cards. Slip up and take a sip.',
  },
  round: {
    name: 'Round the table',
    tag: 'Round the table',
    foot: 'Take turns naming one. First to stall or repeat takes 2 sips.',
  },
  water: { name: 'Water break', tag: 'Water break', foot: 'No sips on this one. Drink up.' },
  gift: { name: 'Gift time', tag: "It's gift time", foot: '' },
};

export function isDealKind(value: string): value is DealKind {
  return (DEAL_KINDS as readonly string[]).includes(value);
}

/**
 * Typed bank from untyped rows. Rows with an unknown kind or level, empty
 * text, or a timed card without seconds are dropped rather than trusted: the
 * rows come over the network, and admin edits can be wrong.
 */
export function bankFromRows(rows: readonly CardRow[]): Bank {
  const bank = Object.fromEntries(DEAL_KINDS.map((kind) => [kind, [] as CardText[]])) as Bank;
  for (const row of rows) {
    if (!row || typeof row.text !== 'string' || typeof row.kind !== 'string') continue;
    if (!isDealKind(row.kind) || (row.level !== 'mild' && row.level !== 'cheeky')) continue;
    const text = row.text.trim();
    if (!text || typeof row.id !== 'string' || !row.id) continue;
    const answer = typeof row.answer === 'string' ? row.answer : '';
    const seconds = typeof row.seconds === 'number' && row.seconds > 0 ? row.seconds : 0;
    if (row.kind === 'timed' && !seconds) continue;
    if (row.kind === 'trick' && !answer) continue;
    const card: CardText = { id: row.id, kind: row.kind, text, level: row.level };
    if (answer) card.answer = answer;
    if (seconds) card.seconds = seconds;
    bank[row.kind].push(card);
  }
  return bank;
}

/** True when every kind the dealer draws from has at least one card. */
export function isPlayable(bank: Bank): boolean {
  return DEAL_KINDS.every((kind) => bank[kind].some((card) => card.level === 'mild'));
}

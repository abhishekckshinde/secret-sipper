// Turns game state into the words shown on screen.
import { CARDS } from './cards';
import { currentCard } from './game';
import { KINDS, TRICK_ANSWER_SIPS } from './kinds';
import { nameOf } from './players';
import { RULE_LASTS } from './rules';
import type { GameState } from './types';

export type CardView = {
  kind: GameState['deck'][number]['kind'];
  heading: string;
  tag: string;
  forName: string;
  isPersonal: boolean;
  text: string;
  answer: string;
  seconds: number;
  howToSip: string;
};

export function describeCard(s: GameState): CardView {
  const card = currentCard(s);
  const info = KINDS[card.kind];
  const words = card.kind === 'gift' ? undefined : CARDS[card.kind][card.index ?? 0];
  const forName = card.to ? nameOf(s.players, card.to) : 'Everyone';
  let text = words?.text ?? '';
  let howToSip = s.phase === 'answer' ? TRICK_ANSWER_SIPS : info.howToSip;

  const last = s.results.at(-1);
  if (card.kind === 'gift' && s.phase === 'result' && last) {
    const giver = last.giver && nameOf(s.players, last.giver);
    const caught = last.giver === last.guess;
    text = !giver ? 'The mystery lives on.' : caught ? `Busted! It was ${giver}.` : `Fooled you! It was ${giver} all along.`;
    howToSip = !giver ? 'Everyone takes a sip.' : caught ? `${giver} takes 2 sips.` : `${forName} takes 2 sips.`;
  }

  return {
    kind: card.kind, heading: info.name, tag: info.tag, forName, isPersonal: !!card.to,
    text, answer: words?.answer ?? '', seconds: words?.seconds ?? 60, howToSip,
  };
}

/** The house rule still in force, if a rule card came up in the last few cards. */
export function activeRule(s: GameState): string | null {
  for (let i = s.position - 1; i >= Math.max(0, s.position - RULE_LASTS); i--) {
    const c = s.deck[i];
    if (c?.kind === 'rule') return CARDS.rule[c.index ?? 0].text;
  }
  return null;
}

export function progressLabel(s: GameState) {
  const gifts = s.deck.filter((c) => c.kind === 'gift').length;
  if (!gifts) return `Card ${s.position + 1} of ${s.deck.length}`;
  const opened = s.deck.slice(0, s.position).filter((c) => c.kind === 'gift').length;
  return `Gift ${Math.min(opened + 1, gifts)} of ${gifts}`;
}

export const isLastCard = (s: GameState) => s.position === s.deck.length - 1;

export function setupSummary(playerCount: number, cardsPerTurn: number, gifts: boolean) {
  return gifts
    ? `${playerCount} gifts to open and ${playerCount * cardsPerTurn} cards to play.`
    : `${playerCount * cardsPerTurn} cards to play, plus water breaks.`;
}

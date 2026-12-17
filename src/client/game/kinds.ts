// What each kind of card is called and its house rule for sipping.
import type { CardKind } from './types';

export type KindInfo = {
  /** Heading on the opened card. */
  name: string;
  /** Gift tag on the wrapped card. */
  tag: string;
  /** How the sips work. */
  howToSip: string;
};

export const KINDS: Record<CardKind, KindInfo> = {
  never: { name: 'Never have I ever', tag: 'Never have I ever', howToSip: 'Sip if you have.' },
  likely: { name: 'Most likely to', tag: 'Most likely to', howToSip: 'Count to three and point. Most fingers takes a sip.' },
  truth: { name: 'Truth or sip', tag: 'Truth or sip', howToSip: 'Answer honestly, or take 2 sips.' },
  dare: { name: 'Dare', tag: 'A dare', howToSip: 'Do it and hand out 2 sips. Or take 2 yourself.' },
  trick: { name: 'Trick question', tag: 'A trick question', howToSip: 'Shout it out. First one right picks who drinks. Filthy guesses take a sip.' },
  first: { name: 'First to shout', tag: 'First to shout', howToSip: 'First to say one picks who takes 2 sips.' },
  timed: { name: 'Beat the clock', tag: 'A timed challenge', howToSip: 'Finish it and hand out 3 sips. Give up and take 2.' },
  mission: { name: 'Secret mission', tag: 'Top secret', howToSip: 'You have the next 4 cards. If nobody catches you, hand out 3 sips. If they do, take 3.' },
  rule: { name: "Aunty's rule", tag: 'Aunty has a rule', howToSip: 'Lasts for the next 4 cards. Slip up and take a sip.' },
  round: { name: 'Round the table', tag: 'Round the table', howToSip: 'Take turns naming one. First to stall or repeat takes 2 sips.' },
  water: { name: 'Water break', tag: 'Water break', howToSip: 'No sips on this one. Drink up.' },
  gift: { name: 'Gift time', tag: "It's gift time", howToSip: '' },
};

export const TRICK_ANSWER_SIPS = 'First one right picks who takes 2 sips. Nobody got it? Everyone sips.';

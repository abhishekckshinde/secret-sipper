import type { Kind } from '@/lib/cards';

/**
 * Wrapping paper and ribbon per kind. Literal, complete class strings on
 * purpose (as in portfolio-web's projectTints.ts): Tailwind and the CSS
 * bundler scan source text, so an assembled `paper-${kind}` would be missed.
 */
export const PAPER: Record<Kind, string> = {
  never: 'paper pattern-zig paper-never',
  likely: 'paper pattern-dots paper-likely',
  truth: 'paper pattern-check paper-truth',
  dare: 'paper pattern-dots paper-dare',
  trick: 'paper pattern-arcs paper-trick',
  first: 'paper pattern-stripe paper-first',
  timed: 'paper pattern-zig paper-timed',
  mission: 'paper pattern-stripe paper-mission',
  rule: 'paper pattern-arcs paper-rule',
  round: 'paper pattern-check paper-round',
  water: 'paper pattern-dots paper-water',
  gift: 'paper pattern-arcs paper-gift',
};

export const RIBBON: Record<Kind, string> = {
  never: 'ribbon-plum',
  likely: 'ribbon-plum',
  truth: 'ribbon-gold',
  dare: 'ribbon-gold',
  trick: 'ribbon-gold',
  first: 'ribbon-plum',
  timed: 'ribbon-gold',
  mission: 'ribbon-gold',
  rule: 'ribbon-gold',
  round: 'ribbon-plum',
  water: 'ribbon-plum',
  gift: 'ribbon-plum',
};

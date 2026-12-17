import type { CardKind } from '../game/types';

/** Class name that gives an element a kind's wrapping paper and ribbon (see papers.css). */
export const paperClass = (kind: CardKind) => `paper--${kind}`;

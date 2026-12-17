// Wrapping paper and ribbon for each kind of card.
import type { CardKind } from '../game/types';

const WHITE = 'rgba(255, 255, 255, .55)';
const CLEAR = 'transparent';

const PATTERNS = {
  dots: [12, 36].map((x) => `radial-gradient(circle at ${x}px ${x}px, ${WHITE} 2.5px, ${CLEAR} 3.2px 6px, ${WHITE} 6.6px 8.6px, ${CLEAR} 9.3px) 0 0 / 48px 48px`).join(', '),
  zigzag: [[135, '-22px 0'], [225, '-22px 0'], [315, '0 0'], [45, '0 0']].map(([deg, at]) => `linear-gradient(${deg}deg, ${WHITE} 25%, ${CLEAR} 25%) ${at} / 44px 44px`).join(', '),
  arcs: `radial-gradient(circle at 50% 100%, ${WHITE} 6px, ${CLEAR} 6.8px 12px, ${WHITE} 12.8px 15px, ${CLEAR} 15.8px 20px, ${WHITE} 20.8px 22.5px, ${CLEAR} 23.2px) 0 0 / 52px 28px`,
  check: `linear-gradient(90deg, rgba(255, 255, 255, .38) 50%, ${CLEAR} 50%) 0 0 / 44px 44px, linear-gradient(rgba(255, 255, 255, .38) 50%, ${CLEAR} 50%) 0 0 / 44px 44px`,
  stripes: `repeating-linear-gradient(45deg, rgba(255, 255, 255, .42) 0 14px, ${CLEAR} 14px 32px)`,
};

const paper = (pattern: keyof typeof PATTERNS, ...colours: string[]) =>
  `${PATTERNS[pattern]}, linear-gradient(150deg, ${colours.join(', ')})`;

export type Ribbon = { band: string; from: string; to: string; edge: string };

export const RIBBONS = {
  gold: { band: 'linear-gradient(120deg, #FFE9A3, #F2A531)', from: '#FFE9A3', to: '#F2A531', edge: '#B06F1C' },
  plum: { band: 'linear-gradient(120deg, #C6A4F2, #9474DA)', from: '#C6A4F2', to: '#9474DA', edge: '#6442A8' },
} satisfies Record<string, Ribbon>;

export type Wrapping = { paper: string; ribbon: Ribbon };

export const WRAPPING: Record<CardKind, Wrapping> = {
  never: { paper: paper('zigzag', '#FFB3C0', '#FFD3B0'), ribbon: RIBBONS.plum },
  likely: { paper: paper('dots', '#FFE5A3', '#FFC6A0'), ribbon: RIBBONS.plum },
  truth: { paper: paper('check', '#B5CBFF', '#DDC2FF'), ribbon: RIBBONS.gold },
  dare: { paper: paper('dots', '#FFAECF', '#FFC4AA'), ribbon: RIBBONS.gold },
  trick: { paper: paper('arcs', '#F6B5DF', '#C5BBFF'), ribbon: RIBBONS.gold },
  first: { paper: paper('stripes', '#FFE0A0', '#FFB7CC'), ribbon: RIBBONS.plum },
  timed: { paper: paper('zigzag', '#A9E4EE', '#BCC6FF'), ribbon: RIBBONS.gold },
  mission: { paper: paper('stripes', '#BFB2E6', '#E2C6F2'), ribbon: RIBBONS.gold },
  rule: { paper: paper('arcs', '#FFC6DA', '#E2C0F5'), ribbon: RIBBONS.gold },
  round: { paper: paper('check', '#FFD0B5', '#F9B3CE'), ribbon: RIBBONS.plum },
  water: { paper: paper('dots', '#B3D5FF', '#BBF0F2'), ribbon: RIBBONS.plum },
  gift: { paper: paper('arcs', '#FFE8A8', '#FFC7B5', '#F3B4D8'), ribbon: RIBBONS.plum },
};

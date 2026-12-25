import { cn } from '@/lib/utils';

const TILES = [
  { place: '-ml-28 -rotate-19', paper: 'paper-hero-lilac', ribbon: 'ribbon-hero-gold', delay: '' },
  {
    place: '-ml-1 rotate-19',
    paper: 'paper-hero-peach',
    ribbon: 'ribbon-plum',
    delay: '[animation-delay:-1.4s]',
  },
  {
    place: '-ml-14.5',
    paper: 'paper-hero-pink',
    ribbon: 'ribbon-hero-gold',
    delay: '[animation-delay:-2.8s]',
  },
];

const GLASS = 'M-38 -54H38L29 50Q28 58 20 58H-20Q-28 58 -29 50Z';
const DRINK = 'M-34 -22Q-17 -30 0 -22T34 -22L28 46Q27 53 20 53H-20Q-27 53 -28 46Z';

function Glass({ x, drink, clink }: { x: number; drink: string; clink: string }) {
  return (
    <g transform={`translate(${x} 150)`}>
      <g className={cn(clink, 'origin-bottom [transform-box:fill-box]')}>
        <path d={GLASS} className="fill-white/55" />
        <path d={DRINK} fill={`url(#${drink})`} />
        <rect
          x="-20"
          y="-12"
          width="20"
          height="20"
          rx="5"
          className="fill-white/45"
          transform="rotate(-14 -10 -2)"
        />
        <rect
          x="2"
          y="4"
          width="18"
          height="18"
          rx="5"
          className="fill-white/35"
          transform="rotate(16 11 13)"
        />
        <path
          d={GLASS}
          fill="none"
          className="stroke-glass-edge/70"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        <path
          d="M-27 -42L-21 34"
          className="stroke-white/60"
          strokeWidth="4"
          strokeLinecap="round"
        />
      </g>
    </g>
  );
}

/** Three wrapped cards behind two clinking glasses. Decoration only. */
export function HeroArt() {
  return (
    <div aria-hidden="true" className="relative mt-3 min-h-62.5 flex-1">
      {TILES.map((tile) => (
        <div
          key={tile.paper}
          className={cn('absolute bottom-8.5 left-1/2 h-42 w-29 origin-[50%_110%]', tile.place)}
        >
          <div
            className={cn(
              'paper pattern-hero relative size-full animate-float overflow-hidden rounded-2xl shadow-tile',
              tile.paper,
              tile.ribbon,
              tile.delay
            )}
          >
            <div className="ribbon absolute inset-y-0 left-1/2 -ml-2 w-4" />
            <div className="ribbon absolute inset-x-0 top-[34%] h-4" />
          </div>
        </div>
      ))}
      <svg
        viewBox="0 0 300 220"
        className="absolute bottom-0 left-1/2 -ml-33.75 h-49.5 w-67.5 overflow-visible"
      >
        <defs>
          <linearGradient id="drink-a" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" className="[stop-color:var(--color-drink-a1)]" />
            <stop offset="1" className="[stop-color:var(--color-drink-a2)]" />
          </linearGradient>
          <linearGradient id="drink-b" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" className="[stop-color:var(--color-drink-b1)]" />
            <stop offset="1" className="[stop-color:var(--color-drink-b2)]" />
          </linearGradient>
        </defs>
        <Glass x={104} drink="drink-a" clink="animate-clink-l" />
        <Glass x={196} drink="drink-b" clink="animate-clink-r" />
        <g
          className="origin-bottom animate-spark stroke-spark [transform-box:fill-box]"
          strokeWidth="5"
          strokeLinecap="round"
        >
          <path d="M150 72V50M130 78L117 60M170 78L183 60" />
        </g>
      </svg>
    </div>
  );
}

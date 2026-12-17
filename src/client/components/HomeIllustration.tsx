import type { CSSProperties } from 'react';
import { RIBBONS, type Ribbon } from '../theme/papers';
import './HomeIllustration.css';

const DOTS = 'radial-gradient(circle at 10px 10px, rgba(255,255,255,.6) 2px, transparent 2.6px 5px, rgba(255,255,255,.6) 5.6px 7px, transparent 7.6px) 0 0 / 40px 40px, radial-gradient(circle at 30px 30px, rgba(255,255,255,.6) 2px, transparent 2.6px 5px, rgba(255,255,255,.6) 5.6px 7px, transparent 7.6px) 0 0 / 40px 40px';

const GIFTS: { tilt: number; offset: number; delay: number; colours: string; ribbon: Ribbon }[] = [
  { tilt: -19, offset: -112, delay: 0, colours: '#C3C2FF, #E3C4FF', ribbon: RIBBONS.gold },
  { tilt: 19, offset: -4, delay: -1.4, colours: '#FFE3A0, #FFC2A3', ribbon: RIBBONS.plum },
  { tilt: 0, offset: -58, delay: -2.8, colours: '#FFB9CB, #F5A6CF', ribbon: RIBBONS.gold },
];

/** Three floating gifts and two glasses clinking. Decoration only. */
export function HomeIllustration() {
  return (
    <div aria-hidden="true" className="home-art">
      {GIFTS.map((g) => (
        <div key={g.tilt} className="home-art__gift" style={{ marginLeft: g.offset, transform: `rotate(${g.tilt}deg)` }}>
          <div className="home-art__paper" style={{ background: `${DOTS}, linear-gradient(150deg, ${g.colours})`, animationDelay: `${g.delay}s`, '--ribbon': g.ribbon.band } as CSSProperties}>
            <div className="home-art__ribbon home-art__ribbon--down" />
            <div className="home-art__ribbon home-art__ribbon--across" />
          </div>
        </div>
      ))}
      <svg viewBox="0 0 300 220" className="home-art__glasses">
        <defs>
          <linearGradient id="drink-orange" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFE27A" /><stop offset="1" stopColor="#FF7A45" /></linearGradient>
          <linearGradient id="drink-pink" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FF9AC2" /><stop offset="1" stopColor="#D61F78" /></linearGradient>
        </defs>
        <Glass x={104} drink="url(#drink-orange)" animation="clink-left" />
        <Glass x={196} drink="url(#drink-pink)" animation="clink-right" />
        <g className="home-art__spark" stroke="#E8832B" strokeWidth="5" strokeLinecap="round"><path d="M150 72V50M130 78L117 60M170 78L183 60" /></g>
      </svg>
    </div>
  );
}

const GLASS_SHAPE = 'M-38 -54H38L29 50Q28 58 20 58H-20Q-28 58 -29 50Z';

function Glass({ x, drink, animation }: { x: number; drink: string; animation: string }) {
  return (
    <g transform={`translate(${x} 150)`}>
      <g className="home-art__glass" style={{ animationName: animation }}>
        <path d={GLASS_SHAPE} fill="#FFFFFF" fillOpacity=".55" />
        <path d="M-34 -22Q-17 -30 0 -22T34 -22L28 46Q27 53 20 53H-20Q-27 53 -28 46Z" fill={drink} />
        <rect x="-20" y="-12" width="20" height="20" rx="5" fill="#FFFFFF" fillOpacity=".45" transform="rotate(-14 -10 -2)" />
        <rect x="2" y="4" width="18" height="18" rx="5" fill="#FFFFFF" fillOpacity=".35" transform="rotate(16 11 13)" />
        <path d={GLASS_SHAPE} fill="none" stroke="#6B3A78" strokeOpacity=".7" strokeWidth="3.5" strokeLinejoin="round" />
        <path d="M-27 -42L-21 34" stroke="#FFFFFF" strokeOpacity=".6" strokeWidth="4" strokeLinecap="round" />
      </g>
    </g>
  );
}

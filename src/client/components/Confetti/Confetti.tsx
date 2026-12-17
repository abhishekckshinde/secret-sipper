import { useEffect, useRef, useState } from 'react';
import './Confetti.css';

const COLOURS = ['linear-gradient(#FFE08A, #FF9A4D)', 'linear-gradient(#FF8DB8, #D61F78)', 'linear-gradient(#9C8BFF, #5A2EE5)', 'linear-gradient(#8FE9F5, #3A8DFF)'];

// Spread pieces evenly but irregularly, the same way every time.
const PIECES = Array.from({ length: 34 }, (_, i) => {
  const spread = (n: number) => ((i * n) % 97) / 97;
  const round = i % 3 === 0;
  return {
    left: `${Math.round(spread(37) * 100)}%`,
    width: round ? 11 : 9, height: round ? 11 : 18, borderRadius: round ? '50%' : 3,
    background: COLOURS[i % 4],
    animation: `fall ${(1.5 + spread(53) * 1.1).toFixed(2)}s cubic-bezier(.3, .2, .7, 1) ${(spread(71) * .45).toFixed(2)}s both`,
  };
});

const SHOW_FOR_MS = 3200;

/** Drops confetti for a few seconds whenever `trigger` goes up (not for the value it starts with). */
export function Confetti({ trigger }: { trigger: number }) {
  const [visible, setVisible] = useState(false);
  const startedAt = useRef(trigger);
  useEffect(() => {
    if (trigger === startedAt.current) return;
    setVisible(true);
    const t = setTimeout(() => setVisible(false), SHOW_FOR_MS);
    return () => clearTimeout(t);
  }, [trigger]);
  if (!visible) return null;
  return (
    <div aria-hidden="true" className="confetti" key={trigger}>
      {PIECES.map((style, i) => <span key={i} className="confetti__piece" style={style} />)}
    </div>
  );
}

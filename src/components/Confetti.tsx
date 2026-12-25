import type { CSSProperties } from 'react';

const COLOURS = [
  'bg-linear-to-b from-confetti-1a to-confetti-1b',
  'bg-linear-to-b from-confetti-2a to-confetti-2b',
  'bg-linear-to-b from-confetti-3a to-confetti-3b',
  'bg-linear-to-b from-confetti-4a to-confetti-4b',
];

/** 34 pieces spread by fixed steps, not Math.random, so every burst looks the same and renders the same on server and client. */
const BITS = Array.from({ length: 34 }, (_, i) => {
  const step = (n: number) => ((i * n) % 97) / 97;
  const round = i % 3 === 0;
  return {
    colour: COLOURS[i % 4],
    shape: round ? 'size-2.75 rounded-full' : 'h-4.5 w-2.25 rounded-[3px]',
    style: {
      left: `${Math.round(step(37) * 100)}%`,
      animation: `fall ${(1.5 + step(53) * 1.1).toFixed(2)}s cubic-bezier(.3,.2,.7,1) ${(step(71) * 0.45).toFixed(2)}s both`,
    } satisfies CSSProperties,
  };
});

export function Confetti() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-4 overflow-hidden">
      {BITS.map((bit, i) => (
        <span
          key={i}
          className={`confetti-bit absolute top-0 ${bit.shape} ${bit.colour}`}
          style={bit.style}
        />
      ))}
    </div>
  );
}

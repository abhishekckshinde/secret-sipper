import { cn } from '@/lib/utils';

import { Button } from './ui/button';

const CIRCUMFERENCE = 402; // 2π × r64, rounded as in the design

interface ChallengeTimerProps {
  seconds: number;
  /** Seconds left, or null before the first start. */
  left: number | null;
  onStart: () => void;
}

export function ChallengeTimer({ seconds, left, onStart }: ChallengeTimerProps) {
  const running = left !== null;
  const remaining = left ?? seconds;
  const done = running && remaining === 0;
  return (
    <div className="flex items-center gap-4.5">
      <div
        className={cn(
          'relative size-35 flex-none',
          done && 'animate-shake',
          running && !done && remaining <= 10 && 'animate-beat'
        )}
      >
        <svg
          aria-hidden="true"
          width="140"
          height="140"
          viewBox="0 0 140 140"
          className="block -rotate-90"
        >
          <defs>
            <linearGradient id="timer-ring" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" className="[stop-color:var(--color-ring-1)]" />
              <stop offset="1" className="[stop-color:var(--color-ring-2)]" />
            </linearGradient>
          </defs>
          <circle
            cx="70"
            cy="70"
            r="64"
            fill="none"
            className="stroke-ring-track"
            strokeWidth="10"
          />
          <circle
            cx="70"
            cy="70"
            r="64"
            fill="none"
            stroke="url(#timer-ring)"
            strokeWidth="10"
            strokeDasharray={`${CIRCUMFERENCE} ${CIRCUMFERENCE}`}
            strokeDashoffset={Math.round(CIRCUMFERENCE * (1 - remaining / seconds))}
            className="transition-[stroke-dashoffset] duration-950 ease-linear"
          />
        </svg>
        <div role="timer" className="absolute inset-0 flex flex-col items-center justify-center">
          {done ? (
            <span className="text-tag font-extrabold">Time!</span>
          ) : (
            <>
              <span className="text-clock font-extrabold tabular-nums">{remaining}</span>
              <span className="text-fine font-bold">seconds</span>
            </>
          )}
        </div>
      </div>
      <Button
        size="none"
        className="min-h-16 flex-1 rounded-button px-2.5 py-2 text-ui shadow-none"
        onClick={onStart}
      >
        {running ? 'Restart' : 'Start the timer'}
      </Button>
    </div>
  );
}

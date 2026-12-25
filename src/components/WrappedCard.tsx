import { KIND_INFO, type Kind } from '@/lib/cards';
import { cn } from '@/lib/utils';

import { Bow } from './Bow';
import { PAPER, RIBBON } from './kindStyles';

interface WrappedCardProps {
  kind: Kind;
  to: string;
  onUnwrap: () => void;
}

/** The face-down card: wrapping paper, ribbon, bow, and a tag saying who it's for. */
export function WrappedCard({ kind, to, onUnwrap }: WrappedCardProps) {
  const { tag } = KIND_INFO[kind];
  return (
    <>
      <button
        type="button"
        onClick={onUnwrap}
        aria-label={`To ${to}. ${tag}. Tap to unwrap.`}
        className={cn(
          'relative min-h-107.5 flex-1 animate-deal overflow-hidden rounded-card p-0 shadow-wrapped',
          PAPER[kind],
          RIBBON[kind]
        )}
      >
        <span className="ribbon absolute inset-y-0 left-1/2 -ml-5.5 w-11" />
        <span className="ribbon absolute inset-x-0 top-[34%] -mt-5.5 h-11" />
        <span className="absolute inset-y-0 left-0 w-[34%] animate-sheen bg-linear-90 from-sheen/0 via-sheen to-sheen/0" />
        <Bow className="animate-wiggle" />
        <span className="absolute right-6 bottom-7 left-6 flex -rotate-2 flex-col gap-0.5 rounded-button bg-surface py-4.5 pr-5 pl-11.5 text-left text-ink shadow-tag">
          <span className="absolute top-1/2 left-4 -mt-2 size-4 rounded-full bg-ink" />
          <span className="text-note font-semibold">To</span>
          <span className="font-display text-tag wrap-anywhere">{to}</span>
          <span className="text-body font-bold text-berry">{tag}</span>
        </span>
      </button>
      <div aria-hidden="true" className="min-h-6 animate-hint text-center font-bold">
        Tap to unwrap
      </div>
    </>
  );
}

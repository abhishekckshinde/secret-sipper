import type { Kind } from '@/lib/cards';
import { cn } from '@/lib/utils';

import { Bow } from './Bow';
import { PAPER } from './kindStyles';

/**
 * The unwrap: the paper tears in two halves that swing away, the ribbons
 * slide off and the bow flies up, uncovering the card underneath. Runs once,
 * while `fresh` is set (useParty clears it after the animation).
 */
export function PeelOverlay({ kind }: { kind: Kind }) {
  const half =
    'pointer-events-none absolute inset-y-0 z-2 origin-bottom overflow-hidden drop-shadow-[0_10px_18px_var(--color-bow-shadow)]';
  return (
    <div aria-hidden="true">
      <div className={cn(half, 'right-1/2 left-0 animate-paper-l')}>
        <div className={cn('absolute inset-y-0 left-0 w-[200%]', PAPER[kind])} />
      </div>
      <div className={cn(half, 'right-0 left-1/2 animate-paper-r')}>
        <div className={cn('absolute inset-y-0 right-0 w-[200%]', PAPER[kind])} />
      </div>
      <div className="ribbon pointer-events-none absolute inset-y-0 left-1/2 z-3 -ml-5.5 w-11 animate-rib-up" />
      <div className="ribbon pointer-events-none absolute inset-x-0 top-[34%] z-3 -mt-5.5 h-11 animate-rib-side" />
      <Bow className="z-4 animate-bow-up" />
    </div>
  );
}

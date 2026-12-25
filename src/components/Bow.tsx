import { cn } from '@/lib/utils';

/**
 * The gift bow. Its fill and edge come from the ribbon class on an ancestor
 * (`.bow` reads --bow-fill and --bow-edge); the gradients it fills with live
 * once per page in <BowGradients/>.
 */
export function Bow({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 200 130"
      className={cn(
        'absolute top-[34%] left-1/2 -mt-19 -ml-26.25 h-34 w-52.5 drop-shadow-[0_6px_8px_var(--color-bow-shadow)]',
        className
      )}
    >
      <path
        className="bow"
        d="M92 78L56 126L78 120L90 128L104 80ZM108 78L144 126L122 120L110 128L96 80Z"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path
        className="bow"
        d="M100 72C64 4 6 12 14 52C20 86 70 84 100 72ZM100 72C136 4 194 12 186 52C180 86 130 84 100 72Z"
        strokeWidth="2.5"
      />
      <path
        className="fill-bow-shade"
        d="M88 66C66 34 34 34 34 50C36 66 66 70 88 66ZM112 66C134 34 166 34 166 50C164 66 134 70 112 66Z"
      />
      <rect className="bow" x="84" y="56" width="32" height="34" rx="9" strokeWidth="2.5" />
    </svg>
  );
}

export function BowGradients() {
  return (
    <svg aria-hidden="true" width="0" height="0" className="absolute">
      <defs>
        <linearGradient id="bow-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" className="[stop-color:var(--color-gold-1)]" />
          <stop offset="1" className="[stop-color:var(--color-gold-2)]" />
        </linearGradient>
        <linearGradient id="bow-plum" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" className="[stop-color:var(--color-plum-1)]" />
          <stop offset="1" className="[stop-color:var(--color-plum-2)]" />
        </linearGradient>
      </defs>
    </svg>
  );
}

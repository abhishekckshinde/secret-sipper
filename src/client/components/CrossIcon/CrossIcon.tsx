/** A small cross, used on remove buttons. */
export function CrossIcon({ size = 20 }: { size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
      <path d="M4 4L16 16M16 4L4 16" />
    </svg>
  );
}

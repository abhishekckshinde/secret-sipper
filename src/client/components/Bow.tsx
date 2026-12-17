import { useId } from 'react';
import type { Ribbon } from '../theme/papers';

/** The ribbon bow on top of a wrapped card. */
export function Bow({ ribbon, className }: { ribbon: Ribbon; className: string }) {
  const id = useId();
  const fill = `url(#${id})`;
  const line = { stroke: ribbon.edge, strokeWidth: 2.5 };
  return (
    <svg aria-hidden="true" viewBox="0 0 200 130" className={className}>
      <defs><linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={ribbon.from} /><stop offset="1" stopColor={ribbon.to} /></linearGradient></defs>
      <path d="M92 78L56 126L78 120L90 128L104 80ZM108 78L144 126L122 120L110 128L96 80Z" fill={fill} {...line} strokeLinejoin="round" />
      <path d="M100 72C64 4 6 12 14 52C20 86 70 84 100 72ZM100 72C136 4 194 12 186 52C180 86 130 84 100 72Z" fill={fill} {...line} />
      <path d="M88 66C66 34 34 34 34 50C36 66 66 70 88 66ZM112 66C134 34 166 34 166 50C164 66 134 70 112 66Z" fill="#000000" fillOpacity=".14" />
      <rect x="84" y="56" width="32" height="34" rx="9" fill={fill} {...line} />
    </svg>
  );
}

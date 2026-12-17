import { useId } from 'react';
import './Bow.css';

type Props = { motion: 'wiggle' | 'flying' };

/** The ribbon bow on a wrapped card. Takes its colours from the surrounding paper (papers.css). */
export function Bow({ motion }: Props) {
  const gradientId = useId();
  const fill = `url(#${gradientId})`;
  return (
    <svg aria-hidden="true" viewBox="0 0 200 130" className={`bow bow--${motion}`}>
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" className="bow__from" />
          <stop offset="1" className="bow__to" />
        </linearGradient>
      </defs>
      <path className="bow__edge" d="M92 78L56 126L78 120L90 128L104 80ZM108 78L144 126L122 120L110 128L96 80Z" fill={fill} strokeLinejoin="round" />
      <path className="bow__edge" d="M100 72C64 4 6 12 14 52C20 86 70 84 100 72ZM100 72C136 4 194 12 186 52C180 86 130 84 100 72Z" fill={fill} />
      <path className="bow__shade" d="M88 66C66 34 34 34 34 50C36 66 66 70 88 66ZM112 66C134 34 166 34 166 50C164 66 134 70 112 66Z" />
      <rect className="bow__edge" x="84" y="56" width="32" height="34" rx="9" fill={fill} />
    </svg>
  );
}

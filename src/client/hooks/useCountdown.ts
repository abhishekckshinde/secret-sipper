import { useEffect, useRef, useState } from 'react';
import { secondsUntil } from './secondsUntil';

/** A restartable countdown. Calls onEnd once when it reaches zero. */
export function useCountdown(seconds: number, onEnd: () => void) {
  const [endsAt, setEndsAt] = useState<number | null>(null);
  const [left, setLeft] = useState(seconds);
  const onEndRef = useRef(onEnd);
  onEndRef.current = onEnd;

  useEffect(() => {
    if (endsAt === null) return;
    const tick = () => {
      const remaining = secondsUntil(endsAt);
      setLeft(remaining);
      if (!remaining) { clearInterval(timer); onEndRef.current(); }
    };
    const timer = setInterval(tick, 200);
    tick();
    return () => clearInterval(timer);
  }, [endsAt]);

  return {
    secondsLeft: endsAt === null ? seconds : left,
    running: endsAt !== null,
    start: () => { setLeft(seconds); setEndsAt(Date.now() + seconds * 1000); },
  };
}

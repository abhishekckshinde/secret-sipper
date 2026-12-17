import { useEffect, useRef, useState } from 'react';

/** A restartable countdown. Calls onEnd once when it reaches zero. */
export function useCountdown(seconds: number, onEnd: () => void) {
  const [endsAt, setEndsAt] = useState<number | null>(null);
  const [left, setLeft] = useState(seconds);
  const onEndRef = useRef(onEnd);
  onEndRef.current = onEnd;

  useEffect(() => {
    if (endsAt === null) return;
    const tick = () => {
      const remaining = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000));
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

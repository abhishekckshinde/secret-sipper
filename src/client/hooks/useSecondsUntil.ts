import { useEffect, useState } from 'react';
import { secondsUntil } from './secondsUntil';

/** Seconds until a moment (0 once it has passed), refreshed twice a second. */
export function useSecondsUntil(until: number) {
  const [seconds, setSeconds] = useState(() => secondsUntil(until));
  useEffect(() => {
    setSeconds(secondsUntil(until));
    if (until <= Date.now()) return;
    const timer = setInterval(() => {
      const s = secondsUntil(until);
      setSeconds(s);
      if (!s) clearInterval(timer);
    }, 500);
    return () => clearInterval(timer);
  }, [until]);
  return seconds;
}

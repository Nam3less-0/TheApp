import { useEffect, useRef, useState } from 'react';

/**
 * Counts down from `totalSeconds` while `running`, calling `onExpire` once at zero.
 * Returns the seconds left (fractional).
 */
export function useCountdown(totalSeconds: number, running: boolean, onExpire: () => void): number {
  const [left, setLeft] = useState(totalSeconds);
  const expireRef = useRef(onExpire);

  useEffect(() => {
    expireRef.current = onExpire;
  }, [onExpire]);

  useEffect(() => {
    if (!running || totalSeconds <= 0) return undefined;
    const startedAt = Date.now();
    const id = window.setInterval(() => {
      const remaining = Math.max(0, totalSeconds - (Date.now() - startedAt) / 1000);
      setLeft(remaining);
      if (remaining <= 0) {
        window.clearInterval(id);
        expireRef.current();
      }
    }, 100);
    return () => window.clearInterval(id);
  }, [running, totalSeconds]);

  return left;
}

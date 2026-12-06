import { useCallback, useEffect, useRef, useState } from 'react';

interface UseTimerOptions {
  initialSeconds: number;
  running: boolean;
  onTickWarning?: (remaining: number) => void;
  warningThreshold?: number;
  onExpire: () => void;
}

/**
 * Clean 1-second countdown timer hook with pause, reset, and +time bonus support.
 */
export function useTimer({
  initialSeconds,
  running,
  onTickWarning,
  warningThreshold = 3,
  onExpire,
}: UseTimerOptions) {
  const [secondsLeft, setSecondsLeft] = useState(initialSeconds);
  const onExpireRef = useRef(onExpire);
  const onWarnRef = useRef(onTickWarning);
  const expiredRef = useRef(false);

  useEffect(() => {
    onExpireRef.current = onExpire;
  }, [onExpire]);

  useEffect(() => {
    onWarnRef.current = onTickWarning;
  }, [onTickWarning]);

  useEffect(() => {
    if (!running) return;

    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        const next = prev - 1;
        if (next > 0 && next <= warningThreshold) {
          onWarnRef.current?.(next);
        }
        if (next <= 0) {
          window.clearInterval(id);
          if (!expiredRef.current) {
            expiredRef.current = true;
            onExpireRef.current();
          }
          return 0;
        }
        return next;
      });
    }, 1000);

    return () => window.clearInterval(id);
  }, [running, warningThreshold]);

  const reset = useCallback((nextSeconds: number) => {
    expiredRef.current = false;
    setSecondsLeft(nextSeconds);
  }, []);

  const addSeconds = useCallback((delta: number) => {
    expiredRef.current = false;
    setSecondsLeft((prev) => Math.max(0, prev + delta));
  }, []);

  return { secondsLeft, reset, addSeconds };
}

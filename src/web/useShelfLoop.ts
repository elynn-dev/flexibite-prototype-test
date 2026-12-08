import { useEffect, useState } from 'react';

/** How long each card faces out before the next one turns (the turn itself is 0.35s, in the CSS). */
const LOOP_PAUSE = 2000;

/** The card facing out in the loop: the next one turns every few seconds, unless paused. */
export function useShelfLoop(n: number, start: number, paused: boolean) {
  const [rest, setRest] = useState(start);
  useEffect(() => {
    if (paused || n < 2) return;
    const id = setTimeout(() => setRest((r) => (r + 1) % n), LOOP_PAUSE);
    return () => clearTimeout(id);
  }, [paused, rest, n]);
  return [rest % Math.max(n, 1), setRest] as const;
}

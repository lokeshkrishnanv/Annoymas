/*
 * Tiny pub-sub that lets controls ask the Confetti canvas for a paper burst without importing it.
 */
export interface BurstRequest {
  x: number;
  y: number;
  count: number;
}

type Listener = (b: BurstRequest) => void;
const listeners = new Set<Listener>();

export function onBurst(fn: Listener): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

/** Paper burst at viewport coordinates. */
export function burst(x: number, y: number, count = 30): void {
  listeners.forEach((l) => l({ x, y, count }));
}

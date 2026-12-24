import type { ChaosState } from './types';

/*
 * The useSyncExternalStore store (kept from v1). State is immutable: every change replaces the
 * top-level object and only the slices that changed, so selectors return stable references.
 * Listener notifications are batched to one per microtask.
 */
export class Store {
  state: ChaosState;
  private listeners = new Set<() => void>();
  private pending = false;

  constructor(initial: ChaosState) {
    this.state = initial;
  }

  getState = (): ChaosState => this.state;

  subscribe = (l: () => void): (() => void) => {
    this.listeners.add(l);
    return () => {
      this.listeners.delete(l);
    };
  };

  set(patch: Partial<ChaosState>): void {
    this.state = { ...this.state, ...patch };
    if (this.pending) return;
    this.pending = true;
    queueMicrotask(() => {
      this.pending = false;
      this.listeners.forEach((l) => l());
    });
  }

  get listenerCount(): number {
    return this.listeners.size;
  }
}

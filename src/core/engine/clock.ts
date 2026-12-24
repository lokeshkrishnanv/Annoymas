/*
 * Engine clock and the after() timer registry (kept from v1: every timer goes through it, stop() clears all).
 * The clock is real time in production. Dev labs may scale it (chaos.dev.setTimeScale) to fuzz long sessions
 * quickly; timing compliance tests run at scale 1.
 */

export class Clock {
  private scale = 1;
  private realBase = Date.now();
  private virtBase = this.realBase;

  /** Engine time in ms (Date.now() at scale 1). */
  now(): number {
    return this.virtBase + (Date.now() - this.realBase) * this.scale;
  }

  get timeScale(): number {
    return this.scale;
  }

  setScale(s: number): void {
    const n = this.now();
    this.realBase = Date.now();
    this.virtBase = n;
    this.scale = Math.min(50, Math.max(0.1, s));
  }

  /** Real setTimeout delay for an engine-time delay. */
  real(ms: number): number {
    return Math.max(0, ms / this.scale);
  }
}

interface TimerInfo {
  label: string;
  at: number;
}

export class Timers {
  private ids = new Map<number, TimerInfo>();
  private keyed = new Map<string, number>();
  /** Highest number of simultaneously pending timers seen (dev assertion, 10.17). */
  peak = 0;

  constructor(private clock: Clock) {}

  /** Run fn after ms of engine time. Returns a handle for cancel(). */
  after(ms: number, fn: () => void, label = ''): number {
    const id = window.setTimeout(() => {
      this.ids.delete(id);
      fn();
    }, this.clock.real(ms));
    this.ids.set(id, { label, at: this.clock.now() + ms });
    if (this.ids.size > this.peak) this.peak = this.ids.size;
    return id;
  }

  /** Keyed timer: replaces any pending timer with the same key. */
  afterKey(key: string, ms: number, fn: () => void): number {
    this.cancelKey(key);
    const id = this.after(
      ms,
      () => {
        if (this.keyed.get(key) === id) this.keyed.delete(key);
        fn();
      },
      key,
    );
    this.keyed.set(key, id);
    return id;
  }

  cancelKey(key: string): void {
    const id = this.keyed.get(key);
    if (id != null) {
      this.cancel(id);
      this.keyed.delete(key);
    }
  }

  hasKey(key: string): boolean {
    return this.keyed.has(key);
  }

  cancel(id: number | null | undefined): void {
    if (id == null) return;
    window.clearTimeout(id);
    this.ids.delete(id);
  }

  clearAll(): void {
    this.ids.forEach((_, id) => window.clearTimeout(id));
    this.ids.clear();
    this.keyed.clear();
  }

  get size(): number {
    return this.ids.size;
  }

  /** Dev: labels of pending timers. */
  labels(): string[] {
    return [...this.ids.values()].map((t) => t.label || '(anon)');
  }
}

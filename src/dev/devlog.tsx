import { useSyncExternalStore } from 'react';

/*
 * Dev-only event log for gallery mocks (contract; owner: orchestrator).
 * Mock services call devLog.push('popup: Are you sure?') and a gallery renders <DevLog/> to show what
 * the engine would have been asked to do. Never import this from production code paths.
 */

type Entry = { t: number; msg: string };
let entries: Entry[] = [];
const subs = new Set<() => void>();

export const devLog = {
  push(msg: string) {
    entries = [...entries.slice(-59), { t: performance.now(), msg }];
    subs.forEach((f) => f());
  },
  clear() {
    entries = [];
    subs.forEach((f) => f());
  },
  get: () => entries,
  subscribe(f: () => void) {
    subs.add(f);
    return () => {
      subs.delete(f);
    };
  },
};

export function DevLog({ title = 'Engine calls (mock)' }: { title?: string }) {
  const list = useSyncExternalStore(devLog.subscribe, devLog.get, devLog.get);
  return (
    <aside
      style={{
        position: 'fixed',
        right: 8,
        bottom: 8,
        width: 320,
        maxHeight: 240,
        overflow: 'auto',
        background: 'var(--color-snow)',
        border: '1.5px solid var(--color-cocoa)',
        font: '12px/1.4 var(--font-typed)',
        padding: 8,
        zIndex: 99,
      }}
    >
      <strong style={{ display: 'block', marginBottom: 4 }}>{title}</strong>
      {list.length === 0 ? <div>(nothing yet)</div> : null}
      {list.map((e, i) => (
        <div key={i}>
          {(e.t / 1000).toFixed(1)}s {e.msg}
        </div>
      ))}
    </aside>
  );
}

/** Small helper for mocks: resolve after ms. */
export const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

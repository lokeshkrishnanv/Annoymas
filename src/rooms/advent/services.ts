import { devLog } from '../../dev/devlog';
import { doorDef, isDoorNumber, type DoorNumber } from '../../data/copy/advent';
import { mockProgress, type LoaderOutcome, type RoomLoaderPlan, type RoomLoaderView } from '../shop/loader';

/*
 * Ports for Chapter VI (W2a rule 3). The Advent calendar never imports the engine: the wiring wave implements
 * this interface on chaos (storage, progress, popups, sound, Tinsel). mockAdventServices is the gallery stand-in.
 */

export type AdventSound = 'creak' | 'thunk' | 'rattle' | 'ding' | 'tick' | 'rustle';

export interface AdventServices {
  /** Saved opened doors (local storage key 'adventOpened'). Return sanitised numbers, or [] when none. */
  loadOpened(): DoorNumber[];
  saveOpened(opened: readonly DoorNumber[]): void;
  /**
   * A door finished opening (or was re-clicked while open). The engine opens the content card (popup kind from
   * doorDef(n).popup), counts doors 2, 4, 6 and 8 as interruptions, and unlocks achievements.
   */
  doorOpened(n: DoorNumber, info: { openedCount: number; first: boolean }): void;
  /** A stuck or padlocked door was pushed (click 1 or 2 of 3). */
  doorResisted(n: DoorNumber, kind: 'stuck' | 'padlock', click: 1 | 2): void;
  /** Door 11, L06: drive the key-ring loader. Resolve 'done' on completion, 'cancelled' after cancelLoader(). */
  runLoader(plan: RoomLoaderPlan, onUpdate: (view: RoomLoaderView) => void): Promise<LoaderOutcome>;
  cancelLoader(): void;
  sound(cue: AdventSound): void;
}

export function sanitiseOpened(raw: unknown): DoorNumber[] {
  if (!Array.isArray(raw)) return [];
  const out: DoorNumber[] = [];
  for (const v of raw) if (isDoorNumber(v) && !out.includes(v)) out.push(v);
  return out.sort((a, b) => a - b);
}

export function createMockAdventServices(opts: { storageKey?: string } = {}): AdventServices {
  const key = opts.storageKey ?? 'merrychaos:dev:advent';
  let ctrl: AbortController | null = null;
  return {
    loadOpened() {
      try {
        return sanitiseOpened(JSON.parse(sessionStorage.getItem(key) ?? '[]'));
      } catch {
        return [];
      }
    },
    saveOpened(opened) {
      sessionStorage.setItem(key, JSON.stringify(opened));
      devLog.push(`storage: advent opened [${opened.join(', ')}]`);
    },
    doorOpened(n, info) {
      const d = doorDef(n);
      devLog.push(`advent: door ${n} opened (${info.openedCount} of 12${info.first ? ', first time' : ', again'}) -> popup ${d.popup} / ${d.content.kind} (${d.budget})`);
    },
    doorResisted(n, kind, click) {
      devLog.push(`advent: door ${n} ${kind} (push ${click} of 2)`);
    },
    runLoader(plan, onUpdate) {
      ctrl?.abort();
      ctrl = new AbortController();
      devLog.push(`progress: ${plan.id} "${plan.title}"`);
      return mockProgress(plan, onUpdate, ctrl.signal).then((o) => {
        devLog.push(`progress: ${plan.id} ${o}`);
        return o;
      });
    },
    cancelLoader() {
      devLog.push('progress: cancel');
      ctrl?.abort();
    },
    sound(cue) {
      devLog.push(`sound: ${cue}`);
    },
  };
}

export const mockAdventServices: AdventServices = createMockAdventServices();

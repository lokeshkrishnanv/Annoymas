import { devLog, wait } from '../../dev/devlog';
import type { WishStatus } from '../../data/copy/wishes';
import { simulateProgress, type InlineLoaderPlan, type InlineLoaderView, type LoaderOutcome } from './loader';

/*
 * The Letters Office talks to the engine only through this interface (CONTRACT section 9.3).
 * The W2b wiring wave implements it on top of chaos.*; mockWishesServices below is for galleries.
 * Production code must import only the types from this file (import type), never the mock.
 * Owner: room-wishes-office.
 */

export type WishesEventId = 'WS2' | 'WS3' | 'WS4' | 'WS5' | 'WS6';
export type WishesSound = 'thunk' | 'rustle' | 'clunk' | 'tick' | 'scratch' | 'creak' | 'whoosh' | 'clack';
export type ElfMoodHint = 'smug' | 'judge' | 'snicker' | 'wink' | 'bored' | 'gleeful' | 'disappointed' | 'point';

export interface StoredWish {
  id: string;
  text: string;
  /** Optional signature (CRITIC #16: a made-up name). Empty string when unsigned. */
  from: string;
  /** Epoch ms. */
  at: number;
  status: WishStatus;
}

export interface ConfirmFormSpec {
  formNo: string;
  agency: string;
  question: string;
  yes: string;
  no: string;
}

export interface LetterPopupSpec {
  body: string;
  actions: readonly string[];
}

export interface WishesServices {
  /** Tinsel says a line in his balloon (reaction, not an entry-script line). */
  elf(line: string, mood?: ElfMoodHint): void;
  /** The dramatic warning band (V11 / WS2). */
  warn(text: string): void;
  /** Rage bump with the pill reason, e.g. rage(2, 'Returned to sender'). */
  rage(n: number, reason: string): void;
  /** Records a section event in the section ledger (each WS id at most once per visit). */
  mark(id: WishesEventId): void;
  /** Plays a sound cue (obeys MUTE). */
  sound(cue: WishesSound): void;
  /** WS5 attempt 2: the S2 confirmation nightmare if it is unused this session. */
  nightmare(): Promise<'proceed' | 'cancel' | 'unavailable'>;
  /** WS5 attempt 2 fallback: a confirmation form popup. Resolves true for the yes answer or X. */
  confirmForm(spec: ConfirmFormSpec): Promise<boolean>;
  /** L05: runs the in-flow loader; onUpdate receives every frame to paint. */
  runLoader(plan: InlineLoaderPlan, onUpdate: (view: InlineLoaderView) => void): Promise<LoaderOutcome>;
  /** The Cancel key under the loader (form data is kept by the view). */
  cancelLoader(): void;
  /** Telegraph tape popup, e.g. "DELIVERED STOP SANTA LEFT YOU ON READ STOP". */
  tape(text: string): void;
  /** P07 "Just when you finished" letter, 1.6 s after a flow success (engine applies caps). */
  justFinished(spec: LetterPopupSpec): void;
  /** Achievement, e.g. unlock('wishful-thinker') when a wish is delivered. */
  unlock(id: string): void;
  /** Persists a delivered wish and returns the stored record. */
  saveWish(wish: { text: string; from: string; status: WishStatus }): StoredWish;
  /** Clipboard write (COPY on the wishing ticket). */
  copy(text: string): Promise<boolean>;
  /** Called (throttled to 4 per second) while the visitor types in the letter: V04 flies at this height after 3 s. */
  typing(anchor: HTMLElement): void;
}

/** Gallery mock: logs every call and answers like a cooperative engine. */
export function createMockWishesServices(opts: { nightmare?: 'proceed' | 'cancel' | 'unavailable'; confirm?: boolean } = {}): WishesServices {
  let running: { cancel: () => void } | null = null;
  let saved = 0;
  let lastTyping = 0;
  return {
    elf: (line, mood) => devLog.push(`elf${mood ? ` (${mood})` : ''}: ${line}`),
    warn: (text) => devLog.push(`warning band: ${text}`),
    rage: (n, reason) => devLog.push(`rage +${n} · ${reason}`),
    mark: (id) => devLog.push(`section event ${id}`),
    sound: (cue) => devLog.push(`sound: ${cue}`),
    async nightmare() {
      devLog.push('S2 confirmation nightmare requested');
      await wait(900);
      const r = opts.nightmare ?? 'unavailable';
      devLog.push(`S2 -> ${r}`);
      return r;
    },
    async confirmForm(spec) {
      devLog.push(`form ${spec.formNo}: ${spec.question} [${spec.yes}] [${spec.no}]`);
      await wait(1200);
      const r = opts.confirm ?? true;
      devLog.push(`form answered ${r ? spec.yes : spec.no}`);
      return r;
    },
    runLoader(plan, onUpdate) {
      devLog.push(`loader ${plan.id}: ${plan.title}`);
      const run = simulateProgress(plan, onUpdate);
      running = run;
      return run.done.then((o) => {
        if (running === run) running = null;
        devLog.push(`loader ${plan.id} -> ${o}`);
        return o;
      });
    },
    cancelLoader() {
      devLog.push('loader cancel');
      running?.cancel();
    },
    tape: (text) => devLog.push(`tape: ${text}`),
    justFinished: (spec) => devLog.push(`P07 letter: ${spec.body} [${spec.actions.join('] [')}]`),
    unlock: (id) => devLog.push(`achievement: ${id}`),
    saveWish(w) {
      saved += 1;
      const rec: StoredWish = { id: `wish-${Date.now()}-${saved}`, at: Date.now(), ...w };
      devLog.push(`saved wish ${rec.id}`);
      return rec;
    },
    async copy(text) {
      try {
        await navigator.clipboard.writeText(text);
        devLog.push('copied to clipboard');
        return true;
      } catch {
        devLog.push('clipboard refused');
        return false;
      }
    },
    typing() {
      const now = performance.now();
      if (now - lastTyping > 2000) devLog.push('typing (V04 clock running)');
      lastTyping = now;
    },
  };
}

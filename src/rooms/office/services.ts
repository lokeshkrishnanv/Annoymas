import { devLog } from '../../dev/devlog';
import { simulateProgress, type InlineLoaderPlan, type InlineLoaderView, type LoaderOutcome } from '../wishes/loader';
import type { ElfMoodHint, LetterPopupSpec } from '../wishes/services';

/*
 * Santa's Office talks to the engine only through this interface (CONTRACT section 9.3).
 * The W2b wiring wave implements it on top of chaos.*; createMockOfficeServices() is for galleries.
 * Production code must import only the types from this file (import type), never the mock.
 * Owner: room-wishes-office.
 */

export type OfficeEventId = 'OF1' | 'OF2' | 'OF3' | 'OF4' | 'OF5' | 'OF-telegram' | 'OF-captcha';
export type OfficeSound = 'thunk' | 'rustle' | 'clunk' | 'tick' | 'scratch' | 'creak' | 'knock' | 'clack';

export interface CertificateRecord {
  /** Name as entered (trimmed, at most 24 characters; CRITIC #45). */
  name: string;
  nice: number;
  at: number;
}

export interface OfficeServices {
  elf(line: string, mood?: ElfMoodHint): void;
  rage(n: number, reason: string): void;
  mark(id: OfficeEventId): void;
  sound(cue: OfficeSound): void;
  /** The intercom telegram (popup kind 'telegram'), once per visit when the form is first focused. */
  telegram(text: string): void;
  /** L03: runs the in-flow loader; onUpdate receives every frame to paint. */
  runLoader(plan: InlineLoaderPlan, onUpdate: (view: InlineLoaderView) => void): Promise<LoaderOutcome>;
  cancelLoader(): void;
  /** P07 after the verdict. */
  justFinished(spec: LetterPopupSpec): void;
  /** Achievement, e.g. unlock('certified-nice-ish') when the certificate is issued. */
  unlock(id: string): void;
  /** Persists the certificate (name and percentage) so Burn the Records can erase it (CRITIC #16). */
  saveCertificate(rec: CertificateRecord): void;
}

export function createMockOfficeServices(): OfficeServices {
  let running: { cancel: () => void } | null = null;
  return {
    elf: (line, mood) => devLog.push(`elf${mood ? ` (${mood})` : ''}: ${line}`),
    rage: (n, reason) => devLog.push(`rage +${n} · ${reason}`),
    mark: (id) => devLog.push(`section event ${id}`),
    sound: (cue) => devLog.push(`sound: ${cue}`),
    telegram: (text) => devLog.push(`telegram: ${text}`),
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
    justFinished: (spec) => devLog.push(`P07 letter: ${spec.body} [${spec.actions.join('] [')}]`),
    unlock: (id) => devLog.push(`achievement: ${id}`),
    saveCertificate: (rec) => devLog.push(`saved certificate: ${rec.name}, ${rec.nice}% nice`),
  };
}

import { CHIPS, DETOUR, FLINCH_LABEL, GENERIC_LABELS, HERO, LABEL_POOLS, LAUGH, PRETEND, PRETEND_WRAP, SAFETY, TOOLTIPS, VANISH } from '../../data/copy/buttons';
import { REACTIONS } from '../../data/copy/elf';
import { BUTTON_STRIP_LINES, LOADERS } from '../../data/copy/loaders';
import { CLAIM_LETTER } from '../../data/copy/popups';
import { pick, pickFresh, rand, random } from '../random';
import { B08_KEYS, CLAIM_KEY, SHOWCASE_KEY } from './config';
import type { Engine } from './engine';
import { IDLE_BUTTON } from './initial';
import { isMI, type ActiveRun } from './select';
import type { ButtonClass, ButtonMount, ButtonView, EventDef, EventId, HoverContext, MIContext, MIKind, Outcome } from './types';

/*
 * Button trolls (10.9 and CRITIC 11, 30, 38): ButtonView state per trollKey, the B01 to B12 event
 * definitions, the hero label ladder, per-key runs and hover trolls (V10 tooltip, hover-long line,
 * V04 rest trigger, the jealous tree). Troll labels are visual only; DOM order and focus never move.
 */

export function buttonClass(c: { key: string; kind: MIKind; essential?: boolean; cls?: ButtonClass }): ButtonClass {
  if (c.cls) return c.cls;
  if (c.key === SHOWCASE_KEY) return 'showcase';
  if (c.key === CLAIM_KEY) return 'claim';
  if (c.kind === 'nav') return 'nav';
  if (c.kind === 'decor') return 'decor';
  if (c.essential) return 'primary';
  return 'secondary';
}

/** Which B-trolls a class may get (10.9 per-button budgets). */
function allowed(id: string, cls: ButtonClass, key: string): boolean {
  switch (cls) {
    case 'claim':
      return id === 'B07';
    case 'nav':
      return id === 'B06' || id === 'B10' || id === 'B11';
    case 'primary':
    case 'showcase':
      return id !== 'B12';
    case 'secondary':
      return id !== 'B12' && (id !== 'B08' || B08_KEYS.includes(key));
    case 'decor':
      return true;
  }
}

export interface KeyRun {
  attempts: number;
  gating: number;
  used: Set<EventId>;
  lastAt: number;
}

const finePointer = (): boolean => {
  try {
    return window.matchMedia('(pointer: fine)').matches;
  } catch {
    return true;
  }
};

export class Buttons {
  private mounts = new Map<string, number>();
  private mountInfo = new Map<string, ButtonMount>();
  readonly runs = new Map<string, KeyRun>();
  private sessionTrolls = new Map<string, number>();
  private sessionAttempts = new Map<string, number>();
  private pending = new Map<string, () => void>();
  private busy = new Set<string>();
  private hoverAt = new Map<string, number>();
  private lastTooltipAt = -Infinity;
  private lastHoverLongAt = -Infinity;
  private n = 1;
  /** Hero ladder (once per session). */
  ladder = { step: 0, startedAt: 0, kb: 0, safetyAt: -Infinity };
  private heroTouched = false;

  constructor(private e: Engine) {
    e.select.register(this.defs());
  }

  // ---------------------------------------------------------------- views

  view(key: string): ButtonView {
    return this.e.state.buttons[key] ?? { ...IDLE_BUTTON, key };
  }

  patch(key: string, p: Partial<ButtonView>): void {
    const cur = this.view(key);
    this.e.set({ buttons: { ...this.e.state.buttons, [key]: { ...cur, ...p, key } } });
  }

  /** Show a sub-view for ms, then clear it if it is still the same one. */
  flash(key: string, field: 'dodge' | 'vanished' | 'swap' | 'safety' | 'chip' | 'flinch' | 'laugh' | 'wobble' | 'jealous' | 'tooltip' | 'proof', value: { n: number }, ms: number): void {
    this.patch(key, { [field]: value } as Partial<ButtonView>);
    this.e.timers.afterKey(`btn:${key}:${field}`, ms, () => {
      const v = this.e.state.buttons[key];
      const cur = v ? (v[field] as { n: number } | null) : null;
      if (cur && cur.n === value.n) this.patch(key, { [field]: null } as Partial<ButtonView>);
    });
  }

  nextN(): number {
    return this.n++;
  }

  // ---------------------------------------------------------------- mount and hover

  mount(info: ButtonMount): () => void {
    const k = info.key;
    this.mounts.set(k, (this.mounts.get(k) ?? 0) + 1);
    this.mountInfo.set(k, info);
    return () => {
      const c = (this.mounts.get(k) ?? 1) - 1;
      if (c <= 0) {
        this.mounts.delete(k);
        this.mountInfo.delete(k);
        this.hoverEnd(k);
      } else this.mounts.set(k, c);
    };
  }

  isMounted(key: string): boolean {
    return (this.mounts.get(key) ?? 0) > 0;
  }

  mounted(): ButtonMount[] {
    return [...this.mountInfo.values()];
  }

  hover(ctx: HoverContext): void {
    const e = this.e;
    if (!e.started || e.quiet()) return;
    const key = ctx.key;
    const now = e.now();
    this.hoverAt.set(key, now);
    const v = this.view(key);
    const mouse = (ctx.modality ?? 'mouse') === 'mouse';
    // B01 armed: the second dodge of the run happens on the next pointer enter.
    if (v.dodgeArmed && mouse && !e.reducedMotion) {
      this.dodge(key, ctx.el ?? null, ctx.pointer ?? null);
      this.patch(key, { dodgeArmed: false });
    }
    if (key === SHOWCASE_KEY) {
      this.heroTouched = true;
      e.visuals.treeDance('jealous');
    }
    const cls = buttonClass(ctx);
    e.timers.afterKey(`hover:${key}:tip`, 500, () => {
      if (this.hoverAt.get(key) !== now) return;
      const t = e.now();
      if (t - this.lastTooltipAt >= 8000 && random() < 0.35) {
        this.lastTooltipAt = t;
        this.patch(key, { tooltip: { text: pickFresh(TOOLTIPS), n: this.nextN() } });
        e.log('V10', key);
      }
    });
    if (cls === 'primary' || cls === 'showcase') {
      e.timers.afterKey(`hover:${key}:rest`, 600, () => {
        if (this.hoverAt.get(key) === now) e.visuals.flyby(ctx.el ?? null, 'rest');
      });
    }
    e.timers.afterKey(`hover:${key}:long`, 3000, () => {
      const t = e.now();
      if (this.hoverAt.get(key) === now && t - this.lastHoverLongAt > 60000) {
        this.lastHoverLongAt = t;
        e.elf.say(REACTIONS.hoverLong, { force: true, mood: 'judge' });
      }
    });
  }

  hoverEnd(key: string): void {
    this.hoverAt.delete(key);
    ['tip', 'rest', 'long'].forEach((s) => this.e.timers.cancelKey(`hover:${key}:${s}`));
    if (this.e.state.buttons[key]?.tooltip) this.patch(key, { tooltip: null });
  }

  /** The hero was hovered, focused or clicked (the 4.2 s proof correction only fires when untouched). */
  heroIsTouched(): boolean {
    return this.heroTouched || this.ladder.step > 0;
  }

  // ---------------------------------------------------------------- runs, busy and pending

  isBusy(key: string): boolean {
    return this.busy.has(key);
  }

  setBusy(key: string, on: boolean): void {
    if (on === this.busy.has(key)) return;
    if (on) this.busy.add(key);
    else this.busy.delete(key);
    this.patch(key, { busy: on });
  }

  /** A continuation waiting for the next activation of this key (B05 safety). */
  takePending(key: string): (() => void) | null {
    const p = this.pending.get(key);
    if (!p) return null;
    this.pending.delete(key);
    return p;
  }

  sessionTrollCount(key: string): number {
    return this.sessionTrolls.get(key) ?? 0;
  }

  countTroll(key: string): void {
    this.sessionTrolls.set(key, this.sessionTrollCount(key) + 1);
  }

  countAttempt(key: string): number {
    const n = (this.sessionAttempts.get(key) ?? 0) + 1;
    this.sessionAttempts.set(key, n);
    return n;
  }

  chip(key: string, text: string): void {
    this.flash(key, 'chip', { text, n: this.nextN() } as ButtonView['chip'] & { n: number }, 1400);
  }

  /** Hero ladder step 1 on touch: the paper decoy was tapped (not an MI). */
  decoyClick(key: string): void {
    const d = this.view(key).decoy;
    if (d) this.patch(key, { decoy: { ...d, chip: HERO.decoyChip, n: this.nextN() } });
  }

  // ---------------------------------------------------------------- the troll primitives

  private el(key: string, given?: HTMLElement | null): HTMLElement | null {
    if (given && given.isConnected) return given;
    if (typeof document === 'undefined') return null;
    return document.querySelector<HTMLElement>(`[data-troll-key="${CSS.escape(key)}"]`);
  }

  /** B01: translate along the cursor-to-centre vector, clamped inside the viewport, below the head and inside [data-dodge-bounds]. */
  dodge(key: string, given: HTMLElement | null, pointer: { x: number; y: number } | null): void {
    const el = this.el(key, given);
    let x = (random() < 0.5 ? -1 : 1) * rand(60, 110);
    let y = (random() < 0.5 ? -1 : 1) * rand(24, 48);
    if (el) {
      const r = el.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      if (pointer) {
        x = (Math.sign(cx - pointer.x) || 1) * Math.abs(x);
        y = (Math.sign(cy - pointer.y) || 1) * Math.abs(y);
      }
      const head = document.querySelector('[data-running-head]')?.getBoundingClientRect().bottom ?? 0;
      let l = 8;
      let t = Math.max(8, head + 8);
      let rr = window.innerWidth - 8;
      let b = window.innerHeight - 8;
      const bounds = el.closest('[data-dodge-bounds]')?.getBoundingClientRect();
      if (bounds) {
        l = Math.max(l, bounds.left);
        t = Math.max(t, bounds.top);
        rr = Math.min(rr, bounds.right);
        b = Math.min(b, bounds.bottom);
      }
      const fit = (lo: number, hi: number, start: number, end: number, d: number) => {
        if (start + d < lo || end + d > hi) d = -d;
        return Math.min(hi - end, Math.max(lo - start, d));
      };
      x = fit(l, rr, r.left, r.right, x);
      y = fit(t, b, r.top, r.bottom, y);
    }
    const n = this.nextN();
    this.flash(key, 'dodge', { x: Math.round(x), y: Math.round(y), n } as { n: number }, 1200);
  }

  private labelFor(key: string): string {
    const pool = Object.keys(LABEL_POOLS).find((p) => key === p || key.startsWith(`${p}:`));
    return pickFresh(pool ? LABEL_POOLS[pool] : GENERIC_LABELS);
  }

  private flinch(key: string): void {
    this.flash(key, 'flinch', { label: FLINCH_LABEL, n: this.nextN() } as ButtonView['flinch'] & { n: number }, 1200);
  }

  private vanish(key: string): void {
    this.flash(key, 'vanished', { card: VANISH.card, peek: VANISH.peek, n: this.nextN() } as ButtonView['vanished'] & { n: number }, 1200);
  }

  private armSafety(key: string, label: string = pick(SAFETY.labels)): number {
    const n = this.nextN();
    this.flash(key, 'safety', { label, until: this.e.now() + 4000, n } as ButtonView['safety'] & { n: number }, 4000);
    return n;
  }

  /** B04 visual swap with a mounted partner: transforms only (CRITIC 30). */
  private swapWith(key: string, ctx: MIContext): boolean {
    const partner = (ctx.partners ?? []).find((p) => this.isMounted(p) && this.el(p));
    const a = this.el(key, ctx.el);
    const b = partner ? this.el(partner) : null;
    if (!partner || !a || !b) return false;
    const ra = a.getBoundingClientRect();
    const rb = b.getBoundingClientRect();
    const dx = Math.round(rb.left - ra.left);
    const dy = Math.round(rb.top - ra.top);
    const n = this.nextN();
    this.flash(key, 'swap', { partner, dx, dy, n } as ButtonView['swap'] & { n: number }, 2600);
    this.flash(partner, 'swap', { partner: key, dx: -dx, dy: -dy, n } as ButtonView['swap'] & { n: number }, 2600);
    return true;
  }

  /** V09 click wobble (reduced motion: the UI flashes a 200 ms brick outline instead). */
  wobble(key: string): void {
    this.flash(key, 'wobble', { deg: Math.round((random() < 0.5 ? -1 : 1) * rand(4, 8)), n: this.nextN() } as ButtonView['wobble'] & { n: number }, 280);
  }

  /** V12 jealous CTA: wiggle and PLEASE for 0.8 s. */
  jealous(key: string, label: string): void {
    this.flash(key, 'jealous', { label, n: this.nextN() } as ButtonView['jealous'] & { n: number }, 800);
  }

  /** First visit: the untouched hero is proof-corrected to CLICK ME at 4.2 s. */
  heroProof(): boolean {
    if (this.heroIsTouched() || this.e.session.flags.heroLadderDone) return false;
    this.patch(SHOWCASE_KEY, { proof: { from: null, to: HERO.proof, n: this.nextN() } });
    this.e.elf.say(REACTIONS.heroFixed, { force: true, immediate: true, mood: 'smug' });
    return true;
  }

  // ---------------------------------------------------------------- hero ladder

  ladderActive(key: string): boolean {
    return key === SHOWCASE_KEY && !this.e.session.flags.heroLadderDone;
  }

  /** One ladder attempt. Returns 'cancelled' while climbing; at step 6 the caller lets the action run. */
  ladderAttempt(ctx: MIContext): Outcome {
    const e = this.e;
    const L = this.ladder;
    const key = ctx.key;
    const mod = ctx.modality ?? 'mouse';
    const now = e.now();
    this.heroTouched = true;
    if (L.step === 4 && now - L.safetyAt > 4000) {
      // TRY AGAIN: the SAFETY catch needs two activations within 4 s.
      L.safetyAt = now;
      this.armSafety(key, SAFETY.labels[0]);
      return 'cancelled';
    }
    let step = L.step + 1;
    if (mod === 'keyboard') {
      L.kb++;
      if (L.kb >= 2) step = 6;
    }
    this.setLadder(step, ctx);
    return 'cancelled';
  }

  setLadder(step: number, ctx: MIContext | null): void {
    const e = this.e;
    const L = this.ladder;
    const key = SHOWCASE_KEY;
    const prev = L.step === 0 ? (this.view(key).proof?.to ?? null) : HERO.ladder[L.step - 1];
    if (L.step === 0) {
      L.startedAt = e.now();
      e.timers.afterKey('hero:ladder:timeout', 25000, () => {
        if (this.ladder.step > 0 && this.ladder.step < 6 && !e.session.flags.heroLadderDone) this.setLadder(6, null);
      });
    }
    L.step = Math.min(6, step);
    const label = HERO.ladder[L.step - 1];
    this.patch(key, { label, proof: { from: prev, to: label, n: this.nextN() }, ladder: L.step, decoy: null, safety: null });
    const mod = ctx?.modality ?? 'mouse';
    switch (L.step) {
      case 1:
        if (mod === 'mouse' && !e.reducedMotion) this.dodge(key, ctx?.el ?? null, ctx?.pointer ?? null);
        else if (mod === 'touch' || mod === 'pen') this.patch(key, { decoy: { label: HERO.decoy, chip: null, n: this.nextN() } });
        break;
      case 2:
        this.flinch(key);
        break;
      case 3:
        if (mod !== 'keyboard') this.vanish(key);
        e.elf.say(REACTIONS.heroLooking, { force: true, mood: 'snicker' });
        break;
      case 4:
        L.safetyAt = e.now();
        this.armSafety(key, SAFETY.labels[0]);
        break;
      case 5:
        this.patch(key, { scale: 0.92 });
        e.timers.afterKey('hero:scale', 800, () => this.patch(key, { scale: 1.04 }));
        break;
      case 6:
        e.timers.cancelKey('hero:ladder:timeout');
        e.elf.say(HERO.winkLine, { force: true, mood: 'wink' });
        break;
    }
    e.log('ladder', `step ${L.step}`);
  }

  /** The ladder's final activation succeeded. Later hero clicks use the primary budget. */
  ladderDone(): void {
    this.e.session.flags.heroLadderDone = true;
    this.e.markSession();
    this.e.timers.cancelKey('hero:ladder:timeout');
    this.e.timers.cancelKey('hero:scale');
    this.patch(SHOWCASE_KEY, { label: null, proof: null, scale: 1, decoy: null, safety: null });
  }

  // ---------------------------------------------------------------- event definitions

  private applies(id: string, ctx: MIContext): boolean {
    const cls = buttonClass(ctx);
    if (!allowed(id, cls, ctx.key)) return false;
    if (this.ladderActive(ctx.key)) return false;
    return true;
  }

  private defs(): EventDef[] {
    const e = this.e;
    const self = this;
    const mod = (c: MIContext) => c.modality ?? 'mouse';
    const def = (d: Partial<EventDef> & Pick<EventDef, 'id' | 'cls' | 'gating' | 'run'> & { mi?: (c: MIContext) => boolean }): EventDef => ({
      kind: 'button',
      trigger: 'mi',
      needs: {},
      maxPerSession: 9999,
      cooldownMs: 0,
      maxActive: 99,
      durationMs: 1200,
      rage: 0,
      ...d,
      appliesTo: (ctx) => isMI(ctx) && self.applies(d.id, ctx) && (d.mi ? d.mi(ctx) : true),
    });
    const waitDone = async (run: ActiveRun, ms: number, outcome: Outcome): Promise<Outcome> => {
      await run.wait(ms);
      return outcome;
    };
    return [
      def({
        id: 'B01',
        cls: 'light',
        gating: true,
        durationMs: 1200,
        needs: { motion: true, pointer: true },
        mi: (c) => mod(c) === 'mouse' && finePointer() && e.select.lastUsed('B01', c.key) < e.now() - 1500,
        run: (ctx, run) => {
          const c = ctx as MIContext;
          self.dodge(c.key, c.el ?? null, c.pointer ?? null);
          if (finePointer()) self.patch(c.key, { dodgeArmed: true });
          e.timers.afterKey(`btn:${c.key}:armed`, 4000, () => self.patch(c.key, { dodgeArmed: false }));
          return waitDone(run as ActiveRun, 1200, 'cancelled');
        },
      }),
      def({
        id: 'B02',
        cls: 'light',
        gating: true,
        durationMs: 1300,
        run: (ctx, run) => {
          const c = ctx as MIContext;
          const n = self.nextN();
          self.flash(c.key, 'proof', { from: null, to: self.labelFor(c.key), n } as ButtonView['proof'] & { n: number }, 1300);
          return waitDone(run as ActiveRun, 1300, 'cancelled');
        },
      }),
      def({
        id: 'B03',
        cls: 'medium',
        gating: true,
        mi: (c) => mod(c) !== 'keyboard',
        run: (ctx, run) => {
          self.vanish((ctx as MIContext).key);
          return waitDone(run as ActiveRun, 1200, 'cancelled');
        },
      }),
      def({
        id: 'B04',
        cls: 'medium',
        gating: true,
        durationMs: 600,
        mi: (c) => mod(c) !== 'keyboard' && (c.partners ?? []).some((p) => self.isMounted(p)),
        run: (ctx, run) => {
          const c = ctx as MIContext;
          if (!self.swapWith(c.key, c)) return Promise.resolve('done');
          return waitDone(run as ActiveRun, 600, 'cancelled');
        },
      }),
      def({
        id: 'B05',
        cls: 'medium',
        gating: true,
        durationMs: 4000,
        run: (ctx, run) => {
          const c = ctx as MIContext;
          const n = self.armSafety(c.key);
          return new Promise<Outcome>((resolve) => {
            self.pending.set(c.key, () => {
              const s = self.view(c.key).safety;
              if (s && s.n === n) self.patch(c.key, { safety: null });
              resolve('done');
            });
            void (run as ActiveRun).wait(4000).then(() => {
              self.pending.delete(c.key);
              resolve('cancelled');
            });
          });
        },
        cleanup: (run) => {
          if (run.key) self.pending.delete(run.key);
        },
      }),
      def({
        id: 'B06',
        cls: 'light',
        gating: false,
        durationMs: 1400,
        mi: (c) => e.now() - e.select.lastUsed('B06', c.key) >= 1200,
        run: (ctx, run) => {
          self.chip((ctx as MIContext).key, pickFresh(CHIPS));
          return waitDone(run as ActiveRun, 1400, 'done');
        },
      }),
      def({
        id: 'B07',
        cls: 'medium',
        gating: true,
        durationMs: 30000,
        maxPerSession: 10,
        needs: { popupSlots: 1, centreSlots: 1, seqRoom: 1 },
        mi: (c) =>
          (c.kind === 'cta' || c.kind === 'submit' || buttonClass(c) === 'claim' || buttonClass(c) === 'decor') &&
          e.now() - e.select.lastUsed('B07', c.key) >= 60000 &&
          (buttonClass(c) !== 'claim' || (e.session.eventCounts['B07@claim'] ?? 0) < 1),
        run: async (ctx) => {
          const c = ctx as MIContext;
          if (buttonClass(c) === 'claim') {
            e.session.eventCounts['B07@claim'] = 1;
            e.markSession();
            const ok = await e.seq.unnecessaryConfirm({ question: CLAIM_LETTER.body, yes: CLAIM_LETTER.yes, no: CLAIM_LETTER.no }, c);
            return ok ? 'done' : 'cancelled';
          }
          const ok = await e.seq.unnecessaryConfirm(c.question ?? null, c);
          return ok ? 'done' : 'cancelled';
        },
      }),
      def({
        id: 'B08',
        cls: 'heavy',
        gating: true,
        durationMs: [11650, 14300],
        mi: (c) => B08_KEYS.includes(c.key) && !e.session.b08Used.includes(c.key),
        run: async (ctx) => {
          const c = ctx as MIContext;
          e.session.b08Used = [...e.session.b08Used, c.key];
          e.markSession();
          const L = LOADERS.L08;
          const out = await e.progressSys.run({ id: 'L08', surface: 'button', title: L.title, climbLines: L.climbLines, hangLines: BUTTON_STRIP_LINES, key: c.key, result: L.result });
          return out === 'done' ? 'done' : 'cancelled';
        },
      }),
      def({
        id: 'B09',
        cls: 'medium',
        gating: true,
        durationMs: 2000,
        run: async (ctx, run) => {
          const c = ctx as MIContext;
          const copy = c.key.startsWith('shop:wrap') ? PRETEND_WRAP : PRETEND;
          const n = self.nextN();
          self.patch(c.key, { pretend: { stage: 'stamp', stamp: copy.stamp, struck: copy.struck, line: copy.real, n } });
          e.sfx('thunk');
          // An aborted run (RESET, stop) stops drawing at once; its outcome comes from the abort.
          if (!(await (run as ActiveRun).wait(900))) return 'done';
          self.patch(c.key, { pretend: { stage: 'struck', stamp: copy.stamp, struck: copy.struck, line: copy.real, n } });
          if (!(await (run as ActiveRun).wait(1100))) return 'done';
          self.patch(c.key, { pretend: { stage: 'real', stamp: copy.stamp, struck: copy.struck, line: copy.real, n } });
          e.timers.afterKey(`btn:${c.key}:pretend`, 1400, () => {
            if (self.view(c.key).pretend?.n === n) self.patch(c.key, { pretend: null });
          });
          return 'done';
        },
      }),
      def({
        id: 'B10',
        cls: 'light',
        gating: false,
        mi: (c) => e.now() - e.select.lastUsed('B10', c.key) >= 8000,
        needs: { pointer: true },
        run: (ctx, run) => {
          self.flinch((ctx as MIContext).key);
          return waitDone(run as ActiveRun, 1200, 'done');
        },
      }),
      def({
        id: 'B11',
        cls: 'light',
        gating: false,
        cooldownMs: 10000,
        run: (ctx, run) => {
          self.flash((ctx as MIContext).key, 'laugh', { text: LAUGH, n: self.nextN() } as ButtonView['laugh'] & { n: number }, 1200);
          e.sfx('laugh');
          return waitDone(run as ActiveRun, 1200, 'done');
        },
      }),
      def({
        id: 'B12',
        cls: 'medium',
        gating: true,
        durationMs: 20000,
        needs: { popupSlots: 1, seqRoom: 1 },
        mi: (c) => (e.session.eventCounts[`B12@${c.key}`] ?? 0) < 1,
        run: (ctx) => {
          const c = ctx as MIContext;
          e.session.eventCounts[`B12@${c.key}`] = 1;
          e.markSession();
          return new Promise<Outcome>((resolve) => {
            const id = e.popups.spawn(
              { kind: 'tag', title: DETOUR.body, body: null, actions: [{ label: DETOUR.go, value: 'go', tone: 'primary' }] },
              { source: 'mi', eventId: 'B12', autoMs: null, onResolve: () => resolve('done') },
            );
            if (id < 0) resolve('done');
          });
        },
      }),
      // Hero ladder steps are accounted as this event (never picked by the selector).
      { id: 'HL', cls: 'light', kind: 'button', gating: true, trigger: 'mi', appliesTo: () => false, needs: {}, maxPerSession: 9999, cooldownMs: 0, maxActive: 99, durationMs: 1200, rage: 0, rageLabel: 'Button trouble', run: () => Promise.resolve('cancelled') },
    ];
  }

  // ---------------------------------------------------------------- RESET and stop

  /** RESET: button views (the ladder returns to its printed label), runs and per-key session counts. */
  resetAll(): void {
    this.clearAll();
    this.sessionTrolls.clear();
    this.sessionAttempts.clear();
    this.ladder = { step: 0, startedAt: 0, kb: 0, safetyAt: -Infinity };
    this.heroTouched = false;
  }

  clearAll(): void {
    this.runs.clear();
    this.pending.clear();
    this.busy.clear();
    this.hoverAt.clear();
    if (Object.keys(this.e.state.buttons).length) this.e.set({ buttons: {} });
  }
}

import { JEALOUS_LABEL, WARNINGS } from '../../data/copy/buttons';
import { BASE_TITLE, TAB_TITLES } from '../../data/copy/common';
import { REACTIONS } from '../../data/copy/elf';
import { pick, pickFresh, random } from '../random';
import { HARD, SHOWCASE_KEY } from './config';
import type { Engine } from './engine';
import { coverables, sysCtx } from './events';
import { isMI, type ActiveRun } from './select';
import type { EventDef, Outcome, Rect, VisualView } from './types';

/*
 * Visual trolls (10.11): max 2 active, 1 decor block, never over the dock, the nav or protected blocks
 * (only [data-chaos-coverable] targets). Also the only screen shake (chaos.shake: 500 ms, 6 px, 3 px on
 * mobile, 4 s apart, nothing under reduced motion) and the local jolt helper (CRITIC 26.4).
 */

type NewVisual = VisualView extends infer V ? (V extends { id: number } ? Omit<V, 'id'> : never) : never;

const finePointer = (): boolean => {
  try {
    return window.matchMedia('(pointer: fine)').matches;
  } catch {
    return true;
  }
};

export class Visuals {
  private vn = 1;
  private shakeN = 1;
  private lastShakeAt = -Infinity;
  private joltAt = new Map<string, number>();
  private pageFlags = new Set<string>();
  private typing: { since: number; last: number; rect: Rect | null; done: boolean } | null = null;
  private scroll = { y: 0, t: 0 };
  private lastFastLineAt = -Infinity;

  constructor(private e: Engine) {
    e.select.register(this.defs());
  }

  // ---------------------------------------------------------------- the visual list

  private add(v: NewVisual, ms: number): number {
    const e = this.e;
    const list = e.state.visuals;
    if (list.length >= HARD.maxActiveVisuals) return 0;
    if (v.type === 'V01' && list.some((x) => x.type === 'V01')) return 0;
    const id = this.vn++;
    e.set({ visuals: [...list, { ...v, id } as VisualView] });
    e.timers.afterKey(`vis:${id}`, ms, () => this.remove(id));
    return id;
  }

  remove(id: number): void {
    const list = this.e.state.visuals;
    if (!list.some((v) => v.id === id)) return;
    this.e.timers.cancelKey(`vis:${id}`);
    this.e.set({ visuals: list.filter((v) => v.id !== id) });
  }

  private patch(id: number, p: Partial<VisualView>): void {
    this.e.set({ visuals: this.e.state.visuals.map((v) => (v.id === id ? ({ ...v, ...p } as VisualView) : v)) });
  }

  clearAll(): void {
    const e = this.e;
    e.state.visuals.forEach((v) => e.timers.cancelKey(`vis:${v.id}`));
    e.timers.cancelKey('vis:shake');
    e.timers.cancelKey('vis:tab');
    e.timers.cancelKey('vis:curtain');
    if (e.state.tabTitle && typeof document !== 'undefined') document.title = e.getBaseTitle();
    e.set({ visuals: [], shake: null, tabTitle: null });
  }

  /** Page-anchored visuals (garland, curtain) leave on route change. */
  onRouteChange(): void {
    this.e.state.visuals.filter((v) => v.type === 'V01').forEach((v) => this.remove(v.id));
    this.pageFlags.clear();
    this.typing = null;
  }

  // ---------------------------------------------------------------- shake and jolt

  shake(ms: number, target = 'page', force = false): boolean {
    const e = this.e;
    if (e.reducedMotion || !(ms > 0)) return false;
    const now = e.now();
    if (!force && now - this.lastShakeAt < HARD.shakeGapMs) return false;
    this.lastShakeAt = now;
    const dur = Math.min(HARD.shakeMaxMs, Math.round(ms));
    const px = e.isMobile() ? HARD.shakeMaxPxMobile : HARD.shakeMaxPx;
    const n = this.shakeN++;
    e.set({ shake: { n, ms: dur, px, target } });
    e.timers.afterKey('vis:shake', dur, () => {
      if (e.state.shake?.n === n) e.set({ shake: null });
    });
    return true;
  }

  jolt(target: string | HTMLElement, ms: number): boolean {
    const e = this.e;
    if (e.reducedMotion || !(ms > 0)) return false;
    const dur = Math.min(HARD.joltMaxMs, Math.round(ms));
    const key = typeof target === 'string' ? target : target.dataset.jolt || 'element';
    const now = e.now();
    if (key === 'plaque' && now - (this.joltAt.get(key) ?? -Infinity) < 2000) return false;
    this.joltAt.set(key, now);
    if (typeof target === 'string') e.sections.signal(`jolt:${target}`, dur);
    else if (typeof target.animate === 'function') {
      target.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-3px)' }, { transform: 'translateX(3px)' }, { transform: 'translateX(0)' }], { duration: dur, easing: 'steps(4)' });
    }
    return true;
  }

  // ---------------------------------------------------------------- direct triggers

  /** V01 Home stuck curtain: jams 60% closed, 3 pulls open it, it opens itself at 5.5 s. */
  curtain(): boolean {
    return !!this.e.select.tryRun('HM-CURTAIN', sysCtx(this.e, 'script', 'curtain'));
  }

  pullCurtain(): void {
    const e = this.e;
    const c = e.state.visuals.find((v) => v.type === 'V01' && v.variant === 'curtain');
    if (!c || c.type !== 'V01') return;
    e.sfx('creak');
    const pulls = c.pulls + 1;
    if (pulls >= 3) {
      this.patch(c.id, { open: 1, pulls } as Partial<VisualView>);
      e.timers.afterKey(`vis:${c.id}`, 600, () => this.remove(c.id));
      return;
    }
    const open = Math.min(1, c.open + 0.15);
    this.patch(c.id, { open, pulls } as Partial<VisualView>);
    e.timers.afterKey('vis:curtain', 300, () => {
      const cur = e.state.visuals.find((v) => v.id === c.id);
      if (cur && cur.type === 'V01' && cur.open < 1) this.patch(c.id, { open: Math.max(0.4, cur.open - 0.05) } as Partial<VisualView>);
    });
  }

  tugGarland(): void {
    const g = this.e.state.visuals.find((v) => v.type === 'V01' && v.variant === 'garland');
    if (!g) return;
    this.e.sfx('rustle');
    this.patch(g.id, { until: this.e.now() + 400 } as Partial<VisualView>);
    this.e.timers.afterKey(`vis:${g.id}`, 400, () => this.remove(g.id));
  }

  pokeTree(): void {
    this.e.elf.say(REACTIONS.tree, { force: true, mood: 'judge' });
    this.treeDance('poke');
  }

  treeDance(reason: 'jealous' | 'ambient' | 'finale' | 'poke' | 'scroll'): boolean {
    return !!this.e.select.tryRun('V05', sysCtx(this.e, 'system', reason));
  }

  /** V04: Santa flies across at the element's height (rest on a CTA, or 3 s of typing). */
  flyby(el: HTMLElement | null, why: 'rest' | 'typing' | 'script', rect?: Rect | null): boolean {
    const r = rect ?? (el ? el.getBoundingClientRect() : null);
    const y = r ? Math.round(('y' in r ? r.y : 0) + ('h' in r ? (r as Rect).h : (r as DOMRect).height) / 2) : Math.round(window.innerHeight * 0.3);
    return !!this.e.select.tryRun('V04', sysCtx(this.e, 'system', `${why}:${y}`));
  }

  warning(kind: keyof typeof WARNINGS): boolean {
    return !!this.e.select.tryRun('V11', sysCtx(this.e, 'system', kind));
  }

  tabTitle(): boolean {
    return !!this.e.select.tryRun('V13', sysCtx(this.e, 'system', 'tab'));
  }

  /** V12: an untouched primary CTA wiggles. */
  jealous(key?: string): boolean {
    return !!this.e.select.tryRun('V12', sysCtx(this.e, 'system', key ?? ''));
  }

  // ---------------------------------------------------------------- input hooks

  onScroll(): void {
    const e = this.e;
    if (!e.started || typeof document === 'undefined') return;
    const now = e.now();
    const y = window.scrollY;
    const dt = now - this.scroll.t;
    if (dt > 0 && dt < 400 && Math.abs(y - this.scroll.y) / dt > 3 && now - this.lastFastLineAt > 60000) {
      this.lastFastLineAt = now;
      e.elf.say(REACTIONS.fastScroll, { force: true, mood: 'shock' });
    }
    this.scroll = { y, t: now };
    // CRITIC 42: the jealous tree also dances on the first scroll past the hero.
    if (e.state.page === 'home' && !this.pageFlags.has('treeScroll') && y > window.innerHeight * 0.6) {
      this.pageFlags.add('treeScroll');
      this.treeDance('scroll');
    }
    const h = document.documentElement.scrollHeight;
    if (!this.pageFlags.has('scroll70') && h > window.innerHeight * 1.2 && (y + window.innerHeight) / h >= 0.7) {
      this.pageFlags.add('scroll70');
      this.warning('scroll');
    }
  }

  onFieldFocus(el: HTMLInputElement | HTMLTextAreaElement): void {
    if (el.closest('[data-chaos-safe]')) return;
    this.typing = null;
    if (this.pageFlags.has('focus')) return;
    this.pageFlags.add('focus');
    this.warning(this.e.state.page === 'wishes' && el instanceof HTMLTextAreaElement ? 'feelings' : 'typing');
  }

  onTyping(el: HTMLInputElement | HTMLTextAreaElement): void {
    if (el.closest('[data-chaos-safe]')) return;
    const now = this.e.now();
    const t = this.typing;
    if (!t || now - t.last > 1500) {
      const r = el.getBoundingClientRect();
      this.typing = { since: now, last: now, rect: { x: r.left, y: r.top, w: r.width, h: r.height }, done: false };
      return;
    }
    t.last = now;
    if (!t.done && now - t.since >= 3000) {
      t.done = true;
      this.flyby(null, 'typing', t.rect);
    }
  }

  // ---------------------------------------------------------------- event definitions

  private defs(): EventDef[] {
    const e = this.e;
    const self = this;
    const def = (d: Partial<EventDef> & Pick<EventDef, 'id' | 'run'>): EventDef => ({
      cls: 'light',
      kind: 'visual',
      gating: false,
      trigger: 'ambient',
      appliesTo: () => true,
      needs: {},
      maxPerSession: 99,
      cooldownMs: 0,
      maxActive: 1,
      durationMs: 3000,
      rage: 0,
      rageLabel: 'Decoration trouble',
      ...d,
    });
    const hold = async (run: ActiveRun, id: number, ms: number): Promise<Outcome> => {
      if (!id) return 'cancelled';
      run.onCleanup(() => self.remove(id));
      await run.wait(ms);
      return 'done';
    };
    const reasonOf = (ctx: Parameters<EventDef['run']>[0]) => (isMI(ctx) ? '' : (ctx.reason ?? ''));
    const room = () => e.state.visuals.length < HARD.maxActiveVisuals;
    return [
      def({
        id: 'V01',
        anchored: true,
        appliesTo: (ctx) => room() && !e.state.visuals.some((v) => v.type === 'V01') && coverables().some((c) => !reasonOf(ctx) || c.key === reasonOf(ctx) || reasonOf(ctx) === 'garland'),
        maxPerSession: 8,
        cooldownMs: 30000,
        durationMs: 3500,
        run: (ctx, run) => {
          const want = reasonOf(ctx);
          const list = coverables();
          const t = list.find((c) => c.key === want) ?? pick(list);
          if (!t) return Promise.resolve('cancelled');
          e.sfx('rustle');
          return hold(run as ActiveRun, self.add({ type: 'V01', variant: 'garland', target: t.key, rect: t.rect, until: e.now() + 3500, open: 1, pulls: 0 }, 3500), 3500);
        },
      }),
      def({
        id: 'HM-CURTAIN',
        anchored: true,
        appliesTo: () => room() && e.state.page === 'home' && !e.state.visuals.some((v) => v.type === 'V01'),
        maxPerSession: 2,
        durationMs: 5500,
        run: async (ctx, run) => {
          // The opening jams it until t = 5.5 s (4.6 s); a repeat visit jams it for at most 5.5 s.
          const ms = Math.min(5500, Number(reasonOf(ctx).split(':')[1]) || 5500);
          const id = self.add({ type: 'V01', variant: 'curtain', target: 'home:curtain', rect: null, until: e.now() + ms, open: 0.4, pulls: 0 }, ms + 400);
          if (!id) return 'cancelled';
          e.sfx('clunk');
          (run as ActiveRun).onCleanup(() => self.remove(id));
          await (run as ActiveRun).wait(ms);
          const cur = e.state.visuals.find((v) => v.id === id);
          if (cur && cur.type === 'V01' && cur.open < 1) {
            e.sfx('creak');
            self.patch(id, { open: 1 } as Partial<VisualView>);
            await (run as ActiveRun).wait(300);
          }
          return 'done';
        },
      }),
      def({
        id: 'V03',
        appliesTo: () => room() && finePointer(),
        needs: { motion: true },
        maxPerSession: 5,
        cooldownMs: 60000,
        durationMs: 4000,
        run: (_c, run) => hold(run as ActiveRun, self.add({ type: 'V03', until: e.now() + 4000 }, 4000), 4000),
      }),
      def({
        id: 'V04',
        appliesTo: () => room(),
        maxPerSession: 6,
        cooldownMs: 45000,
        durationMs: 3200,
        run: (ctx, run) => {
          const y = Number(reasonOf(ctx).split(':')[1]) || Math.round(window.innerHeight * 0.3);
          const ms = e.reducedMotion ? 2000 : 3200;
          e.sfx('whoosh');
          return hold(run as ActiveRun, self.add({ type: 'V04', until: e.now() + ms, y, drop: random() < 0.15, stamp: e.reducedMotion, context: e.state.page === 'home' ? 'home' : 'page' }, ms), ms);
        },
      }),
      def({
        id: 'V05',
        appliesTo: () => room() && (e.state.page === 'home' || e.state.page === 'finale'),
        cooldownMs: 20000,
        maxPerSession: 99,
        durationMs: 1600,
        run: (ctx, run) => {
          const r = reasonOf(ctx);
          const reason = (['jealous', 'ambient', 'finale', 'poke', 'scroll'].includes(r) ? r : 'ambient') as 'jealous';
          return hold(run as ActiveRun, self.add({ type: 'V05', until: e.now() + 1600, reason }, 1600), 1600);
        },
      }),
      def({
        id: 'V11',
        appliesTo: () => room(),
        maxPerSession: 4,
        cooldownMs: 45000,
        durationMs: 2500,
        trigger: 'both',
        run: (ctx, run) => {
          const k = reasonOf(ctx) as keyof typeof WARNINGS;
          const text = WARNINGS[k] ?? WARNINGS.typing;
          return hold(run as ActiveRun, self.add({ type: 'V11', until: e.now() + 2500, text }, 2500), 2500);
        },
      }),
      def({
        id: 'V12',
        kind: 'button',
        appliesTo: (ctx) => !!self.jealousTarget(reasonOf(ctx)),
        maxPerSession: 6,
        cooldownMs: 20000,
        durationMs: 800,
        run: async (ctx, run) => {
          const key = self.jealousTarget(reasonOf(ctx));
          if (!key) return 'cancelled';
          e.buttons.jealous(key, JEALOUS_LABEL);
          await (run as ActiveRun).wait(800);
          return 'done';
        },
      }),
      def({
        id: 'V13',
        maxPerSession: 6,
        cooldownMs: 20000,
        durationMs: 3000,
        rage: -1,
        run: async (_c, run) => {
          const text = pickFresh(TAB_TITLES);
          e.set({ tabTitle: text });
          if (typeof document !== 'undefined') document.title = text;
          (run as ActiveRun).onCleanup(() => {
            if (e.state.tabTitle === text) {
              e.set({ tabTitle: null });
              document.title = e.getBaseTitle() || BASE_TITLE;
            }
          });
          await (run as ActiveRun).wait(3000);
          return 'done';
        },
      }),
      def({
        id: 'V14',
        appliesTo: () => room(),
        minTier: 2,
        maxPerSession: 3,
        cooldownMs: 60000,
        durationMs: 6000,
        run: (_c, run) => hold(run as ActiveRun, self.add({ type: 'V14', until: e.now() + 6000 }, 6000), 6000),
      }),
    ];
  }

  /** A mounted, visible, untouched primary CTA (or the named key). */
  private jealousTarget(want: string): string | null {
    const e = this.e;
    if (typeof document === 'undefined') return null;
    const keys = want ? [want] : e.buttons.mounted().filter((m) => m.key === SHOWCASE_KEY || m.essential).map((m) => m.key);
    for (const key of keys) {
      if (key === SHOWCASE_KEY && e.session.flags.heroLadderDone) continue;
      if (e.buttons.runs.has(key) || e.buttons.isBusy(key)) continue;
      const el = document.querySelector<HTMLElement>(`[data-troll-key="${CSS.escape(key)}"]`);
      if (!el) {
        if (want) return key;
        continue;
      }
      const r = el.getBoundingClientRect();
      if (r.width > 0 && r.bottom > 0 && r.top < window.innerHeight) return key;
    }
    return null;
  }
}

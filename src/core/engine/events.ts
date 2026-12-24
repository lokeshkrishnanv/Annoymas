import { REACTIONS } from '../../data/copy/elf';
import { LOADERS, PRESS_HEADER, PRESS_TASKS, STOP_THE_PRESS } from '../../data/copy/loaders';
import {
  ACTION_PAIRS,
  BROADSIDE_BY_ORDER,
  BROADSIDES,
  COMPLAINT_HEADER,
  COOKIE_TIN,
  COVER_NOTE,
  COVER_SIGNS,
  EXES,
  FAKE_ACHIEVEMENTS,
  FOLLOW_UP_AT_99,
  FOLLOW_UP_SCRIBBLE,
  FOLLOW_UP_TAPES,
  INTERMISSION_LABELS,
  INTERMISSIONS,
  MEDAL_HEADER,
  MEMO_BODIES,
  MEMO_HEADER,
  MEMO_TITLES,
  PAIR_BODIES,
  PAIR_LEFT_ALONE,
  PAIR_TITLES,
  PERMISSION,
  RATE_CARD,
  TAPES,
  TIN_MEDAL_ENGRAVING,
  VICTORY_FORM,
  WHY_CARD,
} from '../../data/copy/popups';
import { pick, pickFresh, random } from '../random';
import { tierRow } from './config';
import type { Engine } from './engine';
import { isMI, type ActiveRun } from './select';
import type { AmbientCtx, EventCtx, EventDef, MemoBody, MIContext, Outcome, Popup, PopupAction, PopupBody, Rect, SpawnOptions } from './types';
import { buttonClass } from './buttons';

/*
 * The built-in popup catalogue (10.6 P01 to P17, the V06 tape), the elf heckle E01, the V09 wobble
 * and the V02 peek. Every event spawns through the popup ledger and resolves when its popup leaves.
 */

const pairActions = (): PopupAction[] => {
  const p = pick(ACTION_PAIRS);
  return [
    { label: p.a, value: 'a', tone: 'primary' },
    { label: p.b, value: 'b', tone: 'secondary' },
  ];
};

export function memoBody(): MemoBody {
  return { kind: 'memo', header: MEMO_HEADER, title: pickFresh(MEMO_TITLES), body: pickFresh(MEMO_BODIES), actions: pairActions(), pair: null };
}

export function broadsideBody(dramatic: boolean): PopupBody {
  const b = pickFresh(BROADSIDES);
  return { kind: 'broadside', title: b.title, body: b.body, byOrder: BROADSIDE_BY_ORDER, actions: [{ label: b.action, value: 'ok', tone: 'primary' }], dramatic };
}

export function tinBody(): PopupBody {
  return {
    kind: 'tin',
    title: COOKIE_TIN.title,
    body: COOKIE_TIN.body,
    fineprint: '',
    storageLink: COOKIE_TIN.storageLink,
    actions: [
      { label: COOKIE_TIN.accept, value: 'accept', tone: 'primary' },
      { label: COOKIE_TIN.acceptSadly, value: 'sadly', tone: 'secondary' },
    ],
    swapped: false,
    chip: false,
  };
}

/** Viewport-visible [data-chaos-coverable] elements (at most 25% of the viewport each). */
export function coverables(exclude?: HTMLElement | null): { key: string; rect: Rect }[] {
  if (typeof document === 'undefined') return [];
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  return [...document.querySelectorAll<HTMLElement>('[data-chaos-coverable]')]
    .filter((el) => !exclude || (el !== exclude && !el.contains(exclude)))
    .map((el) => ({ el, r: el.getBoundingClientRect() }))
    .filter(({ r }) => r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < vh && r.right > 0 && r.left < vw && r.width * r.height <= vw * vh * 0.25)
    .map(({ el, r }) => ({ key: el.dataset.chaosCoverable || 'coverable', rect: { x: r.left, y: r.top, w: r.width, h: r.height } }));
}

export function registerPopupEvents(e: Engine, fineprint: string): void {
  type Spec = Partial<EventDef> & Pick<EventDef, 'id' | 'cls' | 'run'>;
  const def = (d: Spec): EventDef => ({
    kind: 'popup',
    gating: false,
    trigger: 'ambient',
    appliesTo: () => true,
    needs: { popupSlots: 1, seqRoom: 1 },
    maxPerSession: 99,
    cooldownMs: 0,
    maxActive: 1,
    durationMs: 5000,
    rage: 0,
    ...d,
  });
  const sourceOf = (ctx: EventCtx): SpawnOptions['source'] => (isMI(ctx) ? 'mi' : ctx.trigger === 'follow-up' ? 'follow-up' : ctx.trigger === 'script' ? 'script' : 'ambient');
  /** Spawn and resolve when the popup leaves ('dismissed'), or 'cancelled' when it cannot show. */
  const show = (ctx: EventCtx, id: string, body: PopupBody, opts: SpawnOptions = {}): Promise<Outcome> =>
    new Promise((resolve) => {
      const pid = e.popups.spawn(body, {
        source: sourceOf(ctx),
        eventId: id,
        depth: !isMI(ctx) && ctx.trigger === 'follow-up' ? 1 : 0,
        ...opts,
        onResolve: (r) => resolve(r.by === 'system' ? 'cancelled' : 'dismissed'),
      });
      if (pid < 0) resolve('cancelled');
    });
  const ctaMI = (ctx: EventCtx) => isMI(ctx) && (ctx.kind === 'cta' || ctx.kind === 'submit') && !['claim', 'nav'].includes(buttonClass(ctx));
  const followUp = (ctx: EventCtx) => !isMI(ctx) && ctx.trigger === 'follow-up';
  const never = () => false;
  const tier = () => e.tier();
  const clingy = () => random() < tierRow(tier()).clingy;
  let pairN = 1;

  e.select.register([
    def({
      id: 'P01',
      cls: 'medium',
      trigger: 'mi',
      appliesTo: ctaMI,
      needs: { popupSlots: 1, centreSlots: 1, seqRoom: 1 },
      maxPerSession: 12,
      cooldownMs: 20000,
      maxActive: 2,
      durationMs: 9000,
      run: async (ctx, run) => {
        if (!(await (run as ActiveRun).wait(250))) return 'cancelled';
        const t = tier();
        const big = t !== 'P' && t >= 2 && random() < (t >= 4 ? 0.4 : 0.3) && e.select.canRun('P13');
        if (big) {
          e.session.eventCounts.P13 = (e.session.eventCounts.P13 ?? 0) + 1;
          return show(ctx, 'P01', broadsideBody(true), { autoMs: 10000 });
        }
        return show(ctx, 'P01', memoBody(), { clingy: clingy() });
      },
    }),
    def({
      id: 'P02',
      cls: 'light',
      appliesTo: followUp,
      durationMs: 4800,
      run: (ctx) => {
        const at99 = !isMI(ctx) && ctx.reason === 'at99';
        if (!at99 && random() < 0.3) return show(ctx, 'P02', { kind: 'scribble', text: FOLLOW_UP_SCRIBBLE, corner: 'br', ink: 'red' }, { autoMs: 3800 });
        return show(ctx, 'P02', { kind: 'tape', text: at99 ? FOLLOW_UP_AT_99 : pickFresh(FOLLOW_UP_TAPES), tone: 'follow-up' }, { autoMs: 4800 });
      },
    }),
    def({
      id: 'P03',
      cls: 'medium',
      trigger: 'both',
      minTier: 2,
      needs: { popupSlots: 2, centreSlots: 2, seqRoom: 2 },
      appliesTo: (ctx) => !isMI(ctx) || ctaMI(ctx),
      maxPerSession: 6,
      cooldownMs: 60000,
      durationMs: 12000,
      run: (ctx, run) => pair(ctx, run as ActiveRun),
    }),
    def({ id: 'P04', cls: 'light', appliesTo: never, maxPerSession: 8, cooldownMs: 30000, durationMs: 4800, run: () => Promise.resolve('done') }),
    def({
      id: 'P05',
      cls: 'medium',
      appliesTo: never,
      needs: { popupSlots: 1, centreSlots: 1, seqRoom: 1 },
      durationMs: 10000,
      run: (ctx) =>
        show(ctx, 'P05', {
          kind: 'form',
          formNo: VICTORY_FORM.formNo,
          agency: VICTORY_FORM.agency,
          question: VICTORY_FORM.question,
          actions: [
            { label: VICTORY_FORM.actions.a, value: 'a', tone: 'primary' },
            { label: VICTORY_FORM.actions.b, value: 'b', tone: 'secondary' },
          ],
          sheets: null,
          verdict: null,
          honest: false,
        }, { autoMs: 10000 }),
    }),
    def({
      id: 'P06',
      cls: 'medium',
      gating: true,
      trigger: 'mi',
      needs: { popupSlots: 1, centreSlots: 1, seqRoom: 1 },
      appliesTo: (ctx) => ctaMI(ctx) && isMI(ctx) && e.now() - e.select.lastUsed('P06', ctx.key) >= 60000,
      maxPerSession: 10,
      durationMs: 30000,
      maxActive: 1,
      run: async (ctx) => ((await e.seq.unnecessaryConfirm((ctx as MIContext).question ?? null, ctx as MIContext)) ? 'done' : 'cancelled'),
    }),
    def({ id: 'P07', cls: 'medium', appliesTo: never, needs: { popupSlots: 1, centreSlots: 1, seqRoom: 1 }, maxPerSession: 5, durationMs: 12000, run: () => Promise.resolve('done') }),
    def({
      id: 'P08',
      cls: 'medium',
      minTier: 2,
      needs: { popupSlots: 1, centreSlots: 1, seqRoom: 1 },
      maxPerSession: 4,
      cooldownMs: 90000,
      durationMs: 15000,
      run: (ctx) => {
        const x = pickFresh(EXES);
        return show(ctx, 'P08', {
          kind: 'exe',
          bar: x.bar,
          headline: x.headline,
          body: x.body,
          lines: [],
          actions: [
            { label: x.actions.a, value: 'a', tone: 'primary' },
            { label: x.actions.b, value: 'b', tone: 'secondary' },
          ],
          exeStage: null,
          progressId: null,
          wanted: null,
        }, { autoMs: 15000 });
      },
    }),
    def({
      id: 'P09',
      cls: 'heavy',
      maxPerSession: 4,
      cooldownMs: 90000,
      durationMs: [13000, 16500],
      needs: { popupSlots: 1, seqRoom: 1 },
      rageLabel: 'Fake loading screen',
      run: (ctx, run) => pressJam(ctx, run as ActiveRun),
    }),
    def({
      id: 'P10',
      cls: 'light',
      appliesTo: followUp,
      maxPerSession: 4,
      cooldownMs: 120000,
      durationMs: 10000,
      needs: { popupSlots: 1, centreSlots: 1, seqRoom: 1 },
      run: (ctx) => complaint(ctx, 'rating'),
    }),
    def({
      id: 'P11',
      cls: 'medium',
      appliesTo: followUp,
      maxPerSession: 3,
      cooldownMs: 180000,
      durationMs: 15000,
      needs: { popupSlots: 1, centreSlots: 1, seqRoom: 1 },
      run: (ctx) => complaint(ctx, 'why'),
    }),
    def({
      id: 'P12',
      cls: 'medium',
      trigger: 'both',
      anchored: true,
      appliesTo: (ctx) => coverables(isMI(ctx) ? ctx.el : null).length > 0,
      maxPerSession: 6,
      cooldownMs: 40000,
      durationMs: 4000,
      run: (ctx) => {
        const list = coverables(isMI(ctx) ? ctx.el : null);
        const t = pick(list);
        if (!t) return Promise.resolve('cancelled');
        return show(ctx, 'P12', { kind: 'cover', sign: pick(COVER_SIGNS), note: COVER_NOTE, target: t }, { autoMs: 4000, anchored: true });
      },
    }),
    def({
      id: 'P13',
      cls: 'medium',
      minTier: 2,
      needs: { popupSlots: 1, centreSlots: 1, seqRoom: 1 },
      maxPerSession: 4,
      cooldownMs: 120000,
      durationMs: 10900,
      run: (ctx) => show(ctx, 'P13', broadsideBody(true), { autoMs: 10900 }),
    }),
    def({
      id: 'P14',
      cls: 'medium',
      appliesTo: () => !e.state.cookieNoticeDismissed,
      needs: {},
      maxPerSession: 1,
      durationMs: 60000,
      rage: -1,
      run: (ctx) => show(ctx, 'P14', { ...tinBody(), fineprint } as PopupBody, { legal: true, autoMs: null }),
    }),
    def({
      id: 'P15',
      cls: 'light',
      maxPerSession: 3,
      cooldownMs: 120000,
      durationMs: 10000,
      appliesTo: () => e.popups.slotAvailable('under-head'),
      run: (ctx) =>
        new Promise<Outcome>((resolve) => {
          const id = e.popups.spawn(
            { kind: 'permission', lead: PERMISSION.lead, request: pickFresh(PERMISSION.requests), allow: PERMISSION.allow, block: PERMISSION.block, fineprint: PERMISSION.fineprint, swapped: false },
            {
              source: sourceOf(ctx),
              eventId: 'P15',
              autoMs: 10000,
              onResolve: (r) => {
                if (r.value === 'allow') e.elf.say(REACTIONS.permissionAllow, { mood: 'smug' });
                if (r.value === 'block') e.elf.say(REACTIONS.permissionBlock, { mood: 'snicker' });
                resolve(r.by === 'system' ? 'cancelled' : 'dismissed');
              },
            },
          );
          if (id < 0) resolve('cancelled');
        }),
    }),
    def({
      id: 'P16',
      cls: 'heavy',
      minTier: 3,
      maxPerSession: 2,
      cooldownMs: 180000,
      durationMs: 5200,
      appliesTo: () => e.state.popups.every((p) => p.essential || p.legal) && e.popups.slotAvailable('full'),
      run: (ctx) => {
        const c = pickFresh(INTERMISSIONS);
        return show(ctx, 'P16', { kind: 'intermission', card: INTERMISSION_LABELS.card, title: c.title, body: c.body, countdownFrom: 5, skip: INTERMISSION_LABELS.skip }, { autoMs: 5200 });
      },
    }),
    def({
      id: 'P17',
      cls: 'light',
      trigger: 'both',
      appliesTo: (ctx) => !isMI(ctx) || buttonClass(ctx) !== 'claim',
      maxPerSession: 6,
      cooldownMs: 60000,
      durationMs: 5000,
      run: (ctx) => {
        const m = pickFresh(FAKE_ACHIEVEMENTS);
        return show(ctx, 'P17', { kind: 'medal', header: MEDAL_HEADER, title: m.title, body: `${m.body} ${TIN_MEDAL_ENGRAVING}.`, medal: 'participation', fake: true, achievementId: null }, { autoMs: 5000 });
      },
    }),
    def({
      id: 'V06',
      cls: 'light',
      cooldownMs: 15000,
      durationMs: 4800,
      rageLabel: 'Popup',
      run: (ctx) => show(ctx, 'V06', { kind: 'tape', text: pickFresh(TAPES), tone: 'telegraph' }, { autoMs: 4800 }),
    }),
    def({
      id: 'E01',
      cls: 'light',
      kind: 'elf',
      trigger: 'both',
      needs: { elfFree: true },
      maxActive: 1,
      maxPerSession: 9999,
      durationMs: 3400,
      rageLabel: 'Elf interruption',
      run: async () => (e.elf.heckle() ? 'done' : 'cancelled'),
    }),
    def({
      id: 'V02',
      cls: 'light',
      kind: 'elf',
      needs: {},
      appliesTo: () => e.elf.hasPerch(),
      maxPerSession: 12,
      cooldownMs: 15000,
      durationMs: 2200,
      rageLabel: 'Elf interruption',
      run: async (_ctx, run) => {
        if (!e.elf.peek()) return 'cancelled';
        await (run as ActiveRun).wait(2200);
        return 'done';
      },
    }),
    def({
      id: 'V09',
      cls: 'light',
      kind: 'visual',
      trigger: 'mi',
      needs: { motion: true },
      appliesTo: (ctx) => isMI(ctx),
      maxPerSession: 9999,
      cooldownMs: 3000,
      maxActive: 2,
      durationMs: 280,
      rageLabel: 'Decoration trouble',
      run: async (ctx, run) => {
        e.buttons.wobble((ctx as MIContext).key);
        await (run as ActiveRun).wait(280);
        return 'done';
      },
    }),
  ]);

  async function pair(ctx: EventCtx, run: ActiveRun): Promise<Outcome> {
    const n = pairN++;
    const ids: number[] = [];
    let left = 2;
    return new Promise<Outcome>((resolve) => {
      const done = () => {
        left--;
        if (left === 1) {
          const other = ids.find((id) => e.popups.get(id));
          if (other) e.popups.update(other, { body: PAIR_LEFT_ALONE } as Partial<Popup>);
        }
        if (left <= 0) resolve('dismissed');
      };
      const spawnOne = (index: 0 | 1): boolean => {
        const id = e.popups.spawn(
          { kind: 'memo', header: MEMO_HEADER, title: PAIR_TITLES[index], body: PAIR_BODIES[index], actions: pairActions(), pair: { id: n, index } },
          { source: sourceOf(ctx), eventId: 'P03', autoMs: 12000, skipGap: index === 1, onResolve: done },
        );
        if (id > 0) ids.push(id);
        return id > 0;
      };
      if (!spawnOne(0)) {
        resolve('cancelled');
        return;
      }
      run.after(220, () => {
        if (!spawnOne(1)) done();
      });
    });
  }

  async function pressJam(ctx: EventCtx, run: ActiveRun): Promise<Outcome> {
    const L = LOADERS.L10;
    const task = pickFresh(PRESS_TASKS);
    const job = e.progressSys.start({ id: 'L10', surface: 'popup', title: task, climbLines: L.climbLines, hangLines: L.hangLines, result: L.result });
    return new Promise<Outcome>((resolve) => {
      const id = e.popups.spawn(
        { kind: 'press', header: PRESS_HEADER, title: task, task, progressId: job.id, stopLabel: STOP_THE_PRESS },
        {
          source: sourceOf(ctx),
          eventId: 'P09',
          autoMs: null,
          onResolve: (r) => {
            e.progressSys.cancel(job.id);
            resolve(r.by === 'system' ? 'cancelled' : 'dismissed');
          },
        },
        { onAct: (_p, v) => (v === 'stop' ? (e.popups.remove(id, { value: 'stop', by: 'action' }, { followUp: true }), true) : false) },
      );
      if (id < 0) {
        e.progressSys.cancel(job.id);
        resolve('cancelled');
        return;
      }
      run.onCleanup(() => e.progressSys.cancel(job.id));
      void job.done.then((o) => {
        if (o === 'done' && e.popups.get(id)) e.popups.remove(id, { value: null, by: 'auto' });
      });
    });
  }

  function complaint(ctx: EventCtx, mode: 'rating' | 'why'): Promise<Outcome> {
    const options: PopupAction[] =
      mode === 'rating' ? ['1', '2', '3', '4', '5'].map((v) => ({ label: v, value: v })) : WHY_CARD.options.map((o) => ({ label: o.label, value: o.value }));
    return new Promise<Outcome>((resolve) => {
      const id = e.popups.spawn(
        { kind: 'complaint', header: COMPLAINT_HEADER, mode, question: mode === 'rating' ? RATE_CARD.question : WHY_CARD.question, options, swaps: 0, reply: null },
        { source: sourceOf(ctx), eventId: mode === 'rating' ? 'P10' : 'P11', depth: 1, autoMs: mode === 'rating' ? 10000 : 15000, onResolve: (r) => resolve(r.by === 'system' ? 'cancelled' : 'dismissed') },
        {
          onAct: (p, v) => {
            if (p.kind !== 'complaint' || p.reply) return true;
            const reply = mode === 'rating' ? (v === '1' ? RATE_CARD.oneBauble : RATE_CARD.reply) : (WHY_CARD.options.find((o) => o.value === v)?.reply ?? RATE_CARD.reply);
            e.popups.update(id, { reply, busy: true } as Partial<Popup>);
            e.popups.setAuto(id, 1800);
            return true;
          },
        },
      );
      if (id < 0) resolve('cancelled');
    });
  }
}

/** A context for engine-initiated runs. */
export function sysCtx(e: Engine, trigger: AmbientCtx['trigger'], reason = ''): AmbientCtx {
  return { trigger, section: e.state.page, reason };
}


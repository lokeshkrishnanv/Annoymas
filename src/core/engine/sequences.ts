import { RAGE_REASONS } from '../../data/copy/common';
import { LOADERS } from '../../data/copy/loaders';
import { BREAKUP, CALLING_CARD, CASCADE, CHRISTMAS_EXE, FORM_AGENCY, FORMS, MEDAL_HEADER, NIGHTMARE, OUTCOME_TAPES, UNNECESSARY_FORM_NO } from '../../data/copy/popups';
import { pickFresh, random } from '../random';
import { RAGE, tierRow } from './config';
import type { Engine } from './engine';
import { memoBody, sysCtx } from './events';
import type { ActiveRun } from './select';
import { followUpChance } from './tiers';
import type { EventDef, FormSheet, MIContext, Outcome, Popup, PopupBody, PopupResult, SeqId } from './types';

/*
 * The five named sequences (10.8 and CRITIC 9, 26, 37): each step is a state change on the same popup id
 * (S5 is three baubles). Chains reserve their full length up front, one chain at a time, Escape ends a whole
 * chain with no follow-up, and the normal 4 to 6 s cooldown follows. Also: follow-up precedence and P06.
 */

export class Sequences {
  private s4: { id: number; step: 1 | 2 | 3 } | null = null;

  constructor(private e: Engine) {
    const seq = (id: SeqId, cls: EventDef['cls'], max: number, cooldownMs: number): EventDef => ({
      id,
      cls,
      kind: 'sequence',
      gating: id === 'S2',
      trigger: 'ambient',
      appliesTo: () => false,
      needs: {},
      maxPerSession: max,
      cooldownMs,
      maxActive: 1,
      durationMs: 20000,
      rage: RAGE.sequenceFirst,
      rageLabel: RAGE_REASONS.sequence,
      run: () => Promise.resolve('done'),
    });
    e.select.register([seq('S1', 'heavy', 2, 120000), seq('S2', 'heavy', 1, 0), seq('S3', 'heavy', 2, 120000), seq('S4', 'medium', 2, 0), seq('S5', 'medium', 3, 180000)]);
  }

  private later(): void {
    this.e.rageSys.add(RAGE.sequenceLater, RAGE_REASONS.sequence);
  }

  private def(id: SeqId): EventDef {
    return this.e.select.def(id) as EventDef;
  }

  // ---------------------------------------------------------------- follow-ups (CRITIC 37)

  /** One winner per user dismissal, in order: (S1 at close time), P11, S5, P10, P02. */
  followUp(p: Popup, result: PopupResult): void {
    const e = this.e;
    if (p.depth > 0 || p.chain || e.quiet() || result.by === 'escape') return;
    const ctx = sysCtx(e, 'follow-up', p.kind === 'press' && e.state.progress[(p as Popup & { progressId: string }).progressId]?.phase === 'hang' ? 'at99' : '');
    e.after(
      350,
      () => {
        if (e.popups.recentDismissals() >= 4 && e.select.tryRun('P11', ctx)) return;
        const tier = e.tier();
        const cascade = tierRow(tier).cascade + (e.state.rageLevel >= 2 ? 0.1 : 0);
        if (random() < cascade && this.startS5()) return;
        if (random() < followUpChance(tier, e.state.settings.chaos)) {
          if (random() < 0.4 && e.select.tryRun('P10', ctx)) return;
          void e.select.tryRun('P02', ctx);
        }
      },
      'followup',
    );
  }

  // ---------------------------------------------------------------- P06 / B07

  /** Unnecessary confirm: Yes proceeds, No cancels (respect tape), X, Escape or removal proceed (fine tape). */
  unnecessaryConfirm(opts: { question: string; yes?: string; no?: string } | null, ctx: MIContext | null): Promise<boolean> {
    const e = this.e;
    let q = opts;
    if (!q) {
      const f = pickFresh(FORMS);
      q = { question: f.question, yes: f.actions.a, no: f.actions.b };
    }
    const yes = q.yes ?? 'YES';
    const no = q.no ?? 'NO';
    const noIsYes = /YES/.test(no) && !/^NO/.test(no);
    return new Promise<boolean>((resolve) => {
      const id = e.popups.spawn(
        {
          kind: 'form',
          formNo: UNNECESSARY_FORM_NO,
          agency: FORM_AGENCY,
          question: q.question,
          actions: [
            { label: yes, value: 'yes', tone: 'primary' },
            { label: no, value: noIsYes ? 'yes2' : 'no', tone: 'secondary' },
          ],
          sheets: null,
          verdict: null,
          honest: false,
        },
        {
          source: ctx ? 'mi' : 'room',
          eventId: 'P06',
          autoMs: null,
          onResolve: (r) => {
            if (r.value === 'yes' || r.value === 'yes2') resolve(true);
            else if (r.value === 'no') {
              e.popups.outcomeTape(OUTCOME_TAPES.respect);
              resolve(false);
            } else {
              if (r.by !== 'system') e.popups.outcomeTape(OUTCOME_TAPES.fine);
              resolve(true);
            }
          },
        },
      );
      if (id < 0) resolve(true);
    });
  }

  // ---------------------------------------------------------------- S1 the breakup

  /** X on a clingy memo or tag: the popup turns into the love letter (3 steps, same id). */
  tryBreakup(p: Popup): boolean {
    const e = this.e;
    if (!e.select.canRun('S1') || !e.popups.reserveChain('S1', 3, { skipGap: true })) return false;
    void e.select.runEvent(this.def('S1'), sysCtx(e, 'system', 'clingy X'), (run) => this.breakup(p.id, run));
    return true;
  }

  private breakup(id: number, run: ActiveRun): Promise<Outcome> {
    const e = this.e;
    const P = e.popups;
    return new Promise<Outcome>((resolve) => {
      let step = 0;
      let completed = false;
      P.setAuto(id, null);
      P.update(id, { busy: true, clingy: false, stage: 1 });
      const show = (s: 1 | 2 | 3) => {
        step = s;
        P.chainStep(s);
        const c = s === 1 ? BREAKUP.step1 : s === 2 ? BREAKUP.step2 : BREAKUP.step3;
        P.update(id, {
          kind: 'love',
          step: s,
          shout: s === 1 ? BREAKUP.step1.shout : null,
          title: s === 1 ? BREAKUP.step1.line : (c as typeof BREAKUP.step2).title,
          body: s === 1 ? null : (c as typeof BREAKUP.step2).body,
          button: c.button,
          frozen: s >= 2,
          slip: s === 3,
          falling: false,
          busy: false,
          stage: s,
          chain: { seq: 'S1', step: s, length: 3 },
        } as Partial<Popup>);
        if (s > 1) this.later();
        // CRITIC A6: an ignored chain still ends (the letter falls away after 15 s per step).
        P.setAuto(id, 15000);
      };
      run.after(300, () => show(1));
      const next = (): boolean => {
        const cur = P.get(id);
        if (!cur || cur.busy || step === 0) return true;
        P.update(id, { busy: true });
        if (step < 3) run.after(350, () => show((step + 1) as 2 | 3));
        else {
          completed = true;
          P.update(id, { falling: true } as Partial<Popup>);
          run.after(400, () => P.remove(id, { value: 'goodbye', by: 'action' }));
        }
        return true;
      };
      P.setHandler(id, { onClose: next, onAct: () => next() });
      P.watch(id, () => {
        P.endChain();
        if (completed) e.after(600, () => e.elf.say(BREAKUP.tinsel, { force: true, mood: 'sulk' }), 'S1:after');
        resolve('done');
      });
    });
  }

  // ---------------------------------------------------------------- S2 the confirmation nightmare

  canNightmare(): boolean {
    const p = this.e.popups;
    return this.e.select.canRun('S2') && p.onScreen() <= 1 && p.canInterrupt(5, { skipGap: true }) && p.freeCentre() >= 1;
  }

  /** Gates the triggering action. Resolves 'done' when the action may proceed. */
  nightmare(ctx: MIContext | null): Promise<Outcome> {
    const e = this.e;
    const P = e.popups;
    if (!P.reserveChain('S2', 5, { skipGap: true })) return Promise.resolve('done');
    const copies = NIGHTMARE.copies;
    const sheet = (i: number): FormSheet => {
      const c = copies[i] as (typeof copies)[2];
      return { label: c.label, paper: c.paper, question: c.question, yes: c.yes, no: c.no, signature: c.signature, stampBox: c.stampBox };
    };
    const actionsFor = (i: number) => [
      { label: copies[i].yes, value: 'yes', tone: 'primary' as const },
      { label: copies[i].no, value: 'no', tone: 'secondary' as const },
    ];
    return new Promise<Outcome>((resolve) => {
      let i = 0;
      let settled = false;
      const end = (o: Outcome, tape: string | null) => {
        if (settled) return;
        settled = true;
        if (tape) P.outcomeTape(tape);
        P.endChain();
        resolve(o);
      };
      const id = P.spawn(
        { kind: 'form', formNo: NIGHTMARE.formNo, agency: NIGHTMARE.agency, question: copies[0].question, actions: actionsFor(0), sheets: [sheet(0)], verdict: null, honest: false },
        {
          source: 'sequence',
          eventId: 'S2',
          autoMs: null,
          skipGap: true,
          chain: { seq: 'S2', step: 1, length: 5 },
          onResolve: (r) => {
            if (r.by === 'action') return;
            end('done', r.by === 'system' ? null : OUTCOME_TAPES.fine);
          },
        },
        {
          onAct: (p, v) => {
            if (p.busy) return true;
            if (v === 'no' || v === 'accept') {
              P.remove(id, { value: v, by: 'action' });
              end('cancelled', OUTCOME_TAPES.respect);
              return true;
            }
            if (v === 'mrs') {
              P.remove(id, { value: v, by: 'action' });
              end('done', OUTCOME_TAPES.mrsClaus);
              return true;
            }
            if (v !== 'yes') return true;
            P.update(id, { busy: true });
            this.later();
            if (i < 2) {
              i++;
              const k = i;
              e.after(300, () => {
                const cur = P.get(id);
                if (!cur || cur.kind !== 'form') return;
                P.update(id, { busy: false, question: copies[k].question, actions: actionsFor(k), sheets: [...(cur.sheets ?? []), sheet(k)], chain: { seq: 'S2', step: k + 1, length: 5 }, stage: k } as Partial<Popup>);
                P.chainStep(k + 1);
              }, 'S2:step');
            } else {
              e.after(400, () => {
                const L = NIGHTMARE.letter;
                P.update(id, {
                  busy: false,
                  actions: [],
                  verdict: {
                    letterhead: L.letterhead,
                    stamp: L.stamp,
                    body: L.body,
                    signature: L.signature,
                    actions: [
                      { label: L.mrsClaus, value: 'mrs', tone: 'primary' },
                      { label: L.accept, value: 'accept', tone: 'secondary' },
                    ],
                  },
                  chain: { seq: 'S2', step: 4, length: 5 },
                  stage: 3,
                } as Partial<Popup>);
                P.chainStep(4);
                e.sfx('thunk');
              }, 'S2:verdict');
            }
            return true;
          },
        },
      );
      if (id < 0) end('done', null);
      void ctx;
    });
  }

  // ---------------------------------------------------------------- S3 CHRISTMAS.EXE

  tryS3(reason: string): boolean {
    const e = this.e;
    if (e.quiet() || e.state.game.active || !e.select.canRun('S3') || e.popups.freeCentre() < 1) return false;
    if (!e.popups.reserveChain('S3', 2, { skipGap: true })) return false;
    void e.select.runEvent(this.def('S3'), sysCtx(e, 'system', reason), (run) => this.exe(run));
    return true;
  }

  private exe(run: ActiveRun): Promise<Outcome> {
    const e = this.e;
    const P = e.popups;
    const X = CHRISTMAS_EXE;
    return new Promise<Outcome>((resolve) => {
      let job: string | null = null;
      let blamed = false;
      const id = P.spawn(
        {
          kind: 'exe',
          bar: X.bar,
          headline: X.headline,
          body: X.reason,
          lines: [...X.lines],
          actions: [
            { label: X.retry, value: 'retry', tone: 'primary' },
            { label: X.blame, value: 'blame', tone: 'secondary' },
          ],
          exeStage: 'error',
          progressId: null,
          wanted: null,
        },
        {
          source: 'sequence',
          eventId: 'S3',
          autoMs: 20000,
          skipGap: true,
          chain: { seq: 'S3', step: 1, length: 2 },
          onResolve: (r) => {
            if (job) e.progressSys.cancel(job);
            if (blamed && r.by !== 'system' && r.by !== 'escape' && P.freeSlots() > 0) {
              P.chainStep(2);
              P.spawn(
                { kind: 'medal', header: MEDAL_HEADER, title: X.blamerMedal.title, body: X.blamerMedal.body, medal: 'participation', fake: true, achievementId: null },
                { source: 'sequence', eventId: 'S3', autoMs: 5000, skipGap: true, chain: { seq: 'S3', step: 2, length: 2 } },
              );
            }
            P.endChain();
            resolve('done');
          },
        },
        {
          onAct: (p, v) => {
            if (p.kind !== 'exe' || p.busy) return true;
            if (v === 'retry' && p.exeStage === 'error') {
              const L = LOADERS.L14;
              const j = e.progressSys.start({ id: 'L14', surface: 'popup', title: L.title, climbLines: L.climbLines, hangLines: L.hangLines, result: L.result });
              job = j.id;
              P.update(id, { bar: X.retryBar, exeStage: 'retrying', actions: [], progressId: j.id } as Partial<Popup>);
              P.setAuto(id, null);
              this.later();
              void j.done.then((o) => {
                job = null;
                if (o === 'done' && P.get(id)) {
                  P.update(id, { exeStage: 'safe-mode', body: X.safeMode, progressId: null, actions: [{ label: X.ok, value: 'ok', tone: 'primary' }] } as Partial<Popup>);
                  P.setAuto(id, 12000);
                }
              });
              return true;
            }
            if (v === 'blame' && p.exeStage === 'error') {
              blamed = true;
              const W = X.wanted;
              P.update(id, { exeStage: 'wanted', actions: [{ label: W.ok, value: 'ok', tone: 'primary' }], wanted: { title: W.title, charge: W.charge, reward: W.reward, placard: W.placard, tinsel: W.tinsel[0] } } as Partial<Popup>);
              P.setAuto(id, 12000);
              this.later();
              run.after(2200, () => {
                const cur = P.get(id);
                if (cur && cur.kind === 'exe' && cur.wanted) P.update(id, { wanted: { ...cur.wanted, tinsel: W.tinsel[1] } } as Partial<Popup>);
              });
              return true;
            }
            if (v === 'ok') P.remove(id, { value: 'ok', by: 'action' });
            return true;
          },
        },
      );
      if (id < 0) {
        P.endChain();
        resolve('cancelled');
      }
    });
  }

  // ---------------------------------------------------------------- S4 HELLO?

  /** Idle (10.4): only when nothing is on screen. */
  startS4(): boolean {
    const e = this.e;
    const s = e.state;
    if (s.popups.length || s.interstitial || s.fullscreen || this.s4) return false;
    if (!e.select.canRun('S4') || !e.popups.reserveChain('S4', 3)) return false;
    void e.select.runEvent(this.def('S4'), sysCtx(e, 'system', 'idle'), (run) => this.callingCard(run));
    return true;
  }

  private callingCard(run: ActiveRun): Promise<Outcome> {
    const e = this.e;
    const P = e.popups;
    const C = CALLING_CARD;
    return new Promise<Outcome>((resolve) => {
      const id = P.spawn(
        { kind: 'calling-card', step: 1, text: C.steps[0], bearer: C.bearer, button: C.button, slumped: false, stopwatchFrom: null, fine: false, knocks: 2 },
        {
          source: 'sequence',
          eventId: 'S4',
          autoMs: null,
          chain: { seq: 'S4', step: 1, length: 3 },
          onResolve: (r) => {
            const step = this.s4?.step ?? 3;
            this.s4 = null;
            ['s4:2', 's4:3', 's4:fine'].forEach((k) => e.timers.cancelKey(k));
            if (step < 3 && (r.by === 'close' || r.by === 'escape')) e.elf.say(C.rude, { force: true, mood: 'sulk' });
            P.endChain();
            resolve('done');
          },
        },
      );
      if (id < 0) {
        P.endChain();
        resolve('cancelled');
        return;
      }
      this.s4 = { id, step: 1 };
      e.sfx('knock');
      e.timers.afterKey('s4:2', 2500, () => {
        if (!this.s4 || this.s4.id !== id) return;
        this.s4.step = 2;
        P.chainStep(2);
        P.update(id, { step: 2, text: C.steps[1], knocks: 5, chain: { seq: 'S4', step: 2, length: 3 } } as Partial<Popup>);
        this.later();
        e.sfx('knock');
      });
      e.timers.afterKey('s4:3', 5000, () => this.s4Sit(false));
      void run;
    });
  }

  private s4Sit(interrupted: boolean): void {
    const e = this.e;
    const s4 = this.s4;
    if (!s4 || s4.step === 3) return;
    s4.step = 3;
    e.timers.cancelKey('s4:2');
    e.timers.cancelKey('s4:3');
    const P = e.popups;
    P.chainStep(3);
    P.update(s4.id, { step: 3, text: interrupted ? CALLING_CARD.interrupted : CALLING_CARD.steps[2], slumped: true, stopwatchFrom: e.now(), chain: { seq: 'S4', step: 3, length: 3 } } as Partial<Popup>);
    this.later();
    P.setAuto(s4.id, 12000);
    const id = s4.id;
    e.timers.afterKey('s4:fine', 11200, () => {
      if (P.get(id)) P.update(id, { fine: true } as Partial<Popup>);
    });
  }

  /** Any input during S4 steps 1 and 2 jumps to step 3 (not clicks on the card itself). */
  onUserInput(_kind: 'pointer' | 'key', target: Element | null = null): void {
    if (!this.s4 || this.s4.step === 3) return;
    if (target?.closest('[data-popup="calling-card"]')) return;
    this.s4Sit(true);
  }

  // ---------------------------------------------------------------- S5 the cascade

  /** Three baubles at +0, +450 and +900 ms; only with 3 free slots and seqCount at most 2, never partially. */
  startS5(): boolean {
    const e = this.e;
    const P = e.popups;
    if (!e.select.canRun('S5') || P.freeSlots() < 3 || P.seqCount > 2) return false;
    if (!P.reserveChain('S5', 3, { skipGap: true })) return false;
    void e.select.runEvent(this.def('S5'), sysCtx(e, 'follow-up', 'cascade'), (run) => this.cascade(run));
    return true;
  }

  private cascade(run: ActiveRun): Promise<Outcome> {
    const e = this.e;
    const P = e.popups;
    const colours = ['red', 'gold', 'forest'] as const;
    return new Promise<Outcome>((resolve) => {
      let left = 3;
      const gone = () => {
        left--;
        if (left <= 0) {
          P.endChain();
          resolve('done');
        }
      };
      ([0, 1, 2] as const).forEach((i) => {
        const go = () => {
          if (e.state.chain?.seq !== 'S5') return gone();
          if (i > 0) {
            P.chainStep(i + 1);
            this.later();
          }
          const body: PopupBody = { kind: 'bauble', label: CASCADE[i], colour: colours[i], index: i, x: [30, 50, 70][i], xMobile: [20, 50, 80][i] };
          const id = P.spawn(body, { source: 'sequence', eventId: 'S5', autoMs: 5000 + 500 * i, skipGap: true, chain: { seq: 'S5', step: i + 1, length: 3 }, onResolve: gone });
          if (id < 0) gone();
        };
        if (i === 0) go();
        else run.after(450 * i, go);
      });
      run.onCleanup(() => {
        if (left > 0) P.endChain();
      });
    });
  }

  // ---------------------------------------------------------------- direct starts (dev, Advent door 6)

  async runDirect(seq: SeqId): Promise<Outcome> {
    const e = this.e;
    switch (seq) {
      case 'S1': {
        const id = e.popups.spawn(memoBody(), { source: 'sequence', clingy: true, autoMs: null, skipGap: true });
        if (id <= 0) return 'cancelled';
        const p = e.popups.get(id);
        if (!p || !this.tryBreakup(p)) return 'cancelled';
        return 'done';
      }
      case 'S2': {
        if (e.popups.onScreen() > 1 || !e.popups.canInterrupt(5, { skipGap: true })) return 'done';
        return e.select.runEvent(this.def('S2'), sysCtx(e, 'script', 'direct'), () => this.nightmare(null));
      }
      case 'S3':
        return this.tryS3('direct') ? 'done' : 'cancelled';
      case 'S4':
        return this.startS4() ? 'done' : 'cancelled';
      case 'S5':
        return this.startS5() ? 'done' : 'cancelled';
    }
  }

  reset(): void {
    this.s4 = null;
    ['s4:2', 's4:3', 's4:fine'].forEach((k) => this.e.timers.cancelKey(k));
  }
}

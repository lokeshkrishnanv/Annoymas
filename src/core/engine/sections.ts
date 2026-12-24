import type { PageId } from '../../data/chapters';
import { ENTRY_LINES, REACTIONS, WELCOME_LINE } from '../../data/copy/elf';
import { LOADERS, PRESS_HEADER, PRESS_TASKS, STOP_THE_PRESS } from '../../data/copy/loaders';
import { OPENING_TAPE, TAGS } from '../../data/copy/popups';
import { COOKIE_FINE_PRINT } from '../../data/copy/privacy';
import { pick, pickFresh } from '../random';
import { SHOWCASE_KEY } from './config';
import type { Engine } from './engine';
import { sysCtx, tinBody } from './events';
import type { EntryStep, EventId, Popup, PopupBody, RoomDef } from './types';

/*
 * Sections (8.x, 10.4 section ledger, 10.15 and CRITIC 29, 44): every page entry runs a 3-event script at
 * fixed offsets; a blocked step is replaced by the page's spares, so each visit shows at least 3 distinct
 * annoyances with zero clicks. A fresh session runs the session-open timeline first (the full 10.15 script
 * on Home; on other routes C01, P14 and the welcome line, then the page script 4 s later).
 * Rooms may replace a page's script and add section events with chaos.registerRoom().
 */

const tape = (text: string): PopupBody => ({ kind: 'tape', text, tone: 'telegraph' });
const elfStep = (at: number, id: EventId, page: PageId): EntryStep => ({ at, id, elf: { lines: ENTRY_LINES[page] } });
const sig = (at: number, id: EventId, name: string, ms: number, data?: string | number): EntryStep => ({ at, id, signal: { name, ms, data } });

/** Built-in entry scripts (spec 8.1 to 8.9). Home's first visit is the session-open timeline. */
export const ENTRY_SCRIPTS: Readonly<Record<PageId, readonly (EntryStep | readonly EntryStep[])[]>> = {
  home: [
    { at: 0, id: 'HM-CURTAIN', event: { id: 'HM-CURTAIN' }, maxPerSession: 2 },
    elfStep(1000, 'HM-E1', 'home'),
    { at: 4000, id: 'HM-GARLAND', event: { id: 'V01', target: 'home:playbill' } },
    [sig(7000, 'HM-FOOTLIGHT', 'home:footlight', 1200), { at: 7000, id: 'HM-TAPE', popup: { body: tape('YOU HAVE 0 UNREAD PRESENTS STOP'), autoMs: 4800 } }],
  ],
  wishes: [elfStep(1000, 'WS-E1', 'wishes'), sig(3000, 'WS-ENVELOPE', 'wishes:envelope-fall', 2000), sig(6000, 'WS-COUNTER', 'wishes:counter-lie', 1000, '2,200 of 220')],
  games: [
    { at: 800, id: 'GM-TAPE', popup: { body: tape('READY PLAYER ANNOYED STOP'), autoMs: 4800 } },
    elfStep(2500, 'GM-E1', 'games'),
    sig(5000, 'GM-RIGGED', 'games:rigged-score', 4000, 'TINSEL (not a real player) 999,999'),
  ],
  shop: [
    elfStep(1000, 'SP-E1', 'shop'),
    sig(3500, 'SP-TAGS', 'shop:tags-flip', 1500),
    { at: 6000, id: 'SP-TAG', popup: { body: { kind: 'tag', title: TAGS[0].title, body: null, actions: [{ label: TAGS[0].actions.a, value: 'a', tone: 'primary' }, { label: TAGS[0].actions.b, value: 'b', tone: 'secondary' }] }, autoMs: 10000 } },
  ],
  office: [elfStep(1000, 'OF-E1', 'office'), sig(3000, 'OF-PLATE', 'office:door-plate', 2000, 'S. CLAUSE (terms apply)'), sig(6000, 'OF-LAMP', 'office:lamp-flicker', 1200)],
  advent: [elfStep(1000, 'AD-E1', 'advent'), { at: 3000, id: 'AD-PEEK', event: { id: 'V02', perch: 'advent:door-7' } }, sig(6000, 'AD-PLAQUE', 'advent:plaque', 2000)],
  leaderboard: [elfStep(1000, 'LB-E1', 'leaderboard'), sig(3000, 'LB-BUMP', 'leaderboard:bump', 1500), sig(6000, 'LB-TIP', 'leaderboard:formula-tooltip', 3000)],
  about: [elfStep(1000, 'AB-E1', 'about'), sig(3000, 'AB-TALLY', 'about:tally', 1500), sig(6000, 'AB-TIP', 'about:reader-tooltip', 3000)],
  finale: [elfStep(1000, 'FN-E1', 'finale'), { at: 3000, id: 'FN-TREE', event: { id: 'V05', target: 'finale' } }, { at: 5000, id: 'FN-JEALOUS', event: { id: 'V12', key: 'finale:claim' } }],
};

/** Spares when a step is blocked (tried in order; each runs at most once per visit). */
const SPARES: readonly EntryStep[] = [
  { at: 0, id: 'SP-PEEK', event: { id: 'V02' } },
  { at: 0, id: 'SP-TAB', event: { id: 'V13' } },
  { at: 0, id: 'SP-HECKLE', event: { id: 'E01' } },
  { at: 0, id: 'SP-SIGN', signal: { name: 'page:misprint', ms: 1800 } },
];

export class Sections {
  private defs = new Map<PageId, RoomDef>();
  private sigN = 1;
  private visit = 0;
  private usedSpares = new Set<string>();

  constructor(private e: Engine) {}

  register(page: PageId, def: RoomDef): () => void {
    this.defs.set(page, def);
    const off = def.events?.length ? this.e.select.registerRoom(page, def.events) : () => {};
    return () => {
      if (this.defs.get(page) === def) this.defs.delete(page);
      off();
    };
  }

  signal(name: string, ms: number, data?: string | number): void {
    const e = this.e;
    const n = this.sigN++;
    e.set({ signals: { ...e.state.signals, [name]: { n, until: e.now() + ms, data: data ?? null } } });
    e.timers.afterKey(`sig:${name}`, ms, () => {
      const cur = e.state.signals[name];
      if (cur && cur.n === n) {
        const next = { ...e.state.signals };
        delete next[name];
        e.set({ signals: next });
      }
    });
  }

  markDistinct(id: EventId): void {
    const s = this.e.state.section;
    if (!s.distinct.includes(id)) this.e.set({ section: { ...s, distinct: [...s.distinct, id] } });
  }

  /** start(): enter the first page (with the session-open timeline on a fresh session). */
  boot(): void {
    const e = this.e;
    // The flag is set when the opening completes, so a StrictMode stop and start replays it.
    const opening = e.freshSession && e.opts.opening && !e.session.flags.opened;
    this.onEnter(e.state.page, opening);
  }

  onEnter(page: PageId, opening: boolean): void {
    const e = this.e;
    this.visit++;
    const visit = this.visit;
    this.usedSpares.clear();
    e.timers.cancelKey('entry:jealous');
    for (let i = 0; i < 12; i++) e.timers.cancelKey(`entry:${i}`);
    const v = e.state.visit + 1;
    e.set({ visit: v, section: { page, visit: v, distinct: [] } });
    if (!e.opts.entryScripts) return;
    let shift = 0;
    if (opening) {
      if (page === 'home') {
        this.homeOpening();
        return;
      }
      this.globalOpening();
      shift = 4000;
    }
    const custom = this.defs.get(page)?.entry;
    const script = custom ?? ENTRY_SCRIPTS[page];
    script.forEach((s, i) => {
      const step = Array.isArray(s) ? pick(s as readonly EntryStep[]) : (s as EntryStep);
      if (!step) return;
      e.timers.afterKey(`entry:${i}`, step.at + shift, () => {
        if (this.visit !== visit) return;
        if (!this.runStep(step)) this.spare(page);
      });
    });
    // V12: an untouched primary CTA gets jealous after 10 s.
    e.timers.afterKey('entry:jealous', 10000 + shift, () => {
      if (this.visit === visit) e.visuals.jealous();
    });
  }

  private spare(page: PageId): void {
    const list = [...(this.defs.get(page)?.spares ?? []), ...SPARES];
    for (const s of list) {
      if (this.usedSpares.has(s.id)) continue;
      this.usedSpares.add(s.id);
      if (this.runStep(s)) return;
    }
  }

  /** Run one entry step. Returns false when it was blocked. */
  runStep(step: EntryStep): boolean {
    const e = this.e;
    if (step.maxPerSession != null) {
      const k = `entry:${step.id}`;
      const c = e.session.counters[k] ?? 0;
      if (c >= step.maxPerSession) return false;
    }
    let ok = false;
    if (step.run) ok = step.run() !== false;
    else if (step.elf) {
      ok = e.elf.say(pickFresh(step.elf.lines), { force: true, mood: step.elf.mood, entrance: step.elf.entrance });
    } else if (step.signal) {
      this.signal(step.signal.name, step.signal.ms, step.signal.data);
      ok = true;
    } else if (step.popup) {
      const id = e.popups.spawn(step.popup.body, { source: 'script', slot: step.popup.slot, autoMs: step.popup.autoMs, eventId: step.id });
      ok = id > 0;
    } else if (step.event) {
      const ev = step.event;
      if (ev.id === 'V02') ok = e.elf.peek(ev.perch);
      else {
        const reason = ev.target ?? ev.key ?? ev.perch ?? '';
        ok = !!e.select.tryRun(ev.id, sysCtx(e, 'script', reason));
      }
    }
    if (ok) {
      if (step.maxPerSession != null) {
        const k = `entry:${step.id}`;
        e.session.counters[k] = (e.session.counters[k] ?? 0) + 1;
        e.markSession();
      }
      this.markDistinct(step.id);
      e.log('entry', step.id);
    }
    return ok;
  }

  // ---------------------------------------------------------------- the session-open timelines

  /** 10.15: a fresh session on #home with no input. */
  private homeOpening(): void {
    const e = this.e;
    const visit = this.visit;
    const at = (ms: number, id: string, fn: () => boolean | void) =>
      e.timers.afterKey(`open:${id}`, ms, () => {
        if (this.visit !== visit) return;
        if (fn() !== false) {
          this.markDistinct(id);
          e.log('opening', id);
        }
      });
    // The opening is one sequence: it holds the ledger open until P09 has spawned.
    e.popups.hold('opening', true);
    at(400, 'C01', () => e.nav.proofread(['games'], 3500, true));
    at(900, 'HM-CURTAIN', () => !!e.select.tryRun('HM-CURTAIN', sysCtx(e, 'script', 'curtain:4600')));
    at(1200, 'P14', () => this.cookieTin());
    at(2400, 'V06', () => this.openingTape());
    at(3000, 'E-WELCOME', () => e.elf.say(WELCOME_LINE, { force: true, immediate: true, mood: 'welcome', entrance: 'B', big: true }));
    at(4200, 'HERO-PROOF', () => e.buttons.heroProof());
    at(5000, 'V13', () => e.visuals.tabTitle());
    at(6000, 'V01', () => !!e.select.tryRun('V01', sysCtx(e, 'script', 'home:playbill')));
    at(6600, 'E-NICE', () => e.elf.say(REACTIONS.openingNice, { force: true, immediate: true, mood: 'smug' }));
    at(7500, 'V04', () => {
      const el = typeof document !== 'undefined' ? document.querySelector<HTMLElement>(`[data-troll-key="${SHOWCASE_KEY}"]`) : null;
      return e.visuals.flyby(el, 'script');
    });
    at(8500, 'P09', () => {
      const ok = this.pressJam();
      e.popups.hold('opening', false);
      return ok;
    });
    at(10000, 'V12', () => !e.buttons.heroIsTouched() && e.visuals.jealous(SHOWCASE_KEY));
    e.timers.afterKey('open:done', 10100, () => this.openingDone());
  }

  private openingDone(): void {
    this.e.session.flags.opened = true;
    this.e.markSession();
  }

  /** CRITIC 29: any other route: C01 at 0.4 s, P14 at 1.2 s, the welcome line at 3.0 s. */
  private globalOpening(): void {
    const e = this.e;
    const visit = this.visit;
    const at = (ms: number, id: string, fn: () => boolean | void) =>
      e.timers.afterKey(`open:${id}`, ms, () => {
        if (this.visit === visit && fn() !== false) this.markDistinct(id);
      });
    at(400, 'C01', () => e.nav.proofread(['games'], 3500, true));
    at(1200, 'P14', () => this.cookieTin());
    at(3000, 'E-WELCOME', () => e.elf.say(WELCOME_LINE, { force: true, mood: 'welcome', entrance: 'B', big: true }));
    e.timers.afterKey('open:done', 3100, () => this.openingDone());
  }

  private cookieTin(): boolean {
    const e = this.e;
    if (e.state.cookieNoticeDismissed) return false;
    const id = e.popups.spawn({ ...tinBody(), fineprint: COOKIE_FINE_PRINT.text } as PopupBody, { source: 'script', eventId: 'P14', legal: true, autoMs: null });
    if (id > 0) {
      e.session.eventCounts.P14 = 1;
      e.markSession();
    }
    return id > 0;
  }

  /** V06 at 2.4 s: SANTA IS TYPING STOP, extended at 4.4 s, torn off at 6.4 s. */
  private openingTape(): boolean {
    const e = this.e;
    const id = e.popups.spawn({ kind: 'tape', text: OPENING_TAPE.first, tone: 'telegraph' }, { source: 'script', eventId: 'V06', autoMs: 4000 });
    if (id <= 0) return false;
    e.timers.afterKey('open:tape-extend', 2000, () => {
      if (e.popups.get(id)) e.popups.update(id, { text: OPENING_TAPE.extended } as Partial<Popup>);
    });
    return true;
  }

  /** P09 at 8.5 s: the first press jam is scripted. */
  private pressJam(): boolean {
    const e = this.e;
    const d = e.select.def('P09');
    if (!d) return false;
    const L = LOADERS.L10;
    let ok = false;
    void e.select.runEvent(d, sysCtx(e, 'script', 'opening'), (run) => {
      const job = e.progressSys.start({ id: 'L10', surface: 'popup', title: PRESS_TASKS[0], climbLines: L.climbLines, hangLines: L.hangLines, result: L.result, climbMs: 2400 });
      return new Promise((resolve) => {
        const id = e.popups.spawn(
          { kind: 'press', header: PRESS_HEADER, title: PRESS_TASKS[0], task: PRESS_TASKS[0], progressId: job.id, stopLabel: STOP_THE_PRESS },
          {
            source: 'script',
            eventId: 'P09',
            autoMs: null,
            onResolve: (r) => {
              e.progressSys.cancel(job.id);
              resolve(r.by === 'system' ? 'cancelled' : 'dismissed');
            },
          },
          { onAct: (_p, v) => (v === 'stop' ? (e.popups.remove(id, { value: 'stop', by: 'action' }, { followUp: true }), true) : false) },
        );
        ok = id > 0;
        if (!ok) {
          e.progressSys.cancel(job.id);
          resolve('cancelled');
          return;
        }
        run.onCleanup(() => e.progressSys.cancel(job.id));
        void job.done.then((o) => {
          if (o === 'done' && e.popups.get(id)) e.popups.remove(id, { value: null, by: 'auto' });
        });
      });
    });
    return ok;
  }

  /** RESET: the section ledger (distinct ids) restarts for this visit. */
  reset(): void {
    this.e.set({ section: { ...this.e.state.section, distinct: [] } });
  }
}

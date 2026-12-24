import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { createTimeline } from 'animejs';
import { Control } from '../kit';
import { SEED_LETTERS, WISH_MAX, WISHES_COPY } from '../../data/copy/wishes';
import { MiniEnvelope } from '../../art/scenes/letters/LettersArt';
import { PILLAR_SLOT, PillarBoxArt } from '../../art/scenes/letters/PillarBoxArt';
import { isReducedMotion } from '../../core/motion';
import { EnvelopeHeader } from './EnvelopeHeader';
import { LetterSheet } from './LetterSheet';
import { LickStamp, type LickState } from './LickStamp';
import { Clothesline, type ClotheslineItem } from './Clothesline';
import { WishingMachine } from './WishingMachine';
import { TubeLoader } from './TubeLoader';
import { Impression, PencilNote } from './bits';
import type { InlineLoaderPlan, InlineLoaderView } from './loader';
import type { StoredWish, WishesServices } from './services';

/*
 * Chapter II · The Letters Office (spec 8.2). A standalone view: every engine effect goes through
 * `services`, every troll visual the engine drives arrives as a prop, and the send flow is a local
 * step machine (WS5): attempt 1 is spat back by the pillar box, attempt 2 asks S2 or the lawyers' form,
 * attempt 3 always proceeds through the L05 pneumatic tube. The visitor's text is never altered.
 * Owner: room-wishes-office.
 */

export type WishesStage = 'writing' | 'flying' | 'confirming' | 'delivering' | 'delivered';

export interface WishesViewProps {
  services: WishesServices;
  /** The visitor's delivered wishes from storage, newest first. They join the clothesline. */
  wishes?: readonly StoredWish[];
  /** Prefill for the optional From line: the nickname (CRITIC #16). */
  defaultSignature?: string;
  /** Which send attempt this visit starts at (1: spat back first). Persist it per session if wanted. */
  firstAttempt?: 1 | 2 | 3;

  /* Troll states, engine-driven and level-triggered: true shows the state, false restores it. */
  /** Id of the clothesline envelope that has fallen off its peg (entry script +3.0 s, for 2 s). Seeds use ids 'seed-tinsel', 'seed-rudolph', 'seed-santa', 'seed-popups'. */
  fallenEnvelopeId?: string | null;
  /** The ink-bottle counter lies ("2,200 of 220") while true (entry script +6.0 s, for 1 s). */
  inkCounterLie?: boolean;
  /** USE THIS WISH and COPY have traded places (B04, once). */
  machineButtonsSwapped?: boolean;

  /* Gallery and QA hooks: force a state without running the flow. */
  /** Shows Tinsel's margin note (normally written on the first blur with 20+ characters, WS3). */
  marginNote?: boolean;
  /** Shows the spat-back envelope (RETURN TO SENDER: INSUFFICIENT CHEER) resting by the pillar box. */
  spatBack?: boolean;
  /** Paints this pneumatic-tube frame over the letter (no flow runs). */
  loaderPreview?: InlineLoaderView | null;
  /** Initial letter text (gallery). */
  initialText?: string;

  /** Fires when the local step machine changes stage (for the wiring wave and tests). */
  onStageChange?: (stage: WishesStage) => void;
}

const MAX_MINE = 5;

export function WishesView({
  services,
  wishes,
  defaultSignature = '',
  firstAttempt = 1,
  fallenEnvelopeId,
  inkCounterLie,
  machineButtonsSwapped,
  marginNote,
  spatBack,
  loaderPreview,
  initialText = '',
  onStageChange,
}: WishesViewProps) {
  const c = WISHES_COPY;
  const sendHint = useId();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const flyRef = useRef<HTMLDivElement | null>(null);
  const letterRef = useRef<HTMLTextAreaElement | null>(null);
  const timers = useRef(new Set<number>());
  const alive = useRef(true);
  const lastTyping = useRef(0);
  const firstFocus = useRef(true);

  const [text, setText] = useState(initialText);
  const [from, setFrom] = useState(defaultSignature);
  const [stage, setStageRaw] = useState<WishesStage>('writing');
  const [attempt, setAttempt] = useState<number>(firstAttempt);
  const [lick, setLick] = useState<LickState>('dry');
  const [lickTries, setLickTries] = useState(0);
  const [postageRefusals, setPostageRefusals] = useState(0);
  const [postageNote, setPostageNote] = useState<string | null>(null);
  const [nudge, setNudge] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [view, setView] = useState<InlineLoaderView | null>(null);
  const [spat, setSpat] = useState(false);
  const [shudder, setShudder] = useState(false);
  const [noteShown, setNoteShown] = useState(false);
  const [noteGone, setNoteGone] = useState(false);
  const [delivered, setDelivered] = useState<StoredWish[]>([]);
  const [sheetSeed, setSheetSeed] = useState(2512);
  const [fresh, setFresh] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);

  const setStage = useCallback(
    (s: WishesStage) => {
      setStageRaw(s);
      onStageChange?.(s);
    },
    [onStageChange],
  );

  const later = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timers.current.delete(id);
      if (alive.current) fn();
    }, ms);
    timers.current.add(id);
  }, []);

  useEffect(() => {
    alive.current = true;
    const set = timers.current;
    return () => {
      alive.current = false;
      set.forEach((t) => window.clearTimeout(t));
      set.clear();
    };
  }, []);

  // Leaving the room mid-delivery cancels the loader (CRITIC ruling 8: never complete on navigation).
  const stageRef = useRef(stage);
  stageRef.current = stage;
  useEffect(
    () => () => {
      if (stageRef.current === 'delivering') services.cancelLoader();
    },
    [services],
  );

  /* ------------------------------------------------------------ the clothesline */
  const items = useMemo<ClotheslineItem[]>(() => {
    const mine = new Map<string, StoredWish>();
    for (const w of [...delivered, ...(wishes ?? [])]) if (!mine.has(w.id)) mine.set(w.id, w);
    const own = [...mine.values()].slice(0, MAX_MINE).map<ClotheslineItem>((w, i) => ({
      id: w.id,
      text: w.text,
      from: w.from,
      status: w.status,
      paper: i % 2 ? 'kraft' : 'snow',
      mine: true,
    }));
    return [...own, ...SEED_LETTERS];
  }, [delivered, wishes]);

  /* ------------------------------------------------------------ the letter */
  const onLetterFocus = () => {
    if (!firstFocus.current) return;
    firstFocus.current = false;
    services.warn(c.feelingsWarning);
    services.mark('WS2');
  };
  const onLetterBlur = (v: string) => {
    if (noteShown || v.trim().length < 20) return;
    setNoteShown(true);
    services.mark('WS3');
    services.sound('scratch');
  };
  const onTyping = (el: HTMLTextAreaElement) => {
    const now = performance.now();
    if (now - lastTyping.current < 250) return;
    lastTyping.current = now;
    services.typing(el);
  };
  const changeText = (v: string) => {
    setText(v);
    if (error) setError(null);
    if (fresh) setFresh(null);
    if (status) setStatus(null);
  };

  /* ------------------------------------------------------------ the stamp (WS4) */
  const onHeld = () => {
    if (lick === 'licked') return;
    const n = lickTries + 1;
    setLickTries(n);
    setPostageNote(null);
    if (n === 1) {
      setLick('too-dry');
      services.mark('WS4');
      services.rage(1, 'Too dry');
      services.sound('scratch');
      return;
    }
    setLick('licked');
    services.sound('thunk');
  };

  /* ------------------------------------------------------------ the flight (WS5 attempt 1) */
  const visiblePillar = (): HTMLElement | null => {
    const all = rootRef.current?.querySelectorAll<HTMLElement>('[data-pillar]') ?? [];
    for (const el of all) if (el.offsetParent !== null) return el;
    return null;
  };

  const flyAndSpit = (): Promise<void> =>
    new Promise((resolve) => {
      const root = rootRef.current;
      const fly = flyRef.current;
      const pillar = visiblePillar();
      const sheet = root?.querySelector<HTMLElement>('.wl-letter');
      if (!root || !fly || !pillar || !sheet || isReducedMotion()) {
        resolve();
        return;
      }
      const r0 = root.getBoundingClientRect();
      const rs = sheet.getBoundingClientRect();
      const art = pillar.querySelector<HTMLElement>('.wl-pillarbox') ?? pillar;
      const rp = art.getBoundingClientRect();
      const rest = pillar.querySelector<HTMLElement>('.wl-spat') ?? pillar;
      const rr = rest.getBoundingClientRect();
      const w = fly.offsetWidth || 120;
      const h = fly.offsetHeight || 80;
      const sx = rs.left - r0.left + rs.width / 2 - w / 2;
      const sy = rs.top - r0.top + rs.height / 2 - h / 2;
      const px = rp.left - r0.left + rp.width * PILLAR_SLOT.x - w / 2;
      const py = rp.top - r0.top + rp.height * PILLAR_SLOT.y - h / 2;
      const ex = rr.left - r0.left + rr.width / 2 - w / 2;
      const ey = rr.top - r0.top + rr.height / 2 - h / 2;
      const midY = Math.min(sy, py) - 120;
      fly.style.visibility = 'visible';
      const tl = createTimeline({
        onComplete: () => {
          fly.style.visibility = 'hidden';
          resolve();
        },
      });
      tl.add(fly, { x: [sx, sx], y: [sy, sy], scale: [1.3, 1], rotate: [0, -4], opacity: [0, 1], duration: 240, ease: 'out(2)' })
        .add(fly, { x: [sx, px], duration: 680, ease: 'inOut(2)' })
        .add(fly, { y: [{ to: midY, duration: 340, ease: 'out(2)' }, { to: py, duration: 340, ease: 'in(2)' }], rotate: [-4, -16], duration: 680 }, '<<')
        .add(fly, { scale: [1, 0.42], y: [py, py + 6], opacity: [1, 0], duration: 170, ease: 'in(2)' })
        .call(() => {
          setShudder(true);
          services.sound('clunk');
        })
        .add(fly, { opacity: [0, 0], duration: 420 })
        .call(() => setShudder(false))
        .add(fly, { x: [px, ex], scale: [0.42, 1], opacity: [1, 1], rotate: [-16, 8], duration: 520, ease: 'out(3)' })
        .add(fly, { y: [{ to: py - 70, duration: 230, ease: 'out(2)' }, { to: ey, duration: 290, ease: 'in(2)' }], duration: 520 }, '<<');
    });

  const spitBack = async () => {
    setStage('flying');
    setSpat(false);
    services.sound('whoosh');
    await flyAndSpit();
    if (!alive.current) return;
    setSpat(true);
    services.sound('thunk');
    services.rage(2, 'Returned to sender');
    services.elf(c.spatTinsel, 'snicker');
    setStage('writing');
    later(() => setSpat(false), 4200);
  };

  /* ------------------------------------------------------------ delivery (L05) */
  const deliver = async (wish: string, signer: string) => {
    setStage('delivering');
    const plan: InlineLoaderPlan = {
      id: 'L05',
      surface: 'inline',
      title: c.loader.title,
      climbLines: c.loader.climbLines,
      hangLines: c.loader.hangLines,
      backslide: true,
      backslideLine: 'OOPS. WRONG TUBE.',
      resultLine: c.loader.resultLine,
    };
    const outcome = await services.runLoader(plan, (v) => {
      if (alive.current) setView(v);
    });
    if (!alive.current) return;
    setView(null);
    if (outcome === 'cancelled') {
      setStage('writing');
      return;
    }
    const rec = services.saveWish({ text: wish, from: signer, status: c.yourStatus });
    setDelivered((d) => [rec, ...d]);
    setText('');
    setLick('dry');
    setLickTries(1);
    setSheetSeed((s) => s + 17);
    setFresh(c.freshSheet);
    setStatus(c.delivered);
    setStage('delivered');
    services.tape(c.deliveredTape);
    services.unlock('wishful-thinker');
    services.sound('thunk');
    later(() => services.justFinished(c.afterLetter), 1600);
  };

  /* ------------------------------------------------------------ SEND TO SANTA (WS5) */
  const send = async () => {
    if (stage === 'flying' || stage === 'confirming' || stage === 'delivering') return;
    const wish = text.trim();
    if (!wish) {
      setError(c.emptyLetter);
      letterRef.current?.focus();
      return;
    }
    setError(null);
    setStatus(null);
    if (lick !== 'licked') {
      const n = postageRefusals + 1;
      setPostageRefusals(n);
      if (n < 3) {
        setPostageNote(c.postageMissing);
        setNudge(true);
        later(() => setNudge(false), 700);
        return;
      }
      setLick('licked');
      setPostageNote(null);
      services.elf(c.tinselLicked, 'smug');
    }
    const a = attempt;
    setAttempt(a + 1);
    if (a <= 1) {
      services.mark('WS5');
      await spitBack();
      return;
    }
    if (a === 2) {
      setStage('confirming');
      const r = await services.nightmare();
      let ok = r === 'proceed';
      if (r === 'unavailable') ok = await services.confirmForm(c.lawyerForm);
      if (!alive.current) return;
      if (!ok) {
        setStage('writing');
        return;
      }
    }
    await deliver(wish, from.trim());
  };

  /* ------------------------------------------------------------ the machine (WS6) */
  const useWish = (w: string): boolean => {
    const joined = text.trim() ? `${text.replace(/\s+$/, '')}\n${w}` : w;
    if (joined.length > WISH_MAX) return false;
    changeText(joined);
    letterRef.current?.focus();
    return true;
  };

  const tubeView = loaderPreview ?? view;
  const busy = stage === 'flying' || stage === 'confirming' || stage === 'delivering';
  const showNote = (marginNote || noteShown) && !noteGone;
  const showSpat = spatBack || spat;

  const pillar = (where: 'desk' | 'phone') => (
    <div className={`wl-pillar wl-pillar--${where}`} data-pillar={where} data-elf-perch={where === 'desk' ? 'wishes-pillar' : undefined} data-proof-slot={where === 'desk' ? '7' : undefined}>
      <PillarBoxArt width="100%" shudder={shudder} />
      <div className="wl-spat" data-show={showSpat ? 'true' : undefined} aria-hidden={showSpat ? undefined : true}>
        {showSpat ? (
          <>
            <MiniEnvelope width={116} />
            <Impression lines={[c.spatStamp.line1, c.spatStamp.line2]} rotate={-12} size={13} slam className="wl-spat__stamp" />
            <span className="sr-only" role="status">
              {`${c.spatStamp.line1}: ${c.spatStamp.line2}.`}
            </span>
          </>
        ) : null}
      </div>
    </div>
  );

  return (
    <div className="wl-room" ref={rootRef} data-stage={stage}>
      <EnvelopeHeader />
      <p className="wl-intro" data-proof-slot="4">
        {c.intro}
      </p>
      <div className="wl-floor">
        <div className="wl-desk" data-elf-perch="wishes-desk">
          <div className="wl-desk__paper">
            <div className="wl-desk__letter" inert={tubeView ? true : undefined} aria-hidden={tubeView ? true : undefined}>
              <LetterSheet
                value={text}
                onChange={changeText}
                from={from}
                onFromChange={setFrom}
                counterLie={inkCounterLie}
                marginNote={showNote}
                onUndoElf={() => setNoteGone(true)}
                error={error}
                locked={busy}
                onLetterFocus={onLetterFocus}
                onLetterBlur={onLetterBlur}
                onTyping={onTyping}
                textareaRef={letterRef}
                seed={sheetSeed}
                freshCaption={fresh}
              />
            </div>
            {tubeView ? (
              <div className="wl-desk__tube">
                <TubeLoader view={tubeView} onCancel={() => services.cancelLoader()} />
              </div>
            ) : null}
          </div>
          <div className="wl-post">
            <LickStamp state={lick} onHeld={onHeld} message={postageNote} nudge={nudge} disabled={busy} />
            <div className="wl-send">
              <Control
                trollKey="wishes:send"
                kind="submit"
                essential
                variant="ticket"
                label={c.sendLabel}
                look={{ variant: 'red', size: 'lg' }}
                action={send}
                disabled={busy}
                attrs={{ 'aria-describedby': sendHint }}
              >
                {c.send}
              </Control>
              <p id={sendHint} className="wl-send__hint" aria-live="polite">
                {status ? (
                  <PencilNote rotate={-2} size={18}>
                    {status}
                  </PencilNote>
                ) : stage === 'confirming' ? (
                  'Consulting the lawyers...'
                ) : null}
              </p>
            </div>
            {pillar('phone')}
          </div>
          <WishingMachine
            buttonsSwapped={machineButtonsSwapped}
            onUse={useWish}
            onCopy={(t) => services.copy(t)}
            onLeverOff={() => {
              services.mark('WS6');
              services.rage(1, 'The lever came off');
              services.sound('clunk');
            }}
          />
        </div>
        <aside className="wl-yard" aria-label="The sorting room">
          <Clothesline items={items} fallenId={fallenEnvelopeId} />
          {pillar('desk')}
        </aside>
      </div>
      <div className="wl-flyer" ref={flyRef} aria-hidden="true">
        <MiniEnvelope width={116} />
      </div>
    </div>
  );
}

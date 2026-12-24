import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { useIsMobile, useReducedMotionPref } from '../../core/motion';
import { ADVENT_COPY, DOOR_NUMBERS, L06_PLAN, doorDef, type DoorNumber } from '../../data/copy/advent';
import { CARD_UNITS, type AdventLayout } from '../../art/scenes/advent/geometry';
import { Facade } from '../../art/scenes/advent/Facade';
import type { RoomLoaderView } from '../shop/loader';
import { AdventDoor, useTransient } from './AdventDoor';
import { KeyRingLoader } from './KeyRingLoader';
import type { AdventServices } from './services';

/*
 * Chapter VI, "The Workshop Advent Calendar" (spec 8.6). A standalone room: the engine drives the troll visuals
 * through props, and every engine effect goes through `services`. The door content cards are the 'advent' popup
 * kinds (popups-b); this view only reports doorOpened(n).
 */

export interface AdventTrollState {
  /** Doors that stick on their next open: two pushes wiggle (rotateY -6 deg x3, pencil note STUCK), the third opens. Once per door. */
  stuckDoors?: readonly DoorNumber[];
  /** The one door wearing a padlock tag "This door opens on the 25th." It opens anyway on the 3rd click. */
  padlockDoor?: DoorNumber | null;
  /** Moving numbers (after the 6th door): the two stickers fly (600 ms arc) and trade places. null shows the truth. */
  numberSwap?: { a: DoorNumber; b: DoorNumber } | null;
  /** Entry script +6 s: the plaque also reads "(some were stuck)". The engine turns it on for 2 s. */
  plaqueLying?: boolean;
}

export interface AdventViewProps extends AdventTrollState {
  services: AdventServices;
  /** Force a composition (galleries). Default follows the viewport: phones below 768 px. */
  layout?: 'auto' | 'desktop' | 'mobile';
  className?: string;
}

const START_VIEW: RoomLoaderView = { value: 0, phase: 'climb', line: L06_PLAN.climbLines[0], hangElapsedMs: 0, twitch: false, title: L06_PLAN.title };

export function AdventView({ services, stuckDoors = [], padlockDoor = null, numberSwap = null, plaqueLying = false, layout = 'auto', className }: AdventViewProps) {
  const isPhone = useIsMobile();
  const reduced = useReducedMotionPref();
  const mobile = layout === 'mobile' || (layout === 'auto' && isPhone);
  const lay: AdventLayout = mobile ? 'mobile' : 'desktop';
  const svc = useRef(services);
  useEffect(() => {
    svc.current = services;
  });

  const [opened, setOpened] = useState<DoorNumber[]>(() => services.loadOpened());
  const openedRef = useRef(opened);
  const [wiggle, setWiggle] = useState<Partial<Record<DoorNumber, number>>>({});
  const pushes = useRef<Partial<Record<DoorNumber, number>>>({});
  const spent = useRef<Set<DoorNumber>>(new Set());
  const [note, setNote] = useTransient<{ n: DoorNumber; text: string }>(1800);
  const [spentTick, setSpentTick] = useState(0);
  const [loader, setLoader] = useState<RoomLoaderView | null>(null);
  const loading = useRef(false);
  const timers = useRef<number[]>([]);

  useEffect(
    () => () => {
      timers.current.forEach((t) => window.clearTimeout(t));
      if (loading.current) svc.current.cancelLoader();
    },
    [],
  );

  const doOpen = useCallback(
    (n: DoorNumber) => {
      const was = openedRef.current;
      const first = !was.includes(n);
      const next = first ? [...was, n].sort((a, b) => a - b) : was;
      if (first) {
        openedRef.current = next;
        setOpened(next);
        svc.current.saveOpened(next);
      }
      svc.current.sound('creak');
      const fire = () => svc.current.doorOpened(n, { openedCount: next.length, first });
      if (reduced) fire();
      else timers.current.push(window.setTimeout(fire, 560));
    },
    [reduced],
  );

  const runKey = useCallback(async () => {
    if (loading.current) return;
    loading.current = true;
    setLoader(START_VIEW);
    const outcome = await svc.current.runLoader(L06_PLAN, (view) => setLoader((cur) => (cur ? view : cur)));
    loading.current = false;
    setLoader(null);
    if (outcome === 'done') doOpen(11);
  }, [doOpen]);

  const activate = useCallback(
    (n: DoorNumber) => {
      const resisting = !spent.current.has(n) && !openedRef.current.includes(n) && (stuckDoors.includes(n) || padlockDoor === n);
      if (resisting) {
        const kind = padlockDoor === n ? 'padlock' : 'stuck';
        const c = (pushes.current[n] ?? 0) + 1;
        pushes.current[n] = c;
        if (c < 3) {
          setWiggle((w) => ({ ...w, [n]: (w[n] ?? 0) + 1 }));
          setNote({ n, text: kind === 'stuck' ? `${ADVENT_COPY.stuckNote}, ${ADVENT_COPY.stuckHint}` : '...' });
          svc.current.sound('rattle');
          svc.current.doorResisted(n, kind, c as 1 | 2);
          return;
        }
        spent.current.add(n);
        setSpentTick((t) => t + 1);
        if (kind === 'padlock') setNote({ n, text: ADVENT_COPY.padlockGiveUp });
      }
      if (n === 11 && !openedRef.current.includes(11)) void runKey();
      else doOpen(n);
    },
    [stuckDoors, padlockDoor, doOpen, runKey, setNote],
  );

  /* ---- moving numbers: the stickers fly between doors on a 600 ms arc ---- */
  const nums = useRef<Partial<Record<DoorNumber, HTMLElement | null>>>({});
  const lastSwap = useRef<string | null>(null);
  const prevPos = useRef<Partial<Record<DoorNumber, DOMRect>>>({});
  const swapKey = numberSwap ? `${numberSwap.a}-${numberSwap.b}` : null;
  useLayoutEffect(() => {
    if (!numberSwap || swapKey === lastSwap.current) {
      lastSwap.current = swapKey;
      return;
    }
    lastSwap.current = swapKey;
    if (reduced) return;
    const { a, b } = numberSwap;
    const ea = nums.current[a];
    const eb = nums.current[b];
    if (!ea || !eb) return;
    const ra = ea.getBoundingClientRect();
    const rb = eb.getBoundingClientRect();
    const arc = (dx: number, dy: number) => [
      { transform: `translate(${dx}px, ${dy}px)`, offset: 0 },
      { transform: `translate(${dx * 0.5}px, ${dy * 0.5 - 70}px) rotate(18deg)`, offset: 0.5 },
      { transform: 'translate(0, 0)', offset: 1 },
    ];
    // a now shows b's sticker (it flies in from b) and the other way round
    ea.animate(arc(rb.left - ra.left, rb.top - ra.top), { duration: 600, easing: 'cubic-bezier(0.2,0.8,0.2,1)' });
    eb.animate(arc(ra.left - rb.left, ra.top - rb.top), { duration: 600, easing: 'cubic-bezier(0.2,0.8,0.2,1)' });
  }, [numberSwap, swapKey, reduced]);
  void prevPos;

  const labelOf = (n: DoorNumber): DoorNumber => (numberSwap ? (n === numberSwap.a ? numberSwap.b : n === numberSwap.b ? numberSwap.a : n) : n);

  const u = CARD_UNITS[lay];
  const count = opened.length;
  void spentTick;

  return (
    <section className={className ? `adv-room ${className}` : 'adv-room'} data-layout={lay} aria-labelledby="adv-title">
      <div className="adv-wall">
        <div className="adv-hang" aria-hidden="true">
          <svg viewBox="0 0 120 70" preserveAspectRatio="none" focusable="false">
            <path d="M60 10 L3 70 M60 10 L117 70" stroke="#C29A6B" strokeWidth="3.2" fill="none" strokeLinecap="round" />
            <path d="M60 10 L3 70 M60 10 L117 70" stroke="#7A4E33" strokeWidth="1" fill="none" strokeDasharray="2 3" />
            <circle cx="60" cy="9" r="6" fill="#7C5A24" stroke="#2B1B12" strokeWidth="2" />
            <circle cx="58.5" cy="7.5" r="2" fill="#DDBA72" />
          </svg>
        </div>

        <div className="adv-card" style={{ aspectRatio: `${u.w} / ${u.h}`, '--cu': u.w } as CSSProperties}>
          <Facade layout={lay} className="adv-facade" />

          <div className="adv-cartouche" data-proof-slot="1" data-chaos-coverable="">
            <h1 className="adv-cartouche__title" id="adv-title">
              <span className="sr-only">Chapter VI. The Workshop Advent Calendar. </span>
              {ADVENT_COPY.cartouche.title}
            </h1>
            <p className="adv-cartouche__sub">{ADVENT_COPY.cartouche.sub}</p>
          </div>

          <div className="adv-doors" data-dodge-bounds="">
            {DOOR_NUMBERS.map((n) => {
              const resist =
                spent.current.has(n) || opened.includes(n) ? null : padlockDoor === n ? 'padlock' : stuckDoors.includes(n) ? 'stuck' : null;
              return (
                <AdventDoor
                  key={n}
                  n={n}
                  layout={lay}
                  opened={opened.includes(n)}
                  label={labelOf(n)}
                  resist={resist}
                  wiggle={wiggle[n] ?? 0}
                  note={note?.n === n ? note.text : null}
                  loading={n === 11 && loader !== null}
                  onActivate={activate}
                  numberRef={(el) => {
                    nums.current[n] = el;
                  }}
                />
              );
            })}
          </div>

          {loader ? (
            <div className="adv-ring-wrap">
              <KeyRingLoader view={loader} onCancel={() => svc.current.cancelLoader()} title={L06_PLAN.title} />
            </div>
          ) : null}

          <span className="adv-frame" aria-hidden="true" />
        </div>

        <div className="adv-plaque" data-proof-slot="2" data-chaos-coverable="" data-lying={plaqueLying ? 'true' : 'false'}>
          <span className="adv-plaque__screw" data-at="l" aria-hidden="true" />
          <p className="adv-plaque__text" role="status" aria-live="polite">
            <span>{ADVENT_COPY.plaque(count)}</span>
            {plaqueLying ? <span className="adv-plaque__lie"> {ADVENT_COPY.plaqueLieNote}</span> : null}
          </p>
          <span className="adv-plaque__screw" data-at="r" aria-hidden="true" />
        </div>
        <p className="adv-publisher">{ADVENT_COPY.publisher}</p>
        <span className="sr-only">{doorDef(1).title}</span>
      </div>
    </section>
  );
}

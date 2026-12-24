import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { useReducedMotionPref } from '../core/motion';
import { Tinsel } from '../art/characters/Tinsel';
import { Paper } from '../ui';
import {
  Awning,
  BlindSlats,
  BootPrints,
  CropMarks,
  FlapDigits,
  ShopInterior,
  SleepingRudolph,
  Sock,
  VelvetRope,
  useTornStubClip,
} from './art';
import { DEFAULT_NICKNAME, N02_COPY, N03_COPY, N04_COPY, N05_COPY, N06_COPY, N07_COPY, N08_COPY, N09_COPY, N10_COPY, N11_COPY } from './copy';
import { LetterSheet } from './LetterSheet';
import { KeyButton, MaskingTape, Pin, SafeStamp, SignButton, TagButton, TicketButton, Thumbtack, cx } from './kit';
import { FormSheet, Takeover, useOnce, useStages, useTimer } from './shell';
import { NOOP_SERVICES, type InterstitialId, type InterstitialProps } from './types';

/*
 * The navigation interstitials N02 to N11c (spec 8.11, 10.10; owner: overlays-visuals).
 * Each is finite, runs its own staged timeline (or a frozen `stage`), ends on the real destination through onProceed,
 * and renders the in-material X plus Escape, both meaning "take me to the destination now" (CRITIC #1).
 * N01 and N12 are the Press Room (src/loaders/PressRoom.tsx). Nothing here imports the engine.
 */

function useNick(nickname?: string): string {
  const n = (nickname ?? '').trim();
  return n || DEFAULT_NICKNAME;
}

/* ------------------------------------------------------------------------------------------------ N02 */

/**
 * N02 Form NP-7. Stages: 0 form, 1 breathing ring (5 s), 2 "That was 5 seconds. Close enough.", 3 "Nobody is. Come in."
 * Max 7 s: breathing 5 s + 1.2 s, or the quick path 0.9 s.
 */
export function N02Readiness({ destination, stage: controlled, onStage, onProceed, services = NOOP_SERVICES, className }: InterstitialProps) {
  const reduced = useReducedMotionPref();
  const [stage, go] = useStages(controlled, [], onStage);
  const [swapped, setSwapped] = useState(false);
  const [swapDone, setSwapDone] = useState(false);
  const [tick, setTick] = useState(0);
  const proceed = useOnce(onProceed);
  const auto = controlled === undefined;

  useEffect(() => {
    if (stage !== 1) return;
    setTick(0);
    const id = window.setInterval(() => setTick((t) => t + 1), 500);
    return () => window.clearInterval(id);
  }, [stage]);
  useTimer(auto && stage === 1, 5000, () => go(2));
  useTimer(auto && stage === 2, 1200, proceed);
  useTimer(auto && stage === 3, 900, proceed);

  const opts = [
    { id: 'ready', label: N02_COPY.prepared, onPick: () => go(3) },
    { id: 'minute', label: N02_COPY.minute, onPick: () => go(1) },
    { id: 'elf', label: N02_COPY.elf, onPick: () => go(3) },
  ];
  const order = swapped ? [opts[1], opts[0], opts[2]] : opts;
  const out = tick >= 5;
  const count = Math.max(1, 5 - Math.floor(tick / 2));
  const dest = destination.label;
  // The first mouse hover on PREPARED swaps the first two options, once.
  const onFirstHover = (e: React.PointerEvent) => {
    if (swapDone || e.pointerType !== 'mouse') return;
    setSwapDone(true);
    setSwapped(true);
    services.sound('clack');
  };

  return (
    <Takeover label={`${N02_COPY.formNo}: ${N02_COPY.dept}`} onClose={proceed} className={className} id="ov-n02">
      <CropMarks />
      <div className="ov-center">
        <FormSheet formNo={N02_COPY.formNo} agency={N02_COPY.agency} dept={N02_COPY.dept} copyNote={N02_COPY.copyNote} seed="np7">
          {stage === 0 ? (
            <>
              <p className="ov-form__q">{N02_COPY.question(dest)}</p>
              <p className="ov-form__field">
                <span>{N02_COPY.applicant}</span>
                <i aria-hidden="true" />
              </p>
              <div className="ov-stamps" role="group" aria-label={N02_COPY.dept}>
                {order.map((o) => (
                  <span
                    key={o.id}
                    className={cx('ov-stamps__slot', swapped && o.id !== 'elf' && 'ov-stamps__slot--swapped')}
                    onPointerEnter={o.id === 'ready' ? onFirstHover : undefined}
                  >
                    <SafeStamp className="ov-stamps__btn" onClick={o.onPick} attrs={{ 'data-opt': o.id }}>
                      {o.label}
                    </SafeStamp>
                  </span>
                ))}
              </div>
            </>
          ) : stage === 1 ? (
            <div className="ov-breathe" role="status" aria-live="polite">
              <div className={cx('ov-breathe__ring', reduced && 'ov-breathe__ring--static')} aria-hidden="true">
                <svg viewBox="0 0 160 160">
                  <circle cx="80" cy="80" r="66" fill="none" stroke="#2B1B12" strokeWidth="2" strokeDasharray="3 6" />
                  <circle className="ov-breathe__disc" cx="80" cy="80" r="52" fill="#E8C4B5" stroke="#2B1B12" strokeWidth="2.5" />
                </svg>
                {reduced ? <b className="ov-breathe__count">{count}</b> : null}
              </div>
              <p className="ov-breathe__line">{out ? N02_COPY.breatheOut : N02_COPY.breatheIn}</p>
            </div>
          ) : stage === 2 ? (
            <p className="ov-form__q ov-form__q--after" role="status">
              {N02_COPY.closeEnough}
            </p>
          ) : (
            <p className="ov-form__q ov-form__q--after" role="status">
              {N02_COPY.enter}
            </p>
          )}
          <p className="ov-form__office" aria-hidden="true">
            {N02_COPY.office}
          </p>
        </FormSheet>
      </div>
    </Takeover>
  );
}

/* ------------------------------------------------------------------------------------------------ N03 */

/**
 * N03 the shop window with the striped blind. Stages: 0 blind and banner, 1 sticky note (+2.2 s), 2 one third lifted,
 * 3 two thirds, 4 open (Tinsel peels the banner), then onProceed.
 */
export function N03SoldOut({ stage: controlled, onStage, onProceed, services = NOOP_SERVICES, className }: InterstitialProps) {
  const [stage, go] = useStages(controlled, [2200], onStage);
  const proceed = useOnce(onProceed);
  const auto = controlled === undefined;
  const lifts = Math.max(0, stage - 1);
  const open = stage >= 4;
  const noteUp = stage >= 1;
  useTimer(auto && open, 1500, proceed);

  const lift = () => {
    if (open) return;
    services.sound('creak');
    go(Math.max(stage, 1) + 1);
  };
  return (
    <Takeover label="The toy shop is sold out" onClose={proceed} ground="street" className={className} id="ov-n03">
      <div className="ov-center ov-center--scene">
        <div className="ov-shop">
          <div className="ov-shop__fascia">
            <b>{N03_COPY.fascia}</b>
            <span>{N03_COPY.fasciaSub}</span>
          </div>
          <Awning className="ov-shop__awning" />
          <div className="ov-window" style={{ '--lift': lifts } as CSSProperties}>
            <svg className="ov-window__interior" viewBox="0 0 560 340" aria-hidden="true">
              <ShopInterior />
            </svg>
            <div className={cx('ov-blind', open && 'ov-blind--open')}>
              <svg viewBox="0 0 560 340" aria-hidden="true">
                <BlindSlats />
              </svg>
              <p className={cx('ov-banner', open && 'ov-banner--peeled')}>{N03_COPY.banner}</p>
            </div>
            <p className="ov-window__closed" aria-hidden="true">
              {N03_COPY.closed}
            </p>
          </div>
          <p className={cx('ov-sticky', noteUp && 'ov-sticky--up')} role="status" aria-live="polite">
            {noteUp ? N03_COPY.note : ''}
          </p>
          <div className="ov-shop__act">
            <TagButton onClick={lift} disabled={open || !noteUp} tilt={-3}>
              {N03_COPY.tag}
            </TagButton>
          </div>
          {open ? <Tinsel mood="gleeful" pose="point" size={150} className="ov-shop__tinsel" /> : null}
        </div>
      </div>
    </Takeover>
  );
}

/* ------------------------------------------------------------------------------------------------ N04 */

/** N04 the brass Now Serving counter. Stages 0 to 3 at 0, 1.6, 3.0, 4.2 s; the button arrives with "YOU". */
export function N04TakeANumber({ stage: controlled, onStage, onProceed, services = NOOP_SERVICES, className }: InterstitialProps) {
  const [stage] = useStages(controlled, [1600, 3000, 4200], onStage);
  const proceed = useOnce(onProceed);
  const s = Math.min(3, stage);
  useEffect(() => {
    if (s > 0) services.sound('ding');
  }, [s, services]);
  return (
    <Takeover label="Now serving counter" onClose={proceed} ground="walnut" className={className} id="ov-n04">
      <div className="ov-center ov-center--scene">
        <div className="ov-door">
          <div className="ov-door__plate">{N04_COPY.door}</div>
          <div className="ov-counter">
            <div className="ov-counter__plate">{N04_COPY.plate}</div>
            <div className="ov-counter__flaps">
              <FlapDigits text={N04_COPY.numbers[s]} flipKey={s} className="ov-counter__digits" />
            </div>
          </div>
          <div className="ov-ticketstub" aria-hidden="true">
            <small>{N04_COPY.yours}</small>
            <b>98</b>
          </div>
          <p className="ov-door__line" role="status" aria-live="polite">
            {N04_COPY.lines[s]}
          </p>
          <div className="ov-door__act">
            {s >= 3 ? (
              <TicketButton tone="gold" onClick={proceed} stub="Admit / One">
                {N04_COPY.enter}
              </TicketButton>
            ) : null}
          </div>
        </div>
      </div>
    </Takeover>
  );
}

/* ------------------------------------------------------------------------------------------------ N05 */

/** N05 the errata misprint. Stage 0 the slip, stage 1 (+2.4 s) the red pencil line and the button. */
export function N05Errata({ stage: controlled, onStage, onProceed, services = NOOP_SERVICES, className }: InterstitialProps) {
  const [stage] = useStages(controlled, [2400], onStage);
  const proceed = useOnce(onProceed);
  useEffect(() => {
    if (stage >= 1) services.sound('scratch');
  }, [stage, services]);
  return (
    <Takeover label="Errata" onClose={proceed} className={className} id="ov-n05">
      <CropMarks />
      <div className="ov-center">
        <div className="ov-misprint">
          <div className="ov-misprint__plate" aria-hidden="true">
            <b>{N05_COPY.plate}</b>
            <span>{N05_COPY.plateSub}</span>
          </div>
          <Paper stock="aged" edge="deckle" seed="errata-n05" rotate={-1.4} shadow="lift" className="ov-slip">
            <Pin className="ov-slip__pin" />
            <h2 className="ov-slip__title">{N05_COPY.errata}</h2>
            <p className="ov-slip__text">{N05_COPY.slip}</p>
            {stage >= 1 ? (
              <p className="ov-slip__pencil" role="status">
                {N05_COPY.pencil}
              </p>
            ) : null}
          </Paper>
          <div className="ov-misprint__act">
            {stage >= 1 ? (
              <TicketButton tone="red" onClick={proceed}>
                {N05_COPY.open}
              </TicketButton>
            ) : null}
          </div>
        </div>
      </div>
    </Takeover>
  );
}

/* ------------------------------------------------------------------------------------------------ N06 */

/** N06 velvet rope and bouncer card. Stages: 0 card "Name?", 1 (+1.2 s) "NOT ON THE LIST.", 2 rope open, Tinsel speaks. */
export function N06VelvetRope({ nickname, stage: controlled, onStage, onProceed, services = NOOP_SERVICES, className }: InterstitialProps) {
  const nick = useNick(nickname);
  const [stage, go] = useStages(controlled, [1200], onStage);
  const proceed = useOnce(onProceed);
  const auto = controlled === undefined;
  const open = stage >= 2;
  useTimer(auto && open, 1700, proceed);
  useEffect(() => {
    if (open) {
      services.sound('creak');
      services.announce(N06_COPY.tinsel);
    }
  }, [open, services]);
  return (
    <Takeover label="Velvet rope" onClose={proceed} ground="night" className={className} id="ov-n06">
      <div className="ov-center ov-center--scene">
        <div className="ov-vip">
          <div className="ov-vip__board" aria-hidden="true">
            <b>{N06_COPY.board}</b>
            <span>{N06_COPY.list}</span>
            <ol>
              {N06_COPY.guests.map((g) => (
                <li key={g}>{g}</li>
              ))}
            </ol>
          </div>
          <VelvetRope open={open} className="ov-vip__rope" />
          <Paper stock="snow" edge="straight" seed="bouncer" rotate={-1.5} shadow="lift" className="ov-bouncer">
            <Thumbtack className="ov-bouncer__tack" />
            <small>{N06_COPY.name}</small>
            <b className="ov-nick">{nick}</b>
            {stage >= 1 ? <span className="ov-bouncer__stamp">{N06_COPY.stamp}</span> : null}
          </Paper>
          <div className="ov-vip__act">
            {stage >= 1 && !open ? (
              <TagButton onClick={() => go(2)} tilt={2}>
                {N06_COPY.button}
              </TagButton>
            ) : null}
          </div>
          {open ? (
            <div className="ov-vip__tinsel">
              <p className="ov-balloon" role="status">
                {N06_COPY.tinsel}
              </p>
              <Tinsel mood="smug" pose="wave" size={150} />
            </div>
          ) : null}
        </div>
      </div>
    </Takeover>
  );
}

/* ------------------------------------------------------------------------------------------------ N07 */

/** N07 ABORT MISSION form. Both answers open the destination; the matching telegraph tape is queued for after. */
export function N07AbortMission({ onProceed, services = NOOP_SERVICES, className }: InterstitialProps) {
  const proceed = useOnce(onProceed);
  const answer = (tape: string) => () => {
    services.tape(tape);
    proceed();
  };
  return (
    <Takeover label={`${N07_COPY.formNo}: ${N07_COPY.title}`} onClose={proceed} className={className} id="ov-n07">
      <CropMarks />
      <div className="ov-center">
        <FormSheet formNo={N07_COPY.formNo} agency={N07_COPY.agency} dept={N07_COPY.dept} seed="np12" rotate={0.7}>
          <h2 className="ov-abort">{N07_COPY.title}</h2>
          <p className="ov-form__q">{N07_COPY.sub}</p>
          <div className="ov-form__acts">
            <SafeStamp solid onClick={answer(N07_COPY.tapeYes)}>
              {N07_COPY.yes}
            </SafeStamp>
            <SafeStamp onClick={answer(N07_COPY.tapeNo)}>{N07_COPY.no}</SafeStamp>
          </div>
        </FormSheet>
      </div>
    </Takeover>
  );
}

/* ------------------------------------------------------------------------------------------------ N08 */

/** N08 one last check: Santa's letter. SHOW proceeds; NOT YET cancels (engine sets cleanNext); X and Escape proceed. */
export function N08LastCheck({ nickname, onProceed, onCancel, className }: InterstitialProps) {
  const nick = useNick(nickname);
  const proceed = useOnce(onProceed);
  const cancel = useOnce(onCancel);
  return (
    <Takeover label="One last check" onClose={proceed} className={className} id="ov-n08">
      <div className="ov-center">
        <LetterSheet letterhead={N08_COPY.letterhead} salutation="Dear" nickname={nick} body={N08_COPY.body} signoff={N08_COPY.signoff} signature={N08_COPY.signature} seed="n08">
          <TicketButton tone="gold" onClick={proceed}>
            {N08_COPY.show}
          </TicketButton>
          <TagButton onClick={cancel} tilt={-3}>
            {N08_COPY.notYet}
          </TagButton>
        </LetterSheet>
      </div>
    </Takeover>
  );
}

/* ------------------------------------------------------------------------------------------------ N09 */

/** N09 the upside-down misprint 404. Continues after 2.4 s or via "Turn the page". */
export function N09Misprint({ stage: controlled, onProceed, className }: InterstitialProps) {
  const proceed = useOnce(onProceed);
  useTimer(controlled === undefined, 2400, proceed);
  return (
    <Takeover label="Misprint: page 404" onClose={proceed} className={className} id="ov-n09">
      <div className="ov-misprint9" aria-hidden="true">
        <div className="ov-misprint9__sheet">
          <span className="ov-misprint9__num ov-misprint9__num--plate">{N09_COPY.number}</span>
          <span className="ov-misprint9__num">{N09_COPY.number}</span>
          <span className="ov-misprint9__rule" />
          <span className="ov-misprint9__lines" />
        </div>
      </div>
      <div className="ov-center ov-center--slip">
        <Paper stock="aged" edge="deckle" seed="errata-n09" rotate={-2} shadow="lift" className="ov-slip ov-slip--front">
          <Pin className="ov-slip__pin" />
          <h2 className="ov-slip__title">{N09_COPY.errata}</h2>
          <p className="ov-slip__text">{N09_COPY.slip}</p>
          <div className="ov-slip__act">
            <KeyButton onClick={proceed}>{N09_COPY.turn}</KeyButton>
          </div>
        </Paper>
      </div>
    </Takeover>
  );
}

/* ------------------------------------------------------------------------------------------------ N10 */

/** N10 back confirm form. YES and X and Escape go back (onProceed); NO stays (onCancel). */
export function N10BackConfirm({ onProceed, onCancel, className }: InterstitialProps) {
  const proceed = useOnce(onProceed);
  const cancel = useOnce(onCancel);
  return (
    <Takeover label={`${N10_COPY.formNo}: ${N10_COPY.dept}`} onClose={proceed} className={className} id="ov-n10">
      <CropMarks />
      <div className="ov-center">
        <FormSheet formNo={N10_COPY.formNo} agency={N10_COPY.agency} dept={N10_COPY.dept} seed="r1" rotate={-0.8} className="ov-form--small">
          <h2 className="ov-form__q ov-form__q--big">{N10_COPY.question}</h2>
          <p className="ov-form__q">{N10_COPY.body}</p>
          <div className="ov-form__acts">
            <SafeStamp solid onClick={proceed}>
              {N10_COPY.yes}
            </SafeStamp>
            <SafeStamp onClick={cancel}>{N10_COPY.no}</SafeStamp>
          </div>
        </FormSheet>
      </div>
    </Takeover>
  );
}

/* ------------------------------------------------------------------------------------------------ N11 */

/** N11a the stolen page: a torn stub with boot prints walking off. */
export function N11aStolenPage({ onProceed, className }: InterstitialProps) {
  const proceed = useOnce(onProceed);
  const clip = useTornStubClip('stolen-page');
  return (
    <Takeover label="Stolen page" onClose={proceed} className={className} id="ov-n11a">
      <div className="ov-stub" style={{ clipPath: clip }} aria-hidden="true" />
      <div className="ov-center ov-center--stolen">
        <BootPrints className="ov-boots" />
        <p className="ov-stolen">{N11_COPY.stolen}</p>
        <TicketButton tone="red" onClick={proceed}>
          {N11_COPY.follow}
        </TicketButton>
      </div>
    </Takeover>
  );
}

/** N11b the DETOUR enamel sign with sleeping Rudolph and a kraft "Tiptoe past" tag. */
export function N11bDetour({ onProceed, services = NOOP_SERVICES, className }: InterstitialProps) {
  const proceed = useOnce(onProceed);
  useEffect(() => {
    services.sound('creak');
  }, [services]);
  return (
    <Takeover label={N11_COPY.detourAria} onClose={proceed} ground="walnut" className={className} id="ov-n11b">
      <div className="ov-center ov-center--scene">
        <div className="ov-detour">
          <div className="ov-detour__sign" role="img" aria-label={N11_COPY.detourAria}>
            <span className="ov-detour__bolt ov-detour__bolt--l" />
            <span className="ov-detour__bolt ov-detour__bolt--r" />
            {N11_COPY.detourSign.map((l, i) => (
              <span key={l} className={cx('ov-detour__line', i === 0 && 'ov-detour__line--head', i === 1 && 'ov-detour__line--big')}>
                {l}
              </span>
            ))}
          </div>
          <span className="ov-detour__post" aria-hidden="true" />
          <SleepingRudolph className="ov-detour__rudolph" />
          <div className="ov-detour__act">
            <TagButton onClick={proceed} tilt={-4}>
              {N11_COPY.tiptoe}
            </TagButton>
          </div>
        </div>
      </div>
    </Takeover>
  );
}

/** N11c the sock surprise card. */
export function N11cSock({ onProceed, className }: InterstitialProps) {
  const proceed = useOnce(onProceed);
  return (
    <Takeover label={N11_COPY.sockTitle} onClose={proceed} className={className} id="ov-n11c">
      <div className="ov-center">
        <Paper stock="snow" edge="deckle" seed="sock-card" rotate={1.4} shadow="lift" className="ov-sockcard">
          <MaskingTape seed="sock-tape" className="ov-sockcard__tape" />
          <h2 className="ov-sockcard__title">{N11_COPY.sockTitle}</h2>
          <Sock size={150} className="ov-sockcard__sock" />
          <p className="ov-sockcard__line">{N11_COPY.sockLine}</p>
          <p className="ov-sockcard__cap">{N11_COPY.sockCaption}</p>
          <SignButton onClick={proceed}>{N11_COPY.sockButton}</SignButton>
        </Paper>
      </div>
    </Takeover>
  );
}

/* ------------------------------------------------------------------------------------------------ dispatcher */

const TABLE: Record<InterstitialId, (p: InterstitialProps) => React.ReactElement> = {
  N02: N02Readiness,
  N03: N03SoldOut,
  N04: N04TakeANumber,
  N05: N05Errata,
  N06: N06VelvetRope,
  N07: N07AbortMission,
  N08: N08LastCheck,
  N09: N09Misprint,
  N10: N10BackConfirm,
  N11a: N11aStolenPage,
  N11b: N11bDetour,
  N11c: N11cSock,
};

/** Render any interstitial by id. */
export function Interstitial({ id, ...props }: InterstitialProps & { id: InterstitialId }) {
  const C = useMemo(() => TABLE[id], [id]);
  return <C {...props} />;
}

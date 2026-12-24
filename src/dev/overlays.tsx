import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { mountGallery, Row, Section, Specimen } from './GalleryShell';
import { DevLog, devLog } from './devlog';
import { PressRoom } from '../loaders/PressRoom';
import { PressStrip } from '../loaders/PressStrip';
import { Stopwatch } from '../loaders/Stopwatch';
import type { LoaderPhase, PressRoomView } from '../loaders/types';
import { Interstitial } from '../overlays/Interstitials';
import { Proclamation } from '../overlays/Proclamation';
import type { InterstitialId, OverlayServices } from '../overlays/types';

/*
 * Overlays gallery (owner: overlays-visuals). A simulated progress() driver stands in for the engine:
 * climb, optional backslide, a hang at exactly 99, complete. URL params freeze states for screenshots:
 *   ?open=press                      run the Press Room live (N01 plan)
 *   ?open=press&phase=hang&ms=7300   frozen Press Room view
 */

const params = new URLSearchParams(location.search);

interface Plan {
  title: string;
  prevLabel: string;
  numeral?: string;
  stripLabel?: string;
  climbMs: number;
  hangMs: number;
  backslide?: { at: number; to: number };
  climbLines: string[];
  climbEveryMs: number;
  hangLines: string[];
  done: string;
}

const HANG_LINES = [
  'Paper jam. Tinsel is looking into it.',
  'Tinsel is now inside the press.',
  '99% is technically an A.',
  'The last 1% is the hardest. Ask anyone.',
  'Almost. This is a lie.',
  'Still 99%. I’m personally invested now.',
];

const N01_PLAN: Plan = {
  title: 'Loading the Arcade',
  prevLabel: 'Home',
  numeral: 'III',
  stripLabel: 'THE ARCADE · P. 21',
  climbMs: 2200,
  hangMs: 10500,
  backslide: { at: 62, to: 51 },
  climbLines: ['Blowing on the cartridge...', 'Untangling the switchboard...', 'Teaching coal to look like presents...', 'Polishing the pennies.'],
  climbEveryMs: 700,
  hangLines: HANG_LINES,
  done: '100%. Was it worth it?',
};

const L01_PLAN: Plan = {
  title: 'Printing your Christmas surprise',
  prevLabel: 'Home',
  numeral: 'I',
  stripLabel: 'YOUR CHRISTMAS SURPRISE',
  climbMs: 2400,
  hangMs: 10500,
  climbLines: ['Waking up Santa...', 'Feeding the reindeer...', 'Wrapping your patience...', 'Checking if you’ve been naughty...'],
  climbEveryMs: 700,
  hangLines: HANG_LINES,
  done: '100%. Was it worth it?',
};

const N12_PLAN: Plan = {
  title: 'Loading Gift Shop',
  prevLabel: 'Christmas Wishes',
  numeral: 'IV',
  stripLabel: 'GIFT SHOP · P. 33',
  climbMs: 1800,
  hangMs: 10000,
  climbLines: ['Untangling Christmas lights...', 'Defrosting the server...', 'Asking a reindeer for directions...'],
  climbEveryMs: 700,
  hangLines: ['Restocking nothing.', ...HANG_LINES.slice(2)],
  done: '100%. Was it worth it?',
};

/** A stand-in for chaos.progress(): 120 ms updates, ease-out climb with jitter, one backslide, exactly 99 for the hang. */
function useSimulatedProgress(onDone: (r: 'done' | 'cancelled') => void) {
  const [view, setView] = useState<(PressRoomView & { running: boolean }) | null>(null);
  const timer = useRef(0);
  const doneRef = useRef(onDone);
  useEffect(() => {
    doneRef.current = onDone;
  });

  const stop = useCallback((r: 'done' | 'cancelled') => {
    window.clearInterval(timer.current);
    timer.current = 0;
    setView(null);
    doneRef.current(r);
  }, []);

  const start = useCallback((plan: Plan) => {
    window.clearInterval(timer.current);
    const t0 = performance.now();
    let prev = t0;
    let virt = 0;
    let slid = false;
    let backUntil = 0;
    let last = 0;
    let hangAt = 0;
    let completeAt = 0;
    const base = { title: plan.title, prevLabel: plan.prevLabel, numeral: plan.numeral, stripLabel: plan.stripLabel };
    const tick = () => {
      const now = performance.now();
      const el = now - t0;
      const dt = now - prev;
      prev = now;
      if (completeAt) {
        if (now - completeAt >= 750) stop('done');
        return;
      }
      if (hangAt) {
        const h = now - hangAt;
        if (h >= plan.hangMs) {
          completeAt = now;
          setView({ ...base, value: 100, phase: 'complete', line: plan.done, hangElapsedMs: plan.hangMs, running: true });
          return;
        }
        const line = plan.hangLines[Math.floor(h / 2400) % plan.hangLines.length];
        setView({ ...base, value: 99, phase: 'hang', line, hangElapsedMs: h, running: true });
        return;
      }
      if (backUntil) {
        if (now < backUntil) return;
        backUntil = 0;
      }
      virt = Math.min(1, virt + dt / plan.climbMs);
      let v = Math.round(99 * (1 - Math.pow(1 - virt, 2.2)) + (Math.random() < 0.5 ? -1 : 1));
      v = Math.max(last, Math.min(98, v));
      if (plan.backslide && !slid && v >= plan.backslide.at) {
        slid = true;
        backUntil = now + 600;
        // the climb resumes from the backslide value
        virt = 1 - Math.pow(1 - plan.backslide.to / 99, 1 / 2.2);
        last = plan.backslide.to;
        setView({ ...base, value: plan.backslide.to, phase: 'backslide', line: 'OOPS. WRONG PAGE.', hangElapsedMs: 0, running: true });
        return;
      }
      last = v;
      if (virt >= 1) {
        hangAt = now;
        setView({ ...base, value: 99, phase: 'hang', line: plan.hangLines[0], hangElapsedMs: 0, running: true });
        return;
      }
      const line = plan.climbLines[Math.min(plan.climbLines.length - 1, Math.floor(el / plan.climbEveryMs))] ?? plan.climbLines[0];
      setView({ ...base, value: v, phase: 'climb', line, hangElapsedMs: 0, running: true });
    };
    tick();
    timer.current = window.setInterval(tick, 120);
  }, [stop]);

  useEffect(() => () => window.clearInterval(timer.current), []);
  return { view, start, stop };
}

function PressRoomDemo() {
  const { view, start, stop } = useSimulatedProgress((r) => devLog.push(`progress resolved: ${r}`));
  const frozen = params.get('open') === 'press' && params.get('phase');
  const frozenView: PressRoomView | null = frozen
    ? {
        title: N01_PLAN.title,
        prevLabel: 'Home',
        numeral: 'III',
        stripLabel: N01_PLAN.stripLabel,
        phase: params.get('phase') as LoaderPhase,
        value: Number(params.get('value') ?? (params.get('phase') === 'complete' ? 100 : 99)),
        line: params.get('line') ?? (params.get('phase') === 'backslide' ? 'OOPS. WRONG PAGE.' : params.get('phase') === 'complete' ? N01_PLAN.done : HANG_LINES[1]),
        hangElapsedMs: Number(params.get('ms') ?? 0),
      }
    : null;

  useEffect(() => {
    if (params.get('open') === 'press' && !params.get('phase')) start(N01_PLAN);
  }, [start]);

  const shown = frozenView ?? view;
  return (
    <>
      <Row>
        <button className="ov-key" type="button" onClick={() => start(N01_PLAN)}>
          Run N01: Loading the Arcade
        </button>
        <button className="ov-key" type="button" onClick={() => start(L01_PLAN)}>
          Run L01: hero surprise
        </button>
        <button className="ov-key" type="button" onClick={() => start(N12_PLAN)}>
          Run N12: generic
        </button>
      </Row>
      {shown ? (
        <PressRoom
          view={shown}
          bindEscape
          onCancel={() => {
            devLog.push('press room: cancel (stay, cleanNext)');
            stop('cancelled');
          }}
          onSound={(s) => devLog.push(`sound: ${s}`)}
          onSheetOut={() => devLog.push('press room: sheet out')}
        />
      ) : null}
    </>
  );
}

function StripDemo() {
  const [v, setV] = useState<{ value: number; phase: LoaderPhase; status: string; hang: number } | null>(null);
  const timer = useRef(0);
  useEffect(() => () => window.clearInterval(timer.current), []);
  const run = () => {
    window.clearInterval(timer.current);
    const t0 = performance.now();
    timer.current = window.setInterval(() => {
      const el = performance.now() - t0;
      if (el < 1600) {
        const t = el / 1600;
        setV({ value: Math.min(98, Math.round(99 * (1 - Math.pow(1 - t, 2.2)))), phase: 'climb', status: 'Working...', hang: 0 });
      } else if (el < 11600) {
        const h = el - 1600;
        setV({ value: 99, phase: 'hang', status: HANG_LINES[Math.floor(h / 2400) % HANG_LINES.length], hang: h });
      } else if (el < 12350) {
        setV({ value: 100, phase: 'complete', status: 'Okay. Sent for real.', hang: 10000 });
      } else {
        window.clearInterval(timer.current);
        setV(null);
      }
    }, 120);
  };
  return (
    <div style={{ width: 'min(420px, 100%)', display: 'grid', gap: 12 }}>
      {v ? (
        <PressStrip
          value={v.value}
          phase={v.phase}
          status={v.status}
          hangElapsedMs={v.hang}
          ariaLabel="Send the letter"
          onCancel={() => {
            window.clearInterval(timer.current);
            setV(null);
            devLog.push('press strip: cancel (form kept)');
          }}
          onSound={(s) => devLog.push(`sound: ${s}`)}
        />
      ) : (
        <button className="ov-key" type="button" onClick={run}>
          Run B08 on a button
        </button>
      )}
    </div>
  );
}

const IDS: { id: InterstitialId; label: string }[] = [
  { id: 'N02', label: 'N02 readiness form' },
  { id: 'N03', label: 'N03 sold out' },
  { id: 'N04', label: 'N04 take a number' },
  { id: 'N05', label: 'N05 errata' },
  { id: 'N06', label: 'N06 velvet rope' },
  { id: 'N07', label: 'N07 abort mission' },
  { id: 'N08', label: 'N08 last check' },
  { id: 'N09', label: 'N09 misprint 404' },
  { id: 'N10', label: 'N10 back confirm' },
  { id: 'N11a', label: 'N11a stolen page' },
  { id: 'N11b', label: 'N11b detour' },
  { id: 'N11c', label: 'N11c sock' },
];

const SERVICES: OverlayServices = {
  sound: (n) => devLog.push(`sound: ${n}`),
  tape: (t) => devLog.push(`tape: ${t}`),
  announce: (l) => devLog.push(`announce: ${l}`),
};

function InterstitialDemo() {
  const [open, setOpen] = useState<InterstitialId | null>(null);
  const [proc, setProc] = useState(false);
  const stageParam = params.get('stage');
  const stage = stageParam === null ? undefined : Number(stageParam);
  const close = (msg: string) => {
    devLog.push(msg);
    setOpen(null);
    setProc(false);
  };
  useEffect(() => {
    const q = params.get('show');
    if (q === 'proc') setProc(true);
    else if (q) setOpen(q as InterstitialId);
  }, []);
  return (
    <>
      <Row>
        {IDS.map((i) => (
          <button key={i.id} type="button" className="ov-key" onClick={() => setOpen(i.id)}>
            {i.label}
          </button>
        ))}
        <button type="button" className="ov-key" onClick={() => setProc(true)}>
          The Proclamation
        </button>
      </Row>
      {open ? (
        <Interstitial
          key={open}
          id={open}
          destination={{ page: 'wishes', label: 'Christmas Wishes' }}
          from={{ page: 'home', label: 'Home' }}
          nickname={params.get('nick') ?? 'Zoë Ångström'}
          stage={stage}
          services={SERVICES}
          onProceed={() => close(`${open}: proceed to destination`)}
          onCancel={() => close(`${open}: cancel, stay`)}
        />
      ) : null}
      {proc ? (
        <Proclamation
          nickname={params.get('nick') ?? 'Zoë Ångström'}
          stage={stage}
          services={SERVICES}
          onAccept={() => close('proclamation: accept the pardon (Epilogue, safe)')}
          onKeep={() => close('proclamation: keep the title')}
          onClose={() => close('proclamation: close')}
        />
      ) : null}
    </>
  );
}

function Frame({ children }: { children: ReactNode }) {
  return <div style={{ width: 'min(420px, 82vw)' }}>{children}</div>;
}

mountGallery(
  'Overlays and loaders',
  <>
    <Section title="The Press Room (7.10, 10.12)">
      <PressRoomDemo />
    </Section>
    <Section title="Press strip, B08 (7.5)">
      <Row>
        <Specimen label="Live: climb 1.6 s, hang 10 s" ground="ivory">
          <StripDemo />
        </Specimen>
        <Specimen label="Climb, 54%" ground="ivory">
          <Frame>
            <PressStrip value={54} phase="climb" status="Working..." ariaLabel="Send the letter" onCancel={() => {}} />
          </Frame>
        </Specimen>
        <Specimen label="Backslide 62 to 51" ground="ivory">
          <Frame>
            <PressStrip value={51} phase="backslide" status="OOPS. WRONG PAGE." ariaLabel="Send the letter" onCancel={() => {}} />
          </Frame>
        </Specimen>
        <Specimen label="Hang: exactly 99%, jam tab, chip" ground="snow">
          <Frame>
            <PressStrip value={99} phase="hang" status="Hitting it with a spanner." hangElapsedMs={7300} ariaLabel="Send the letter" onCancel={() => {}} />
          </Frame>
        </Specimen>
        <Specimen label="On walnut" ground="walnut">
          <Frame>
            <div style={{ background: 'var(--color-ivory)', padding: 14 }}>
              <PressStrip value={99} phase="hang" status="Asking the press nicely." hangElapsedMs={3100} ariaLabel="Check out" onCancel={() => {}} />
            </div>
          </Frame>
        </Specimen>
      </Row>
    </Section>
    <Section title="Stopwatch chip">
      <Row>
        <Specimen label="0.0 s" ground="ivory">
          <Stopwatch elapsedMs={0} />
        </Specimen>
        <Specimen label="7.3 s" ground="ivory">
          <Stopwatch elapsedMs={7340} />
        </Specimen>
        <Specimen label="12.5 s" ground="snow">
          <Stopwatch elapsedMs={12500} />
        </Specimen>
      </Row>
    </Section>
    <Section title="Interstitials and the Proclamation (?show=N03&stage=2 or ?show=proc to deep-link)">
      <InterstitialDemo />
    </Section>
    <DevLog />
  </>,
);

import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { DevLog, devLog } from './devlog';
import { mountGallery, Section } from './GalleryShell';
import { FINALE_COPY } from '../data/copy/finale';
import { FinaleView, type FinalePhase } from '../rooms/finale/FinaleView';
import type { GreetingLoaderState } from '../rooms/finale/GreetingLoader';
import type { FinaleServices } from '../rooms/finale/services';
import { mockFinaleServices } from '../rooms/finale/services';
import { RecordsView } from '../rooms/records/RecordsView';
import { createMockRecordsServices, type LedgerTask, type MedalItem, type RecordEntry } from '../rooms/records/services';
import { patienceScore, MEDAL_EMBLEM_BY_ID } from '../data/copy/records';
import { ColophonView, type ReadingRuleState } from '../rooms/colophon/ColophonView';
import { mockColophonServices } from '../rooms/colophon/services';
import { COLOPHON_COPY } from '../data/copy/colophon';

/*
 * Gallery: Chapter VII (Hall of Records), § Colophon, Epilogue (postcard).
 * URL params: ?only=records|colophon|finale  ?phase=front|loading|back  ?quick=1 (shorter mock loader hang,
 * dev only)  plus the shell's ?rage= ?reduced=1.
 */

const params = new URLSearchParams(location.search);
const ONLY = params.get('only');
const QUICK = params.get('quick') === '1';
const NOLOG = params.get('nolog') === '1';

function Toggles({ children }: { children: ReactNode }) {
  return (
    <div
      className="font-sans"
      style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', margin: '0 0 12px', fontSize: 14 }}
      data-gallery-toggles=""
    >
      {children}
    </div>
  );
}

function Check({ label, on, set }: { label: string; on: boolean; set: (v: boolean) => void }) {
  return (
    <label style={{ display: 'inline-flex', gap: 6, alignItems: 'center', border: '1.5px solid var(--color-cocoa)', padding: '4px 10px', background: 'var(--color-snow)' }}>
      <input type="checkbox" checked={on} onChange={(e) => set(e.target.checked)} />
      {label}
    </label>
  );
}

function Btn({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} style={{ border: '1.5px solid var(--color-cocoa)', background: 'var(--color-aged)', padding: '5px 12px', font: '600 14px var(--font-sans)', cursor: 'pointer' }}>
      {label}
    </button>
  );
}

/* ------------------------------------------------------------ mock progress (dev stand-in for chaos.progress) */

interface MockPlan {
  climbMs: number;
  hangMs: number;
  climbLines: readonly string[];
  hangLines: readonly string[];
  doneLine: string;
  onUpdate: (s: GreetingLoaderState) => void;
  onDone: () => void;
}

function runMockProgress(p: MockPlan): () => void {
  const t0 = performance.now();
  let raf = 0;
  let hangAt = 0;
  let last = -1;
  let doneTimer = 0;
  const tick = () => {
    const t = performance.now() - t0;
    if (!hangAt) {
      const k = Math.min(1, t / p.climbMs);
      const v = Math.min(98, Math.floor(99 * (1 - Math.pow(1 - k, 2.2))));
      const back = k > 0.6 && k < 0.72;
      const shown = back ? Math.max(0, v - 9) : v;
      const line = p.climbLines[Math.min(p.climbLines.length - 1, Math.floor(k * p.climbLines.length))];
      if (shown !== last) {
        last = shown;
        p.onUpdate({ value: shown, phase: back ? 'backslide' : 'climb', line });
      }
      if (k >= 1) {
        hangAt = performance.now();
        p.onUpdate({ value: 99, phase: 'hang', line: p.hangLines[0] });
      }
    } else {
      const h = performance.now() - hangAt;
      const line = p.hangLines[Math.floor(h / 2400) % p.hangLines.length];
      p.onUpdate({ value: 99, phase: 'hang', line });
      if (h >= p.hangMs) {
        p.onUpdate({ value: 100, phase: 'done', line: p.doneLine });
        doneTimer = window.setTimeout(p.onDone, 600);
        return;
      }
    }
    raf = window.setTimeout(tick, 120);
  };
  tick();
  return () => {
    window.clearTimeout(raf);
    window.clearTimeout(doneTimer);
  };
}

/* ------------------------------------------------------------ Finale demo */

function FinaleDemo() {
  const initial = (params.get('phase') as FinalePhase | null) ?? 'front';
  const [phase, setPhase] = useState<FinalePhase>(initial);
  const [loader, setLoader] = useState<GreetingLoaderState | null>(
    initial === 'loading' ? { value: 99, phase: 'hang', line: FINALE_COPY.loader.hang[0] } : null,
  );
  const [tree, setTree] = useState(false);
  const [jealous, setJealous] = useState(false);
  const [nick, setNick] = useState('The Last Clicker');
  const cancelRef = useRef<() => void>(() => {});
  useEffect(() => () => cancelRef.current(), []);

  const services = useMemo<FinaleServices>(
    () => ({
      ...mockFinaleServices,
      claim() {
        mockFinaleServices.claim();
        setPhase('loading');
        cancelRef.current();
        cancelRef.current = runMockProgress({
          climbMs: 2400,
          hangMs: QUICK ? 2500 : 10250,
          climbLines: FINALE_COPY.loader.climb,
          hangLines: FINALE_COPY.loader.hang,
          doneLine: FINALE_COPY.loader.done,
          onUpdate: setLoader,
          onDone: () => setPhase('back'),
        });
      },
      cancelGreeting() {
        mockFinaleServices.cancelGreeting();
        cancelRef.current();
        setLoader(null);
        setPhase('front');
      },
      startOver() {
        mockFinaleServices.startOver();
        cancelRef.current();
        setLoader(null);
        setPhase('front');
      },
    }),
    [],
  );

  return (
    <Section title="Epilogue: The Postcard">
      <Toggles>
        <Btn label="Front" onClick={() => { cancelRef.current(); setLoader(null); setPhase('front'); }} />
        <Btn label="Loading at 99%" onClick={() => { cancelRef.current(); setLoader({ value: 99, phase: 'hang', line: FINALE_COPY.loader.hang[1] }); setPhase('loading'); }} />
        <Btn label="Back (flip)" onClick={() => { cancelRef.current(); setLoader(null); setPhase('back'); }} />
        <Check label="Tree dancing" on={tree} set={setTree} />
        <Check label="Jealous claim" on={jealous} set={setJealous} />
        <Btn label="Long nickname" onClick={() => setNick('Captain Rage Click Ñandú')} />
        <Btn label="Clear log" onClick={() => devLog.clear()} />
      </Toggles>
      <div style={{ margin: '0 calc(-1 * clamp(16px, 4vw, 48px))' }}>
        <FinaleView
          phase={phase}
          loader={loader}
          nickname={nick}
          stats={{ popups: 37, peakRage: 88, gamesWon: 3, gamesTotal: 3 }}
          date={new Date(2026, 11, 24)}
          services={services}
          treeDancing={tree}
          claimJealous={jealous}
        />
      </div>
    </Section>
  );
}

/* ------------------------------------------------------------ Records demo */

const NAMES: Array<[string, number]> = [
  ['The Last Clicker', 1240],
  ['Popup Victim 042', 860],
  ['Cookie Bandit', 655],
  ['Sir Clicks a Lot', 540],
  ['Jingle Jangler', 431],
  ['Snowflake Supreme', 388],
  ['Reindeer Wrangler', 301],
];
const TASKS = ['Click a button 30 times in 10 seconds', 'Close three popups in a row', 'Finish one arcade game', 'Open every Advent door', 'Wrap a present', 'Make a wish', 'Find the Control Cabinet', 'Read the Colophon', 'Press RESET CHAOS', 'Say sorry to Tinsel'];

function RecordsDemo() {
  const [entries, setEntries] = useState<RecordEntry[]>(
    NAMES.slice(0, 5).map(([nickname, score], i) => ({ id: `e${i}`, nickname, score, rage: 20, games: 3, achievements: 2, popups: 9, challenges: 1 })),
  );
  const [own, setOwn] = useState<string[]>(['e3']);
  const [nick, setNick] = useState('The Last Clicker');
  const [bumps, setBumps] = useState(0);
  const [shuffle, setShuffle] = useState(false);
  const [tired, setTired] = useState(false);
  const [label, setLabel] = useState(false);
  const [medalsWon, setMedalsWon] = useState(7);
  const [done, setDone] = useState(4);
  const [saved, setSaved] = useState(false);
  const run = { rage: 61, games: 3, achievements: medalsWon, popups: 34, challenges: done };
  const score = patienceScore(run);
  const medals = useMemo<MedalItem[]>(
    () => Object.keys(MEDAL_EMBLEM_BY_ID).map((id, i) => ({ id, title: id.replace(/-/g, ' ').replace(/^./, (m) => m.toUpperCase()), unlocked: i < medalsWon })),
    [medalsWon],
  );
  const tasks = useMemo<LedgerTask[]>(() => TASKS.map((label, i) => ({ id: `t${i}`, label, done: i < done })), [done]);
  const services = useMemo(
    () =>
      createMockRecordsServices({
        onSave: (d) => {
          const id = `n${Date.now()}`;
          setEntries((es) => [...es, { ...d, id }]);
          setOwn((o) => [...o, id]);
          setSaved(true);
          return id;
        },
        onClear: () => { setEntries([]); setOwn([]); },
        onNickname: setNick,
      }),
    [],
  );
  return (
    <Section title="Chapter VII: The Hall of Records">
      <Toggles>
        <Btn label="Empty" onClick={() => { setEntries([]); setOwn([]); }} />
        <Btn label="One entry" onClick={() => { setEntries([{ id: 'x', nickname: nick, score: 412, ...run }]); setOwn(['x']); }} />
        <Btn label="Seven entries" onClick={() => { setEntries(NAMES.map(([nickname, s], i) => ({ id: `e${i}`, nickname, score: s, ...run }))); setOwn(['e3']); }} />
        <Btn label="Twelve entries" onClick={() => { setEntries(Array.from({ length: 12 }, (_, i) => ({ id: `m${i}`, nickname: `Player ${i + 1}`, score: 1500 - i * 97, ...run }))); setOwn([]); }} />
        <Btn label="TINSEL +1" onClick={() => setBumps((n) => n + 1)} />
        <Check label="Tiles shuffling" on={shuffle} set={setShuffle} />
        <Check label="Dice tired" on={tired} set={setTired} />
        <Check label="Formula label" on={label} set={setLabel} />
        <Check label="Run saved" on={saved} set={setSaved} />
        <Btn label="Medals 0/7/16" onClick={() => setMedalsWon((n) => (n === 0 ? 7 : n === 7 ? 16 : 0))} />
        <Btn label="Tasks 0/4/10" onClick={() => setDone((n) => (n === 0 ? 4 : n === 4 ? 10 : 0))} />
      </Toggles>
      <div style={{ margin: '0 calc(-1 * clamp(16px, 4vw, 48px))' }}>
        <RecordsView
          entries={entries}
          ownEntryIds={own}
          nickname={nick}
          run={run}
          score={score}
          runSaved={saved}
          medals={medals}
          tasks={tasks}
          services={services}
          tinselBumps={bumps}
          tilesShuffling={shuffle}
          diceTired={tired}
          formulaLabel={label ? 'Tinsel checked the sums. Twice. Wrongly.' : null}
        />
      </div>
    </Section>
  );
}

/* ------------------------------------------------------------ Colophon demo */

function ColophonDemo() {
  const [value, setValue] = useState(0);
  const [phase, setPhase] = useState<ReadingRuleState['phase']>('normal');
  const [padded, setPadded] = useState(false);
  const [fixed, setFixed] = useState(false);
  const [sp, setSp] = useState(false);
  const [scribble, setScribble] = useState(false);
  const mode = useRef<'normal' | 'back'>('normal');
  const services = useMemo(
    () => ({
      ...mockColophonServices,
      readProgress(f: number) {
        if (mode.current === 'normal') {
          setValue(Math.min(99, Math.round(f * 100)));
          setPhase(f >= 0.995 ? 'hold' : 'normal');
        }
      },
    }),
    [],
  );
  const rule: ReadingRuleState = {
    value,
    phase,
    line: phase === 'hold' ? COLOPHON_COPY.rule.hang : phase === 'backwards' ? COLOPHON_COPY.rule.oops : undefined,
  };
  return (
    <Section title="The Colophon">
      <Toggles>
        <Btn label="Rule backwards 2%" onClick={() => { mode.current = 'back'; setPhase('backwards'); setValue((v) => Math.max(0, v - 2)); setTimeout(() => { mode.current = 'normal'; }, 1200); }} />
        <Btn label="Rule hold at 99" onClick={() => { mode.current = 'back'; setValue(99); setPhase('hold'); }} />
        <Btn label="Rule follows scroll" onClick={() => { mode.current = 'normal'; setPhase('normal'); }} />
        <Check label="Extra strokes" on={padded} set={setPadded} />
        <Check label="Fixed it" on={fixed} set={setFixed} />
        <Check label="sp? mark" on={sp} set={setSp} />
        <Check label="Scribble" on={scribble} set={setScribble} />
      </Toggles>
      <div style={{ margin: '0 calc(-1 * clamp(16px, 4vw, 48px))' }}>
        <ColophonView services={services} rule={rule} hours={{ padded, fixed }} proofMark={sp} scribble={scribble} />
      </div>
    </Section>
  );
}

function Gallery() {
  return (
    <>
      {!ONLY || ONLY === 'records' ? <RecordsDemo /> : null}
      {!ONLY || ONLY === 'colophon' ? <ColophonDemo /> : null}
      {!ONLY || ONLY === 'finale' ? <FinaleDemo /> : null}
      {NOLOG ? null : <DevLog />}
    </>
  );
}

mountGallery('Rooms: Records, Colophon, Epilogue', <Gallery />);

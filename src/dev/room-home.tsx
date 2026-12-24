import '../index.css';
import { StrictMode, useEffect, useState, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { ArtDefs } from '../art/ArtDefs';
import { FONT_HREF } from './GalleryShell';
import { DevLog, devLog } from './devlog';
import { HomeView } from '../rooms/home/HomeView';
import { bindHomeServices, mockServices, pullCurtain } from '../rooms/home/services';
import type { CountdownMode, HeroCorrection, HomeTrollState } from '../rooms/home/types';

/*
 * Gallery: Home, "I. The Stage". Full bleed view plus a fixed control panel toggling every troll state.
 * URL: ?reduced=1  ?jam=0.6  ?intro=1  ?panel=0 (hide panel)  ?now=2026-12-24T23:59:50 (fake clock)
 */
const q = new URLSearchParams(location.search);
if (q.get('reduced') === '1') document.documentElement.classList.add('reduce-motion');
if (!document.querySelector('link[data-np-fonts]')) {
  const l = document.createElement('link');
  l.rel = 'stylesheet';
  l.href = FONT_HREF;
  l.dataset.npFonts = '1';
  document.head.append(l);
}

function Chk({ label, on, set }: { label: string; on: boolean; set: (v: boolean) => void }) {
  return (
    <label className="gal-chk">
      <input type="checkbox" checked={on} onChange={(e) => set(e.target.checked)} />
      {label}
    </label>
  );
}

function once(set: (v: boolean) => void, ms: number) {
  set(true);
  window.setTimeout(() => set(false), ms);
}

function Gallery() {
  const [jam, setJam] = useState(Number(q.get('jam') ?? 0.6));
  const [pulls, setPulls] = useState(0);
  const [garland, setGarland] = useState(false);
  const [foot, setFoot] = useState<number | null>(null);
  const [santa, setSanta] = useState(false);
  const [dance, setDance] = useState(false);
  const [corr, setCorr] = useState<HeroCorrection | null>(null);
  const [label, setLabel] = useState<string | null>(null);
  const [jealous, setJealous] = useState(false);
  const [decoy, setDecoy] = useState(false);
  const [chip, setChip] = useState(false);
  const [swing, setSwing] = useState<HomeTrollState['signSwing']>(null);
  const [swap, setSwap] = useState(false);
  const [tip, setTip] = useState(false);
  const [cd, setCd] = useState<CountdownMode>('live');
  const [cookies, setCookies] = useState(0);
  const [gaz, setGaz] = useState(false);
  const [intro, setIntro] = useState(q.get('intro') === '1');
  const [fake, setFake] = useState(q.get('now'));
  const [open, setOpen] = useState(q.get('panel') !== '0');
  useEffect(() => {
    (window as unknown as { __home: unknown }).__home = { setJam, setSanta, setDance, setCorr, setDecoy, setSwap, setTip, setCd, setCookies, setGaz, setGarland, setFoot, setJealous, setLabel };
  }, []);

  const svc = {
    ...mockServices,
    pullRope: () => {
      mockServices.pullRope();
      setPulls((n) => {
        setJam((j) => pullCurtain(j, n));
        return n + 1;
      });
    },
    signHover: (to: NonNullable<HomeTrollState['signSwing']>) => {
      mockServices.signHover(to);
      setSwing(to);
      window.setTimeout(() => setSwing(null), 1000);
    },
    decoy: () => {
      mockServices.decoy();
      once(setChip, 2500);
    },
  };
  const cb = bindHomeServices(svc);

  const props: HomeTrollState = {
    curtainJam: jam,
    curtainIntro: intro,
    garlandOverPlaybill: garland,
    footlightOut: foot,
    santaCrossing: santa,
    treeDancing: dance,
    heroCorrection: corr,
    heroLabel: label,
    heroJealous: jealous,
    decoyVisible: decoy,
    decoyChip: chip,
    signSwing: swing,
    relabelSwap: swap ? ['crate', 'books'] : null,
    crateTipped: tip ? 'crate' : null,
    countdownMode: cd,
    countdownNow: fake ? () => new Date(new Date(fake).getTime() + (Date.now() - T0)) : undefined,
    cookiesOffset: cookies,
    gazetteCorrection: gaz,
  };

  return (
    <>
      <HomeView
        key={String(intro)}
        {...props}
        {...cb}
        onHeroUnwrap={() => svc.unwrapSurprise()}
        onSantaDone={() => setSanta(false)}
        onCurtainIntroDone={() => setIntro(false)}
      />
      {open ? (
        <div className="gal-panel font-sans" data-gallery-toggles="">
          <b>Troll states</b>
          <button onClick={() => setOpen(false)}>hide</button>
          <label className="gal-chk">
            jam {jam.toFixed(2)}
            <input type="range" min={0} max={1} step={0.05} value={jam} onChange={(e) => setJam(Number(e.target.value))} />
          </label>
          <Chk label="garland" on={garland} set={setGarland} />
          <Chk label="footlight 2 out" on={foot === 1} set={(v) => setFoot(v ? 1 : null)} />
          <button onClick={() => setSanta(true)}>Santa crossing</button>
          <Chk label="tree dance" on={dance} set={setDance} />
          <Chk label="hero CLICK ME" on={corr != null} set={(v) => setCorr(v ? { from: 'UNWRAP YOUR SURPRISE', to: 'CLICK ME' } : null)} />
          <Chk label="hero NOT ME" on={label === 'NOT ME'} set={(v) => setLabel(v ? 'NOT ME' : null)} />
          <Chk label="jealous" on={jealous} set={setJealous} />
          <Chk label="decoy" on={decoy} set={setDecoy} />
          <Chk label="swap labels" on={swap} set={setSwap} />
          <Chk label="tip crate" on={tip} set={setTip} />
          <Chk label="cookies -3" on={cookies === -3} set={(v) => setCookies(v ? -3 : 0)} />
          <Chk label="gazette correction" on={gaz} set={setGaz} />
          <button onClick={() => setCd('add-day')}>add day</button>
          <button onClick={() => setCd('count-up')}>count up</button>
          <button onClick={() => setCd('live')}>live</button>
          <button onClick={() => setFake('2026-12-25T09:00:00')}>25 Dec</button>
          <button onClick={() => { setPulls(0); setJam(0.6); }}>re-jam</button>
          <button onClick={() => setIntro(true)}>intro</button>
          <span>pulls {pulls}</span>
        </div>
      ) : (
        <button className="gal-panel gal-panel--tab font-sans" onClick={() => setOpen(true)}>
          troll panel
        </button>
      )}
      <DevLog />
    </>
  );
}
const T0 = Date.now();
void devLog;
const node: ReactNode = (
  <StrictMode>
    <ArtDefs />
    <Gallery />
    <style>{`
      .gal-panel{position:fixed;right:8px;bottom:8px;z-index:9999;max-width:320px;max-height:60vh;overflow:auto;display:flex;flex-wrap:wrap;gap:6px;padding:8px;background:#fbf6ea;border:2px solid #2b1b12;font-size:13px}
      .gal-panel--tab{padding:4px 8px}
      .gal-chk{display:inline-flex;gap:4px;align-items:center;border:1px solid #2b1b12;padding:2px 6px}
    `}</style>
  </StrictMode>
);
const root = document.getElementById('root');
if (root) createRoot(root).render(node);

import { useRef, useState } from 'react';
import { mountGallery, Row, Section, Specimen } from './GalleryShell';
import { ContentsPage, ControlCabinet, Dock, Folio, Footer, MobileBar, PageTurn, PrivacySheet, RunningHead, type BackToTopState, type CabinetSettings, type DockHandle } from '../chrome';
import type { PageId } from '../data/chapters';

const WIDTHS = [1440, 1280, 1024, 390, 360, 320] as const;
const btn = 'font-fell-sc';
const B = ({ on, children, ...p }: { on?: boolean; children: React.ReactNode; onClick: () => void }) => (
  <button type="button" className={btn} onClick={p.onClick} style={{ minHeight: 44, padding: '0 12px', border: '2px solid #2B1B12', background: on ? '#B98A3E' : '#F4EAD5', fontSize: 15 }}>
    {children}
  </button>
);

function Gallery() {
  const [w, setW] = useState<number>(1440);
  const [page, setPage] = useState<PageId>('games');
  const [corr, setCorr] = useState(false);
  const [wrong, setWrong] = useState(false);
  const [turned, setTurned] = useState(false);
  const [swap, setSwap] = useState(false);
  const [silly, setSilly] = useState(false);
  const [btt, setBtt] = useState<BackToTopState>('idle');
  const [cab, setCab] = useState(false);
  const [cx, setCx] = useState(false);
  const [pv, setPv] = useState(false);
  const [settings, setSettings] = useState<CabinetSettings>({ chaosLevel: 'medium', sound: true, music: false, muted: false, motion: 'system' });
  const [muted, setMuted] = useState(false);
  const [music, setMusic] = useState(true);
  const [compact, setCompact] = useState(false);
  const [rage, setRage] = useState(42);
  const [cooling, setCooling] = useState(false);
  const dock = useRef<DockHandle>(null);
  const mobile = w < 768;

  return (
    <>
      <Section title="Controls">
        <Row gap={8}>
          {WIDTHS.map((x) => (
            <B key={x} on={w === x} onClick={() => setW(x)}>{x}</B>
          ))}
          <B on={corr} onClick={() => setCorr(!corr)}>C01 corrections</B>
          <B on={wrong} onClick={() => setWrong(!wrong)}>C02 wrong manicule</B>
          <B on={turned} onClick={() => setTurned(!turned)}>C02 turned</B>
          <B on={swap} onClick={() => setSwap(!swap)}>C04 swap</B>
          <B on={silly} onClick={() => setSilly(!silly)}>silly folio</B>
          {(['idle', 'catch', 'again', 'spin'] as const).map((s) => (
            <B key={s} on={btt === s} onClick={() => setBtt(s)}>top:{s}</B>
          ))}
          <B onClick={() => setCab(true)}>Cabinet</B>
          <B onClick={() => setCx(true)}>Contents page</B>
          <B onClick={() => setPv(true)}>Privacy</B>
        </Row>
      </Section>

      <Section title={`Head, folio and footer in a ${w}px frame`}>
        <div data-frame style={{ width: w, maxWidth: '100%', border: '2px dashed #7C5A24', background: '#E6D6B5' }}>
          <div style={{ position: 'relative' }}>
            {mobile ? (
              <MobileBar current={page} contentsOpen={cx} onOpenContents={() => setCx(true)} onNavigate={setPage} medalDot below={<Folio current={page} onBack={() => setPage('home')} silly={silly ? { crumbs: 1, page: 2 } : null} />} />
            ) : (
              <RunningHead
                current={page}
                onNavigate={setPage}
                labelCorrections={corr ? { wishes: 'Wishes?', shop: 'Shoppe', games: 'Gaymes' } : null}
                maniculeTarget={wrong ? 'shop' : null}
                maniculeTurned={turned}
                swapPair={swap ? ['wishes', 'shop'] : null}
                below={<Folio current={page} onBack={() => setPage('home')} silly={silly ? { crumbs: 1, page: 2 } : null} />}
              />
            )}
          </div>
          <PageTurn routeKey={page}>
            <div style={{ padding: 28, minHeight: 160 }} className="font-fell">
              <h2 style={{ margin: 0, fontSize: 30 }}>Page: {page}</h2>
              <p style={{ fontSize: 17 }}>Click a chapter to watch the page turn.</p>
            </div>
          </PageTurn>
          <Footer current={page} onNavigate={setPage} onOpenCabinet={() => setCab(true)} onOpenStorage={() => setPv(true)} onOpenRules={() => setPv(true)} onBackToTop={() => setBtt('idle')} backToTopState={btt} onBackToTopSpinEnd={() => setBtt('idle')} />
        </div>
      </Section>

      <Section title="Dock">
        <Row gap={8}>
          <B onClick={() => setRage(Math.min(100, rage + 12))}>+12 rage</B>
          <B onClick={() => dock.current?.pill(8, 'Popup closed')}>pill</B>
          <B onClick={() => dock.current?.puff(3)}>steam</B>
          <B on={cooling} onClick={() => setCooling(!cooling)}>COOLING</B>
          <B on={compact} onClick={() => setCompact(!compact)}>compact</B>
        </Row>
        <Row>
          <Specimen label="live" ground="night">
            <Dock ref={dock} placement="inline" layout="plaque" rage={rage} muted={muted} musicOn={music} cooling={cooling} compact={compact} onCompactChange={setCompact} onToggleMute={() => setMuted(!muted)} onToggleMusic={() => setMusic(!music)} onOpenSettings={() => setCab(true)} onReset={() => setRage(0)} />
          </Specimen>
          <Specimen label="rail live" ground="night">
            <Dock placement="inline" layout="rail" rage={rage} muted={muted} musicOn={music} cooling={cooling} compact={compact} onToggleMute={() => setMuted(!muted)} onToggleMusic={() => setMusic(!music)} onOpenSettings={() => setCab(true)} onReset={() => setRage(0)} />
          </Specimen>
        </Row>
        <Row>
          {[0, 15, 35, 55, 80, 100].map((r, i) => (
            <Specimen key={r} label={`level ${i} (${r}%)`} ground="night">
              <Dock placement="inline" layout="plaque" rage={r} level={i} muted={false} musicOn onToggleMute={() => {}} onToggleMusic={() => {}} onOpenSettings={() => {}} onReset={() => {}} autoSteam={false} />
            </Specimen>
          ))}
          <Specimen label="cooling" ground="night">
            <Dock placement="inline" layout="plaque" rage={55} cooling muted onToggleMute={() => {}} musicOn={false} onToggleMusic={() => {}} onOpenSettings={() => {}} onReset={() => {}} autoSteam={false} />
          </Specimen>
        </Row>
      </Section>

      <ControlCabinet open={cab} onClose={() => setCab(false)} settings={settings} onChange={(p) => setSettings({ ...settings, ...p })} onReset={() => setRage(0)} onBurnRecords={async () => {}} onOpenStorage={() => setPv(true)} onOpenRules={() => setPv(true)} />
      <ContentsPage open={cx} current={page} onClose={() => setCx(false)} onNavigate={setPage} onOpenCabinet={() => setCab(true)} onOpenStorage={() => setPv(true)} onOpenRules={() => setPv(true)} />
      <PrivacySheet open={pv} onClose={() => setPv(false)} />
    </>
  );
}

mountGallery('chrome-visuals', <Gallery />);

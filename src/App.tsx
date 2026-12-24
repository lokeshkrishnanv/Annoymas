import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArtDefs } from './art/ArtDefs';
import { ContentsPage, ControlCabinet, Dock, Folio, Footer, MobileBar, PageTurn, PrivacySheet, RunningHead, type BackToTopState, type CabinetSettings, type DockHandle, type PrivacyTopic } from './chrome';
import { chaos, useChaos, useChaosEngine, type PageId } from './core/engine';
import { useIsMobile, isReducedMotion } from './core/motion';
import { SILLY_CRUMBS, SILLY_PAGES } from './data/copy/nav';
import { ControlRendererContext } from './rooms/kit';
import { ROUTES } from './routes';
import { trollControlRenderer } from './ui/trollRenderer';
import { EffectsLayer } from './effects/EffectsLayer';
import { ProofMarksLayer } from './effects/ProofMarksLayer';
import { ElfLayer } from './elf/ElfLayer';
import { PopupLayer } from './popups/PopupLayer';
import { LoaderLayer } from './loaders/LoaderLayer';
import { InterstitialLayer } from './overlays/InterstitialLayer';
import { ProclamationLayer } from './overlays/ProclamationLayer';

/* The page being set in type: shown while a route chunk loads. */
function ComposingRoom() {
  return (
    <div className="app-composing font-fell" role="status">
      <p className="font-fell-sc">Composing the page</p>
    </div>
  );
}

const BACK_TO_TOP_LABELS = ['CLICK AGAIN, IT MISSED', 'ONE MORE TIME', 'NEARLY THERE'] as const;

function useSillyFolio() {
  const folio = useChaos((s) => s.cosmetics.folio);
  const page = useChaos((s) => s.page);
  return useMemo(() => {
    if (!folio || folio.page !== page) return null;
    const c = SILLY_CRUMBS.findIndex((x) => x.crumbs[0] === folio.crumbs[0]);
    const p = SILLY_PAGES.findIndex((t) => new RegExp(`^${t.replace(/[.()+?]/g, '\\$&').replace('{n}', '\\d+')}$`).test(folio.pageLabel));
    return { crumbs: Math.max(0, c), page: Math.max(0, p), list: folio.crumbs };
  }, [folio, page]);
}

export default function App() {
  useChaosEngine();
  const page = useChaos((s) => s.page);
  const rage = useChaos((s) => s.rage);
  const rageLevel = useChaos((s) => s.rageLevel);
  const cooling = useChaos((s) => s.cooling);
  const again = useChaos((s) => s.rageAgain != null);
  const pills = useChaos((s) => s.ragePills);
  const settings = useChaos((s) => s.settings);
  const ui = useChaos((s) => s.ui);
  const gameActive = useChaos((s) => s.game.active != null);
  const cosmetics = useChaos((s) => s.cosmetics);
  const achievements = useChaos((s) => s.achievements.length);
  const mobile = useIsMobile();
  const silly = useSillyFolio();

  const dock = useRef<DockHandle>(null);
  const seenPill = useRef(0);
  const [compactOwn, setCompactOwn] = useState(() => typeof window !== 'undefined' && !!window.matchMedia?.('(max-width: 1100px), (max-height: 480px)').matches);
  const [topic, setTopic] = useState<PrivacyTopic>('storage');
  const [btt, setBtt] = useState<BackToTopState>('idle');
  const bttCount = useRef(0);

  useEffect(() => {
    for (const p of pills) {
      if (p.n > seenPill.current) {
        seenPill.current = p.n;
        dock.current?.pill(p.amount, p.reason);
      }
    }
  }, [pills]);

  useEffect(() => {
    window.scrollTo(0, 0);
    setBtt('idle');
    bttCount.current = 0;
  }, [page]);

  const navigate = useCallback((to: PageId) => chaos.navigate(to, 'nav'), []);
  const linkTo = useCallback((to: PageId) => chaos.navigate(to, 'link'), []);
  const safeTo = useCallback((to: PageId) => {
    chaos.openContents(false);
    chaos.navigate(to, 'safe');
  }, []);
  const openPrivacy = useCallback((t: PrivacyTopic) => {
    setTopic(t);
    chaos.openPrivacy(true);
  }, []);
  const openCabinet = useCallback(() => chaos.openCabinet(true), []);

  const onBackToTop = useCallback(() => {
    bttCount.current += 1;
    const go = () => window.scrollTo({ top: 0, behavior: isReducedMotion() ? 'auto' : 'smooth' });
    if (bttCount.current === 1 && rageLevel >= 2) {
      setBtt('again');
      return;
    }
    setBtt('spin');
    go();
  }, [rageLevel]);

  const cabinet: CabinetSettings = useMemo(
    () => ({ chaosLevel: settings.chaos, sound: settings.sfx, music: settings.music, muted: settings.muted, motion: settings.motion }),
    [settings],
  );
  const onCabinetChange = useCallback((p: Partial<CabinetSettings>) => {
    if (p.chaosLevel) chaos.setChaos(p.chaosLevel);
    if (p.sound !== undefined) chaos.setSfx(p.sound);
    if (p.music !== undefined) chaos.setMusic(p.music);
    if (p.muted !== undefined) chaos.setMuted(p.muted);
    if (p.motion) chaos.setMotion(p.motion);
  }, []);

  const Room = ROUTES[page];
  const folio = (
    <Folio
      current={page}
      onBack={() => chaos.goBack()}
      silly={silly ? { crumbs: silly.crumbs, page: silly.page } : null}
      onSillyCrumb={(c) => chaos.crumbClick(Math.max(0, silly?.list.indexOf(c) ?? 0))}
    />
  );
  const swap = cosmetics.swap ? ([cosmetics.swap.a, cosmetics.swap.b] as const) : null;

  return (
    <ControlRendererContext.Provider value={trollControlRenderer}>
      <ArtDefs />
      <a className="skip-link font-fell-sc" href="#story" onClick={(e) => { e.preventDefault(); document.getElementById('story')?.focus(); }}>
        Skip to the story
      </a>
      <div className="app-page" data-page={page}>
        {mobile ? (
          <MobileBar current={page} contentsOpen={ui.contents} onOpenContents={() => chaos.openContents(true)} onNavigate={navigate} medalDot={achievements > 0} below={folio} />
        ) : (
          <RunningHead
            current={page}
            onNavigate={navigate}
            labelCorrections={Object.keys(cosmetics.labels).length ? cosmetics.labels : null}
            maniculeTarget={cosmetics.manicule?.wrong ?? null}
            maniculeTurned={cosmetics.manicule?.pointAtUser ?? false}
            swapPair={swap}
            medalDot={achievements > 0}
            contentsOpen={ui.contents}
            onContentsOpenChange={(o) => chaos.openContents(o)}
            below={folio}
          />
        )}
        <main id="story" tabIndex={-1} className="app-main" data-sheet-inert>
          <PageTurn routeKey={page}>
            <Suspense fallback={<ComposingRoom />}>
              <Room />
            </Suspense>
          </PageTurn>
          <ProofMarksLayer />
        </main>
        <Footer
          current={page}
          onNavigate={linkTo}
          onOpenCabinet={openCabinet}
          onOpenStorage={() => openPrivacy('storage')}
          onOpenRules={() => openPrivacy('rules')}
          onBackToTop={onBackToTop}
          backToTopState={btt}
          backToTopLabel={BACK_TO_TOP_LABELS[0]}
          onBackToTopSpinEnd={() => setBtt('idle')}
        />
      </div>
      <EffectsLayer />
      <ElfLayer />
      <PopupLayer />
      <LoaderLayer />
      <InterstitialLayer />
      <ProclamationLayer />
      <ControlCabinet
        open={ui.cabinet}
        onClose={() => chaos.openCabinet(false)}
        settings={cabinet}
        onChange={onCabinetChange}
        onReset={() => chaos.reset()}
        onBurnRecords={() => chaos.burnRecords()}
        onOpenStorage={() => openPrivacy('storage')}
        onOpenRules={() => openPrivacy('rules')}
      />
      <ContentsPage
        open={ui.contents && mobile}
        current={page}
        onClose={() => chaos.openContents(false)}
        onNavigate={safeTo}
        onOpenCabinet={openCabinet}
        onOpenStorage={() => openPrivacy('storage')}
        onOpenRules={() => openPrivacy('rules')}
      />
      <PrivacySheet open={ui.privacy} onClose={() => chaos.openPrivacy(false)} topic={topic} />
      <Dock
        ref={dock}
        rage={rage}
        level={rageLevel as 0 | 1 | 2 | 3 | 4 | 5}
        muted={settings.muted}
        musicOn={settings.music}
        cooling={cooling}
        again={again}
        compact={gameActive || compactOwn}
        onCompactChange={setCompactOwn}
        cabinetOpen={ui.cabinet}
        onToggleMute={() => chaos.toggleMute()}
        onToggleMusic={() => chaos.setMusic(!settings.music)}
        onOpenSettings={() => chaos.openCabinet(!ui.cabinet)}
        onReset={() => chaos.reset()}
      />
    </ControlRendererContext.Provider>
  );
}

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { chaos, useChaos } from '../../core/engine';
import type { VisualView } from '../../core/engine';
import { LOADERS } from '../../data/copy/loaders';
import { BROADSIDE_BY_ORDER, HERO_BROADSIDE } from '../../data/copy/popups';
import { HOME_BRIEF_TAPES, HOME_FINE_MEMO } from '../../data/copy/home';
import { HomeView } from './HomeView';
import { HOME_TIMINGS } from './services';
import { HOME_ART } from './StageArt';
import type { BriefId, CountdownMode, HomeDestination } from './types';

/*
 * Chapter I wiring (wire-home). The engine owns every timer: the session-open timeline and the repeat
 * entry script (sections.ts) put V01 curtain, V04 flyby, V05 dance and the footlight signal into state,
 * and this route maps them onto the view's troll-state props. The hero ticket's ladder, proof correction,
 * jealous label and decoy are drawn by the TrollButton renderer (key home:hero-cta), so none of those
 * props are passed. The garland (V01 garland) is drawn by the effects layer over [data-chaos-coverable="home:playbill"].
 */

let introPlayed = false;
const FOOTLIGHTS = 4;

type V<T extends VisualView['type']> = Extract<VisualView, { type: T }>;

async function unwrapSurprise(): Promise<void> {
  const c = LOADERS.L01;
  await chaos.progress({
    id: c.id,
    surface: 'overlay',
    title: c.title,
    climbLines: c.climbLines,
    hangLines: c.hangLines,
    hangMs: c.hangMs ?? undefined,
    backslide: c.backslide,
    result: c.result,
    prevLabel: 'Home',
  });
  await chaos.open(
    {
      kind: 'broadside',
      title: HERO_BROADSIDE.title,
      body: HERO_BROADSIDE.body,
      byOrder: BROADSIDE_BY_ORDER,
      dramatic: true,
      actions: [{ label: HERO_BROADSIDE.action, value: 'continue', tone: 'primary', again: HERO_BROADSIDE.actionAgain }],
    },
    { source: 'flow', slot: 'centre', autoMs: null },
  );
  chaos.completeChallenge('hero:unwrap');
}

export default function HomeRoute() {
  const visuals = useChaos((s) => s.visuals);
  const clicks = useChaos((s) => s.stats.buttonClicks);
  const footSignal = useChaos((s) => s.signals['home:footlight'] ?? null);

  const curtain = visuals.find((v): v is V<'V01'> => v.type === 'V01' && v.variant === 'curtain');
  const flyby = visuals.some((v) => v.type === 'V04' && v.context === 'home');
  const dance = visuals.some((v) => v.type === 'V05');

  const [intro, setIntro] = useState(() => !introPlayed);
  const [footOut, setFootOut] = useState<number | null>(null);
  const lastFoot = useRef(0);
  useEffect(() => {
    if (!footSignal || footSignal.n === lastFoot.current) return;
    lastFoot.current = footSignal.n;
    setFootOut((footSignal.n * 3 + 1) % FOOTLIGHTS);
  }, [footSignal]);

  const [signSwing, setSignSwing] = useState<HomeDestination | null>(null);
  const [countdownMode, setCountdownMode] = useState<CountdownMode>('live');
  const [cookiesOffset, setCookiesOffset] = useState(0);
  const timers = useRef<number[]>([]);
  const hovers = useRef(0);
  const countedUp = useRef(false);
  const cookiesBack = useRef(false);
  useEffect(
    () => () => {
      for (const t of timers.current) window.clearTimeout(t);
      timers.current = [];
    },
    [],
  );
  const later = useCallback((fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  }, []);

  const callbacks = useMemo(
    () => ({
      onHeroUnwrap: unwrapSurprise,
      onDecoyClick: () => {},
      onPullRope: () => chaos.pullCurtain(),
      onTreePoke: () => chaos.pokeTree(),
      onSignHover: (to: HomeDestination) => {
        setSignSwing(to);
        later(() => setSignSwing(null), HOME_TIMINGS.signSwingMs);
      },
      onFinePrint: () => {
        if (chaos.session.flags.finePrintMemo) return;
        chaos.session.flags.finePrintMemo = true;
        chaos.markSession();
        void chaos.open(
          {
            kind: 'memo',
            header: HOME_FINE_MEMO.header,
            title: HOME_FINE_MEMO.title,
            body: HOME_FINE_MEMO.body,
            pair: null,
            actions: [{ label: HOME_FINE_MEMO.action, value: 'ok', tone: 'primary' }],
          },
          { source: 'ambient', autoMs: 6000 },
        );
      },
      onBriefClick: (id: BriefId) => {
        chaos.tape(HOME_BRIEF_TAPES[id]);
        if (id === 'cookies' && !cookiesBack.current) {
          cookiesBack.current = true;
          setCookiesOffset(-3);
        }
      },
      onCountdownHover: () => {
        hovers.current += 1;
        if (hovers.current === 1) {
          setCountdownMode('add-day');
          later(() => setCountdownMode('live'), HOME_TIMINGS.countdownAddDayMs);
        } else if (!countedUp.current) {
          countedUp.current = true;
          setCountdownMode('count-up');
          later(() => setCountdownMode('live'), HOME_TIMINGS.countdownCountUpMs);
        }
      },
      onNavigate: (to: HomeDestination) => chaos.navigate(to, 'link'),
      onCurtainIntroDone: () => {
        introPlayed = true;
        setIntro(false);
      },
      onStageLeave: () => {
        chaos.visuals.treeDance('scroll');
      },
      onStamp: () => chaos.sfx('thunk'),
    }),
    [later],
  );

  return (
    <HomeView
      {...callbacks}
      art={HOME_ART}
      curtainIntro={intro}
      curtainJam={curtain ? Math.max(0, 1 - curtain.open) : 0}
      footlightOut={footOut}
      santaCrossing={flyby}
      treeDancing={dance}
      signSwing={signSwing}
      countdownMode={countdownMode}
      cookiesOffset={cookiesOffset}
      visitorClicks={41 + clicks}
    />
  );
}

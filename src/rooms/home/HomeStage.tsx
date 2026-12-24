import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { useCanHover, useMediaQuery, useReducedMotionPref } from '../../core/motion';
import { Control } from '../kit';
import { HOME_SIGNPOST } from '../../data/copy/home';
import { StarField, STARS_DESKTOP, STARS_MOBILE, Moon } from '../../art/scenes/stage/Sky';
import { Mountains } from '../../art/scenes/stage/Mountains';
import { Village } from '../../art/scenes/stage/Village';
import { Snowbank } from '../../art/scenes/stage/Snowbank';
import { Signpost } from '../../art/scenes/stage/Signpost';
import { CurtainSet, Valance } from '../../art/scenes/stage/Curtains';
import { ProsceniumFrame, TitleBoard, ValanceStrip } from '../../art/scenes/stage/Proscenium';
import { Footlights, StageLip } from '../../art/scenes/stage/StageLip';
import { SantaRod, SantaWasHere } from '../../art/scenes/stage/SantaRod';
import { StageTree } from '../../art/scenes/stage/StageTree';
import { BARE_CONTROL } from '../../art/scenes/stage/bare';
import { HomeHeading } from './HomeHeading';
import { Playbill } from './Playbill';
import { useOffscreen, useParallax } from './useStageMotion';
import type { HomeViewProps } from './types';

/*
 * Chapter I, "The Stage" (spec 8.1): a Victorian paper toy theatre showing the North Pole at night.
 * Desktop (1024 and up): gold proscenium, an arched opening inset 6.6% / 96 px / 46 px, gathered
 * curtains at most 18% of the opening each, the heading and playbill in one column that starts 40 px
 * clear of the widest curtain (critic 15) and never closer than 350 px to the left edge (the dock zone),
 * the stage lip with four footlights. Portrait (below 1024): a 64 px valance strip, an arched card with
 * 16 px velvet edges, the playbill overlapping the scene by 120 px.
 * Scenery layers carry data-depth for pointer parallax (off for touch and reduced motion).
 */

export interface HomeStageArt {
  /** Hero tree: defaults to the stage stand-in. W2b may pass props HeroTree. */
  tree?: (state: { dancing: boolean; blink: boolean }) => ReactNode;
  /** Rod puppet art: defaults to the stand-in. W2b may pass the characters Sleigh rod variant. */
  sleigh?: ReactNode;
  /** Garland art for the playbill troll. */
  garland?: ReactNode;
}

type StageProps = Pick<
  HomeViewProps,
  | 'curtainJam'
  | 'curtainIntro'
  | 'garlandOverPlaybill'
  | 'footlightOut'
  | 'santaCrossing'
  | 'treeDancing'
  | 'heroCorrection'
  | 'heroLabel'
  | 'heroJealous'
  | 'decoyVisible'
  | 'decoyChip'
  | 'signSwing'
  | 'onHeroUnwrap'
  | 'onHeroHover'
  | 'onHeroRest'
  | 'onHeroLeave'
  | 'onDecoyClick'
  | 'onPullRope'
  | 'onTreePoke'
  | 'onSignHover'
  | 'onFinePrint'
  | 'onNavigate'
  | 'onSantaDone'
  | 'onCurtainIntroDone'
  | 'onStageLeave'
> & { art?: HomeStageArt };

function useLatestFn<T extends (...a: never[]) => unknown>(fn: T | undefined) {
  const r = useRef(fn);
  r.current = fn;
  return r;
}

export function HomeStage(p: StageProps) {
  const reduced = useReducedMotionPref();
  const canHover = useCanHover();
  const portrait = useMediaQuery('(max-width: 1023.98px)');
  const stageRef = useRef<HTMLElement>(null);
  const frontRef = useRef<HTMLDivElement>(null);
  useParallax(stageRef, canHover && !reduced);
  useOffscreen(stageRef, p.onStageLeave);

  // V04 crossing: measured against the ticket so Santa passes in front of it
  const [cross, setCross] = useState<{ y: number; key: number } | null>(null);
  const [stamp, setStamp] = useState(0);
  const done = useLatestFn(p.onSantaDone);
  useLayoutEffect(() => {
    if (!p.santaCrossing) {
      setCross(null);
      return;
    }
    if (reduced) {
      setStamp((n) => n + 1);
      const t = window.setTimeout(() => {
        setStamp(0);
        done.current?.();
      }, 2000);
      return () => window.clearTimeout(t);
    }
    const front = frontRef.current;
    const ticket = stageRef.current?.querySelector('[data-hero-slot]');
    let y = 0.62;
    if (front && ticket) {
      const fr = front.getBoundingClientRect();
      const tr = ticket.getBoundingClientRect();
      y = (tr.top + tr.height / 2 - fr.top) / Math.max(1, fr.height);
    }
    setCross({ y: Math.max(0.3, Math.min(0.9, y)), key: Date.now() });
    return undefined;
  }, [p.santaCrossing, reduced, done]);

  // tree poke: a local 4 to 8deg wobble (click feedback, 280 ms)
  const [poke, setPoke] = useState(0);
  useEffect(() => {
    if (!poke) return;
    const t = window.setTimeout(() => setPoke(0), 320);
    return () => window.clearTimeout(t);
  }, [poke]);

  const dancing = Boolean(p.treeDancing) && !reduced;
  const blink = Boolean(p.treeDancing) && reduced;
  const treeArt = p.art?.tree ? p.art.tree({ dancing, blink }) : <StageTree dancing={dancing} blink={blink} />;

  const playbill = (
    <Playbill
      compact={portrait}
      heroLabel={p.heroLabel}
      heroCorrection={p.heroCorrection}
      heroJealous={p.heroJealous}
      decoyVisible={p.decoyVisible}
      decoyChip={p.decoyChip}
      garland={p.garlandOverPlaybill}
      garlandArt={p.art?.garland}
      onHeroUnwrap={p.onHeroUnwrap}
      onHeroHover={p.onHeroHover}
      onHeroRest={p.onHeroRest}
      onHeroLeave={p.onHeroLeave}
      onDecoyClick={p.onDecoyClick}
      onFinePrint={p.onFinePrint}
    />
  );

  return (
    <section
      ref={stageRef}
      className={`hm-stage${portrait ? ' hm-stage--portrait' : ''}${reduced ? ' is-reduced' : ''}`}
      aria-labelledby="hm-title"
    >
      {portrait ? <ValanceStrip /> : <ProsceniumFrame />}
      {portrait ? null : <TitleBoard />}

      <div className="hm-aperture">
        <div className="hm-opening">
          <StarField className="hm-layer hm-layer--stars" stars={portrait ? STARS_MOBILE : STARS_DESKTOP} />
          <div className="hm-layer hm-layer--moon" data-depth="4" data-proof-slot="4">
            <Moon className="hm-moon" />
          </div>
          <SantaRod className={`hm-layer hm-layer--santa${cross || stamp ? ' is-away' : ''}`} art={p.art?.sleigh} />
          {portrait ? <HomeHeading /> : null}
          <div className="hm-layer hm-layer--mountains" data-depth="6">
            <Mountains className="hm-fill" />
          </div>
          <div className="hm-layer hm-layer--village" data-depth="10" data-proof-slot="5">
            <Village className="hm-fill" />
          </div>
          <div className="hm-layer hm-layer--tree" data-depth="14">
            <Control
              trollKey="home:tree"
              kind="decor"
              variant="link"
              label="Poke the Christmas tree"
              look={{ bare: true }}
              className={`hm-treebtn${poke ? ' is-poked' : ''}`}
              style={BARE_CONTROL}
              action={() => {
                setPoke(Date.now());
                p.onTreePoke?.();
              }}
            >
              {treeArt}
            </Control>
          </div>
          <div className="hm-layer hm-layer--snow" data-depth="18">
            <Snowbank className="hm-fill" />
          </div>
          {portrait ? null : (
            <div className="hm-layer hm-layer--sign" data-depth="14">
              <Signpost
                boards={HOME_SIGNPOST}
                swing={reduced ? null : p.signSwing}
                onNavigate={(to) => p.onNavigate(to, 'signpost')}
                onHover={p.onSignHover}
              />
            </div>
          )}
        </div>

        <div className="hm-front" ref={frontRef}>
          {cross ? (
            <div
              key={cross.key}
              className="hm-crossing"
              style={{ '--cross-y': `${(cross.y * 100).toFixed(1)}%` } as CSSProperties}
              onAnimationEnd={(e) => {
                if (e.target !== e.currentTarget) return;
                setCross(null);
                done.current?.();
              }}
            >
              <SantaRod className="hm-crossing__rod" art={p.art?.sleigh} />
            </div>
          ) : null}
          <CurtainSet
            jam={p.curtainJam ?? 0}
            intro={p.curtainIntro}
            compact={portrait}
            reduced={reduced}
            onPullRope={p.onPullRope}
            onIntroDone={p.onCurtainIntroDone}
          />
          {portrait ? null : <Valance className="hm-valance" />}
        </div>
        <span className="hm-aperture__rim" aria-hidden="true" />
      </div>

      {portrait ? (
        playbill
      ) : (
        <div className="hm-bill">
          <HomeHeading />
          {playbill}
        </div>
      )}

      {portrait ? null : (
        <StageLip className="hm-stage__lip">
          <Footlights out={p.footlightOut ?? null} />
        </StageLip>
      )}

      {stamp ? <SantaWasHere className="hm-stage__stamp" /> : null}
    </section>
  );
}

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Control } from '../kit';
import { ProofCorrection } from '../../ui/ProofCorrection';
import { HOME_DECOY, HOME_HERO, HOME_PLAYBILL } from '../../data/copy/home';
import { BARE_CONTROL } from '../../art/scenes/stage/bare';
import type { HeroCorrection } from './types';

/*
 * The playbill (spec 8.1): an ivory card hung on two kraft ropes from the fly loft, rotated -1.2deg with
 * --shadow-lift. Fell SC kicker, Franklin copy, the red hero ticket (trollKey home:hero-cta) and the
 * fine print. The paper decoy ticket appears only when the engine asks (ladder step 1 on touch and
 * keyboard). The garland troll hangs over the copy only, never over the tickets.
 */

export interface PlaybillProps {
  heroLabel?: string | null;
  heroCorrection?: HeroCorrection | null;
  heroJealous?: boolean;
  decoyVisible?: boolean;
  decoyChip?: boolean;
  garland?: boolean;
  /** Garland art; defaults to the stand-in below (props Garland when it ships). */
  garlandArt?: ReactNode;
  /** Mobile: full-width ticket. */
  compact?: boolean;
  onHeroUnwrap: () => void | Promise<void>;
  onHeroHover?: () => void;
  onHeroRest?: () => void;
  onHeroLeave?: () => void;
  onDecoyClick?: () => void;
  onFinePrint?: () => void;
}

/** Stand-in V01 garland: a gold bead string drooping between two nails, three baubles (spec 7.15). */
export function PlaybillGarland() {
  const beads = 'M6 10 C70 70 150 84 200 84 C250 84 330 70 394 10';
  return (
    <svg className="hm-garland__art" viewBox="0 0 400 130" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <path d={beads} fill="none" stroke="#2B1B12" strokeWidth="7" strokeDasharray="0 10" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      <path d={beads} fill="none" stroke="#B98A3E" strokeWidth="4.5" strokeDasharray="0 10" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      {[
        { x: 100, y: 64, c: '#B23A30' },
        { x: 200, y: 84, c: '#B98A3E' },
        { x: 300, y: 64, c: '#1F3D2B' },
      ].map((b, i) => (
        <g key={i}>
          <path d={`M${b.x} ${b.y} V${b.y + 10}`} stroke="#2B1B12" strokeWidth="1.4" />
          <rect x={b.x - 5} y={b.y + 9} width="10" height="7" fill="#B98A3E" stroke="#2B1B12" strokeWidth="1.4" />
          <circle cx={b.x} cy={b.y + 28} r="13" fill={b.c} stroke="#2B1B12" strokeWidth="2.2" />
          <path d={`M${b.x - 8} ${b.y + 26} A 8 8 0 0 1 ${b.x - 2} ${b.y + 20}`} fill="none" stroke="#FBF6EA" strokeWidth="2" strokeLinecap="round" opacity=".8" />
        </g>
      ))}
      <circle cx="6" cy="10" r="4.5" fill="#7C5A24" stroke="#2B1B12" strokeWidth="1.6" />
      <circle cx="394" cy="10" r="4.5" fill="#7C5A24" stroke="#2B1B12" strokeWidth="1.6" />
    </svg>
  );
}

function useLast<T>(value: T | null | undefined): T | null {
  const ref = useRef<T | null>(null);
  if (value != null) ref.current = value;
  return ref.current;
}

export function Playbill({
  heroLabel,
  heroCorrection,
  heroJealous = false,
  decoyVisible = false,
  decoyChip = false,
  garland = false,
  garlandArt,
  compact = false,
  onHeroUnwrap,
  onHeroHover,
  onHeroRest,
  onHeroLeave,
  onDecoyClick,
  onFinePrint,
}: PlaybillProps) {
  const rest = useRef(0);
  useEffect(() => () => window.clearTimeout(rest.current), []);
  const lastCorrection = useLast(heroCorrection);
  const [garlandOn, setGarlandOn] = useState(garland);
  // keep the garland mounted for its 300 ms exit
  useEffect(() => {
    if (garland) {
      setGarlandOn(true);
      return;
    }
    const t = window.setTimeout(() => setGarlandOn(false), 320);
    return () => window.clearTimeout(t);
  }, [garland]);

  const printed = heroJealous ? HOME_HERO.jealous : heroLabel ?? HOME_HERO.printed;
  const overlay = lastCorrection ? (
    <ProofCorrection from={lastCorrection.from} to={lastCorrection.to} show={heroCorrection != null} size={17} />
  ) : undefined;

  return (
    <div className={`hm-playbill${compact ? ' hm-playbill--compact' : ''}`}>
      <span className="hm-playbill__rope hm-playbill__rope--l" aria-hidden="true" />
      <span className="hm-playbill__rope hm-playbill__rope--r" aria-hidden="true" />
      <article className="hm-playbill__card" aria-label="Playbill" data-elf-perch="home-playbill">
        <header className="hm-playbill__kicker">
          <span>{HOME_PLAYBILL.kicker}</span>
          <span>{HOME_PLAYBILL.act}</span>
        </header>
        <div className="hm-playbill__copywrap">
          <p className="hm-playbill__copy" data-chaos-coverable="home:playbill" data-proof-slot="3">
            {HOME_PLAYBILL.body}
          </p>
          {garlandOn ? <div className={`hm-garland${garland ? ' is-in' : ' is-out'}`}>{garlandArt ?? <PlaybillGarland />}</div> : null}
        </div>
        <div className="hm-playbill__tickets">
          <span
            className={`hm-hero${heroJealous ? ' is-jealous' : ''}`}
            data-hero-slot=""
            onPointerEnter={(e) => {
              if (e.pointerType !== 'mouse') return;
              onHeroHover?.();
              window.clearTimeout(rest.current);
              rest.current = window.setTimeout(() => onHeroRest?.(), 600);
            }}
            onPointerLeave={(e) => {
              if (e.pointerType !== 'mouse') return;
              window.clearTimeout(rest.current);
              onHeroLeave?.();
            }}
          >
            <Control
              trollKey={HOME_HERO.trollKey}
              kind="cta"
              essential
              variant="ticket"
              label={HOME_HERO.label}
              look={{ variant: 'red', size: compact ? 'full' : 'lg', stub: 'Admit / One', labelOverlay: overlay }}
              partners={decoyVisible ? [HOME_DECOY.trollKey] : undefined}
              className="hm-hero__ticket"
              action={onHeroUnwrap}
            >
              {printed}
            </Control>
          </span>
          {decoyVisible ? (
            <span className="hm-decoy">
              {decoyChip ? (
                <span className="hm-decoy__chip" role="status">
                  {HOME_DECOY.chip}
                </span>
              ) : null}
              <Control
                trollKey={HOME_DECOY.trollKey}
                kind="decor"
                variant="ticket"
                label={HOME_DECOY.label}
                look={{ bare: true }}
                className="hm-decoy__ticket"
                style={BARE_CONTROL}
                action={() => onDecoyClick?.()}
              >
                <svg className="hm-decoy__paper" viewBox="0 0 220 56" preserveAspectRatio="none" aria-hidden="true" focusable="false">
                  <path
                    d="M8 2 H212 A6 6 0 0 0 218 8 V48 A6 6 0 0 0 212 54 H8 A6 6 0 0 0 2 48 V8 A6 6 0 0 0 8 2 Z"
                    fill="#E6D6B5"
                    stroke="#2B1B12"
                    strokeWidth="1.8"
                    strokeDasharray="5 3"
                    vectorEffect="non-scaling-stroke"
                  />
                  <path d="M58 8 V48" stroke="#5A3A28" strokeWidth="1.5" strokeDasharray="3 3" vectorEffect="non-scaling-stroke" />
                </svg>
                <span className="hm-decoy__stub" aria-hidden="true">
                  <span>{HOME_DECOY.stub[0]}</span>
                  <span>{HOME_DECOY.stub[1]}</span>
                </span>
                <span className="hm-decoy__label">{HOME_DECOY.printed}</span>
              </Control>
            </span>
          ) : null}
        </div>
        <div
          className="hm-playbill__fine"
          onPointerEnter={(e) => {
            if (e.pointerType === 'mouse') onFinePrint?.();
          }}
        >
          <Control
            trollKey="home:fine-print"
            kind="decor"
            variant="link"
            label={HOME_PLAYBILL.fineLabel}
            look={{ bare: true }}
            className="hm-fine"
            style={BARE_CONTROL}
            action={() => onFinePrint?.()}
          >
            <span className="hm-fine__main">{HOME_PLAYBILL.fine}</span> <span className="hm-fine__note">{HOME_PLAYBILL.fineNote}</span>
          </Control>
        </div>
      </article>
    </div>
  );
}

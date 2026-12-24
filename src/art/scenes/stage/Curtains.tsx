import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { HOME_CURTAIN } from '../../../data/copy/home';

/*
 * Velvet (spec 4.5, 7.15, 8.1): burgundy base, folds as stroked paths following the drape (Velvet Shadow
 * 9 to 12 wide, Velvet Highlight 5), gold fringe as a dashed 12 px stroke along the hem.
 * The SVGs stretch (preserveAspectRatio none, desktop) and every stroke is non-scaling, so folds keep
 * their weight at any size.
 *
 * Pieces:
 *  - GatheredCurtain: the tied-back side curtain (left or right).
 *  - Drape: a spread panel. Used for the intro (both panels closed, then they part) and for the
 *    stuck curtain (the right panel jams part-closed over the moon and the tree).
 *  - Valance: 12 swags (configurable) with a gold braid and dashed fringe.
 *  - CurtainSet: composes them and owns the jam / pull / intro motion.
 */

const NS = { vectorEffect: 'non-scaling-stroke' } as const;

export function GatheredCurtain({ side, className, style }: { side: 'left' | 'right'; className?: string; style?: CSSProperties }) {
  return (
    <svg
      className={className}
      style={style}
      viewBox="0 0 230 700"
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
    >
      <g transform={side === 'right' ? 'translate(230 0) scale(-1 1)' : undefined}>
        <path d="M-4 -4 H214 C190 170 120 330 98 432 C112 520 138 630 150 704 H-4 Z" fill="#6B1E2B" />
        <g fill="none" strokeLinecap="round">
          <path {...NS} d="M18 0 C18 160 12 330 10 432 C12 530 18 630 22 700" stroke="#8A2B3B" strokeWidth="4" />
          <path {...NS} d="M52 0 C50 160 34 320 28 432 C34 528 46 630 52 700" stroke="#4A1520" strokeWidth="12" />
          <path {...NS} d="M92 0 C86 170 56 320 46 432 C55 526 72 630 80 700" stroke="#8A2B3B" strokeWidth="5" />
          <path {...NS} d="M128 0 C118 170 76 320 64 432 C76 526 98 630 108 700" stroke="#4A1520" strokeWidth="9" />
          <path {...NS} d="M176 0 C160 150 114 300 92 420" stroke="#4A1520" strokeWidth="7" />
          <path {...NS} d="M154 0 C142 130 104 290 82 424" stroke="#8A2B3B" strokeWidth="3" />
        </g>
        <path {...NS} d="M2 696 H148" fill="none" stroke="#B98A3E" strokeWidth="12" strokeDasharray="2.5 3.5" />
        <path {...NS} d="M214 -4 C190 170 120 330 98 432 C112 520 138 630 150 704" fill="none" stroke="#2B1B12" strokeWidth="2.6" strokeLinejoin="round" />
        {/* tie-back: rope drawn twice (cocoa w+5, gold w), then the tassel */}
        <path {...NS} d="M-6 416 C36 448 84 450 108 426" fill="none" stroke="#2B1B12" strokeWidth="12" strokeLinecap="round" />
        <path {...NS} d="M-6 416 C36 448 84 450 108 426" fill="none" stroke="#B98A3E" strokeWidth="7" strokeLinecap="round" />
        <path {...NS} d="M8 428 C40 446 80 446 100 430" fill="none" stroke="#DDBA72" strokeWidth="2" strokeLinecap="round" />
      </g>
    </svg>
  );
}

/** A spread velvet panel; the leading edge is on the left for side "right" (mirrored for "left"). */
export function Drape({ side, className, style }: { side: 'left' | 'right'; className?: string; style?: CSSProperties }) {
  const folds = Array.from({ length: 10 }, (_, i) => {
    const x = 44 + i * 58;
    return { d: `M${x} 0 C${x + 7} 210 ${x - 7} 470 ${x + 4} 700`, shadow: i % 2 === 0 };
  });
  return (
    <svg className={className} style={style} viewBox="0 0 600 700" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <g transform={side === 'left' ? 'translate(600 0) scale(-1 1)' : undefined}>
        <path d="M0 -4 H604 V704 H20 C10 640 28 560 14 470 C4 380 26 300 12 200 C4 120 18 60 0 -4 Z" fill="#6B1E2B" />
        <g fill="none" strokeLinecap="round">
          {folds.map((f, i) => (
            <path key={i} {...NS} d={f.d} stroke={f.shadow ? '#4A1520' : '#8A2B3B'} strokeWidth={f.shadow ? 11 : 5} />
          ))}
          <path {...NS} d="M26 0 C36 200 30 460 34 700" stroke="#4A1520" strokeWidth="9" />
        </g>
        <path {...NS} d="M18 690 H604" fill="none" stroke="#B98A3E" strokeWidth="12" strokeDasharray="2.5 3.5" />
        <path {...NS} d="M0 -4 C18 60 4 120 12 200 C26 300 4 380 14 470 C28 560 10 640 20 704" fill="none" stroke="#2B1B12" strokeWidth="2.6" />
      </g>
    </svg>
  );
}

/** Swag valance: a flat band with a gold braid, then n swags with a dashed gold fringe. */
export function Valance({
  swags = 12,
  className,
  style,
}: {
  swags?: number;
  className?: string;
  style?: CSSProperties;
}) {
  const W = 1250;
  const top = 44;
  const dip = 38;
  const w = W / swags;
  let edge = `M0 ${top}`;
  const inner: string[] = [];
  const hi: string[] = [];
  for (let i = 0; i < swags; i++) {
    const x0 = i * w;
    const x1 = x0 + w;
    edge += ` Q${(x0 + w / 2).toFixed(1)} ${top + dip * 2} ${x1.toFixed(1)} ${top}`;
    inner.push(`M${(x0 + w * 0.16).toFixed(1)} ${top + 4} Q${(x0 + w / 2).toFixed(1)} ${top + dip * 1.45} ${(x1 - w * 0.16).toFixed(1)} ${top + 4}`);
    hi.push(`M${(x0 + w * 0.26).toFixed(1)} ${top - 4} Q${(x0 + w / 2).toFixed(1)} ${top + dip * 0.7} ${(x1 - w * 0.26).toFixed(1)} ${top - 4}`);
  }
  return (
    <svg className={className} style={style} viewBox={`0 0 ${W} 128`} preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <path d={`M-4 -4 H${W + 4} V${top} H${W}${reverseSwags(swags, W, top, dip)} H-4 Z`} fill="#6B1E2B" />
      <g fill="none" strokeLinecap="round">
        {inner.map((d, i) => (
          <path key={`i${i}`} {...NS} d={d} stroke="#4A1520" strokeWidth="6" />
        ))}
        {hi.map((d, i) => (
          <path key={`h${i}`} {...NS} d={d} stroke="#8A2B3B" strokeWidth="3" />
        ))}
      </g>
      <path {...NS} d={edge} fill="none" stroke="#B98A3E" strokeWidth="12" strokeDasharray="2.5 3.5" />
      <path {...NS} d={edge} fill="none" stroke="#2B1B12" strokeWidth="2.2" />
      <path {...NS} d={`M0 ${top - 22} H${W}`} stroke="#2B1B12" strokeWidth="8" />
      <path {...NS} d={`M0 ${top - 22} H${W}`} stroke="#B98A3E" strokeWidth="4.5" />
      <path {...NS} d={`M0 ${top - 22} H${W}`} stroke="#DDBA72" strokeWidth="1.2" strokeDasharray="6 5" />
    </svg>
  );
}

/** Swag edge from right to left, so the body can be closed as one path. */
function reverseSwags(swags: number, W: number, top: number, dip: number): string {
  const w = W / swags;
  let d = '';
  for (let i = swags - 1; i >= 0; i--) {
    const x0 = i * w;
    d += ` Q${(x0 + w / 2).toFixed(1)} ${top + dip * 2} ${x0.toFixed(1)} ${top}`;
  }
  return d;
}

/* ------------------------------------------------------------------ CurtainSet */

export interface CurtainSetProps {
  /** Stuck curtain: how far the right panel is closed, 0 (open) to 1 (fully closed). Spec V01 uses 0.6. */
  jam: number;
  /** When true at mount the curtains start closed on the title board and part over 900 ms. */
  intro?: boolean;
  /** Mobile composition: gathered curtains become 16 px velvet edges. */
  compact?: boolean;
  reduced?: boolean;
  onPullRope?: () => void;
  /** Fires once the intro parting has finished (or immediately in reduced motion). */
  onIntroDone?: () => void;
}

type Motion = { f: number; t: number; ease: string };

const EASE_CURTAIN = 'cubic-bezier(.7,0,.3,1)';
const EASE_PAPER = 'cubic-bezier(.2,.8,.2,1)';
const EASE_DROP = 'cubic-bezier(.5,0,.9,.4)';

/**
 * Drives the drapes. Jamming (jam rises from 0) is a fast drop with a clunk. A pull (jam falls but stays
 * above 0) opens 5% further than asked, then slides back: with the engine's net 10% per pull this reads as
 * "opens 15%, slides back 5%" (spec 8.1). Opening to 0 takes 900 ms on the curtain ease.
 */
function useDrapeMotion(jam: number, reduced: boolean): Motion & { clunk: number } {
  const [m, setM] = useState<Motion>({ f: jam, t: 0, ease: EASE_CURTAIN });
  const [clunk, setClunk] = useState(0);
  const prev = useRef(jam);
  useEffect(() => {
    const from = prev.current;
    prev.current = jam;
    if (from === jam) return;
    if (reduced) {
      setM({ f: jam, t: 0, ease: 'linear' });
      return;
    }
    if (jam > from) {
      setM({ f: jam, t: 380, ease: EASE_DROP });
      const id = window.setTimeout(() => setClunk((c) => c + 1), 380);
      return () => window.clearTimeout(id);
    }
    if (jam <= 0) {
      setM({ f: 0, t: 900, ease: EASE_CURTAIN });
      return;
    }
    setM({ f: Math.max(0, jam - 0.05), t: 300, ease: EASE_PAPER });
    const id = window.setTimeout(() => setM({ f: jam, t: 520, ease: EASE_CURTAIN }), 340);
    return () => window.clearTimeout(id);
  }, [jam, reduced]);
  return { ...m, clunk };
}

export function CurtainSet({ jam, intro = false, compact = false, reduced = false, onPullRope, onIntroDone }: CurtainSetProps) {
  const j = Math.max(0, Math.min(1, jam));
  const drape = useDrapeMotion(j, reduced);
  // intro: start closed, part on the next frame
  const [introPhase, setIntroPhase] = useState<'closed' | 'parting' | 'done'>(intro ? 'closed' : 'done');
  const doneRef = useRef(onIntroDone);
  doneRef.current = onIntroDone;
  useEffect(() => {
    if (!intro) return;
    let raf = 0;
    let t = 0;
    if (reduced) {
      t = window.setTimeout(() => {
        setIntroPhase('done');
        doneRef.current?.();
      }, 150);
      return () => window.clearTimeout(t);
    }
    raf = requestAnimationFrame(() => {
      raf = requestAnimationFrame(() => setIntroPhase('parting'));
    });
    t = window.setTimeout(() => {
      setIntroPhase('done');
      doneRef.current?.();
    }, 960);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(t);
    };
    // the intro plays once per mount
  }, []);

  const inIntro = introPhase !== 'done';
  const introF = introPhase === 'closed' ? 1 : 0;
  const rightStyle = inIntro
    ? ({ '--f': introF, transitionDuration: introPhase === 'parting' ? '900ms' : '0ms', transitionTimingFunction: EASE_CURTAIN } as CSSProperties)
    : ({ '--f': drape.f, transitionDuration: `${drape.t}ms`, transitionTimingFunction: drape.ease } as CSSProperties);
  const leftStyle = {
    '--f': inIntro ? introF : 0,
    transitionDuration: introPhase === 'parting' ? '900ms' : '0ms',
    transitionTimingFunction: EASE_CURTAIN,
  } as CSSProperties;

  const jammed = !inIntro && j > 0;

  return (
    <div className={`hm-curtains${compact ? ' hm-curtains--compact' : ''}${reduced ? ' hm-curtains--reduced' : ''}`}>
      <div className={`hm-drape hm-drape--left${inIntro ? ' is-intro' : ''}`} style={leftStyle}>
        <Drape side="left" className="hm-drape__svg" />
      </div>
      <div
        className={`hm-drape hm-drape--right${inIntro ? ' is-intro' : ''}${jammed ? ' is-jammed' : ''}`}
        style={rightStyle}
        data-clunk={drape.clunk}
      >
        <div className="hm-drape__body" key={`clunk-${drape.clunk}`}>
          <Drape side="right" className="hm-drape__svg" />
        </div>
        {jammed ? (
          <div className="hm-rope" key="rope">
            <span className="hm-rope__cord" aria-hidden="true" />
            <button type="button" className="hm-rope__tag" aria-label={HOME_CURTAIN.label} onClick={onPullRope}>
              <span className="hm-rope__eyelet" aria-hidden="true" />
              <span className="hm-rope__text">{HOME_CURTAIN.tag}</span>
            </button>
          </div>
        ) : null}
      </div>
      {!compact ? (
        <>
          <GatheredCurtain side="left" className="hm-curtain hm-curtain--left" />
          <div className="hm-curtain hm-curtain--right" data-elf-perch="home-curtain">
            <GatheredCurtain side="right" className="hm-curtain__svg" />
          </div>
        </>
      ) : (
        <>
          <span className="hm-edge hm-edge--left" aria-hidden="true" />
          <span className="hm-edge hm-edge--right" data-elf-perch="home-curtain" aria-hidden="true" />
        </>
      )}
    </div>
  );
}

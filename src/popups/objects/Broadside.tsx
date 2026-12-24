import { animate as animeAnimate, stagger } from 'animejs';
import { animate, motion, useMotionValue, usePresence, useTransform } from 'framer-motion';
import { useEffect, useId, useLayoutEffect, useMemo, useRef } from 'react';
import { HollySprig, PrintedManicule } from './a/marks';
import { EASE } from './a/motion';
import { StampRow, useCue, useDismiss, useLatest, useReduced, useSeeded, useShake, useTilt } from './a/shared';
import type { PopupAction, PopupObjectBase } from './a/types';

/*
 * Broadside proclamation (spec 7.6 `broadside`): a buff wood-type poster with thick-thin rules,
 * holly ornaments, manicules, four paste creases and one peeling corner, hung between walnut rollers.
 * Entrance (dramatic): unrolls from the top (scaleY 0 to 1, 900 ms ease-curtain) while the bottom roller
 * rides the edge; then the headline words stamp in one by one (90 ms apart, a drum thump each) and the
 * poster jolts once (250 ms). Exit: rolls back up (400 ms).
 * Close: the joke X, a printed "x (close)" (14 px, critic #23) with a full 32 px hit area (44 on touch).
 */

export type BroadsideLineStyle = 'shout' | 'shout-red' | 'shout-small' | 'italic';

export interface BroadsideLine {
  text: string;
  style: BroadsideLineStyle;
}

export interface BroadsideContent {
  /** Wood-type headline lines; each line is set to fill the measure. */
  headline: BroadsideLine[];
  /** Fell italic message between manicules. */
  message?: string;
  /** Authority line. Default "By order of the North Pole". */
  authority?: string;
  actions: PopupAction[];
}

export interface BroadsideProps extends PopupObjectBase {
  content: BroadsideContent;
  /** Increase by one to replay the 250 ms jolt (for example when Tinsel slaps it). */
  shake?: number;
}

/** Split a pool title ("A VERY IMPORTANT CHRISTMAS ANNOUNCEMENT") into wood-type lines. */
export function broadsideHeadline(title: string): BroadsideLine[] {
  const ws = title.trim().split(/\s+/);
  const lines: string[] = [];
  let cur = '';
  for (const w of ws) {
    if (cur && (cur + ' ' + w).length > 13) {
      lines.push(cur);
      cur = w;
    } else cur = cur ? cur + ' ' + w : w;
  }
  if (cur) lines.push(cur);
  const longest = lines.reduce((m, l, i) => (l.length > lines[m].length ? i : m), 0);
  return lines.map((text, i) => ({
    text,
    style: i === longest ? 'shout' : i === (longest + 1) % lines.length && lines.length > 1 ? 'shout-red' : 'shout-small',
  }));
}

const FIT: Record<BroadsideLineStyle, [number, number]> = {
  shout: [28, 76],
  'shout-red': [28, 72],
  'shout-small': [22, 44],
  italic: [20, 34],
};

/** Set each [data-fit] line to fill the measure, between its min and max size. */
function fitLines(measure: HTMLElement) {
  const avail = measure.clientWidth;
  if (!avail) return;
  measure.querySelectorAll<HTMLElement>('[data-fit]').forEach((el) => {
    const [min, max] = (el.dataset.fit ?? '24,72').split(',').map(Number);
    el.style.whiteSpace = 'nowrap';
    el.style.fontSize = '100px';
    const natural = el.scrollWidth || 1;
    const size = Math.max(min, Math.min(max, ((avail * 0.985) / natural) * 100));
    el.style.fontSize = `${size.toFixed(2)}px`;
    // a single very long line on a phone wraps rather than overflowing (320 px rule)
    el.style.whiteSpace = (natural * size) / 100 > avail ? 'normal' : 'nowrap';
  });
}

export function Broadside({ id, content, onClose, onAction, onCue, shake, className, style }: BroadsideProps) {
  const reduced = useReduced();
  const cue = useCue(onCue);
  const { close, act } = useDismiss(onClose, onAction);
  const tilt = useTilt(id, 0, 0.8);
  const titleId = useId();
  const rnd = useSeeded(id, 'stamps');
  const [isPresent, safeToRemove] = usePresence();

  const root = useRef<HTMLDivElement>(null);
  const jolt = useRef<HTMLDivElement>(null);
  const measure = useRef<HTMLDivElement>(null);
  const unroll = useMotionValue(reduced ? 1 : 0);
  const counter = useTransform(unroll, (v) => 1 / Math.max(v, 0.02));
  const reducedRef = useLatest(reduced);
  useShake(jolt, shake, 'jolt');

  const headlineText = useMemo(() => content.headline.map((l) => l.text).join(' '), [content.headline]);

  // fit the wood type to the measure (and again when fonts land or the poster resizes)
  useLayoutEffect(() => {
    const m = measure.current;
    if (!m) return;
    fitLines(m);
    const ro = new ResizeObserver(() => fitLines(m));
    ro.observe(m);
    let alive = true;
    void document.fonts?.ready.then(() => {
      if (alive) fitLines(m);
    });
    return () => {
      alive = false;
      ro.disconnect();
    };
  }, [headlineText]);

  // entrance and exit choreography
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    if (!isPresent) {
      const ctl = reducedRef.current
        ? animate(el, { opacity: 0 }, { duration: 0.15 })
        : animate(unroll, 0, { duration: 0.4, ease: EASE.curtain });
      cue('whoosh');
      void ctl.then(() => safeToRemove?.());
      return () => ctl.stop();
    }
    if (reducedRef.current) {
      unroll.set(1);
      const ctl = animate(el, { opacity: [0, 1], y: [8, 0] }, { duration: 0.15, ease: 'linear' });
      return () => ctl.stop();
    }
    const words = Array.from(el.querySelectorAll<HTMLElement>('.pa-bs__word'));
    const rots = words.map(() => Math.round(rnd() * 8 - 4));
    words.forEach((w) => (w.style.opacity = '0'));
    unroll.set(0);
    cue('whoosh');
    const roll = animate(unroll, 1, { duration: 0.9, ease: EASE.curtain });
    const startMs = 820;
    const stamps = animeAnimate(words, {
      scale: [1.6, 1],
      rotate: (_t?: unknown, i?: number) => [rots[i ?? 0] ?? 0, 0],
      opacity: [0, 1],
      duration: 140,
      ease: 'in(2)',
      delay: stagger(90, { start: startMs }),
    });
    const timers = words.map((_, i) => window.setTimeout(() => cue('thump'), startMs + i * 90 + 130));
    const shakeAt = startMs + words.length * 90 + 160;
    let shakeCtl: { stop: () => void } | null = null;
    timers.push(
      window.setTimeout(() => {
        if (jolt.current) shakeCtl = animate(jolt.current, { x: [0, -6, 5, -4, 3, 0] }, { duration: 0.25, ease: 'linear' });
      }, shakeAt),
    );
    return () => {
      roll.stop();
      stamps.revert();
      timers.forEach((t) => window.clearTimeout(t));
      shakeCtl?.stop();
      words.forEach((w) => (w.style.opacity = ''));
    };
  }, [isPresent, cue, safeToRemove, unroll, reducedRef, rnd]);

  return (
    <div
      ref={root}
      className={['pa-bs', className ?? ''].join(' ').trim()}
      style={{ ...style, rotate: `${tilt}deg` }}
      data-popup="broadside"
      role="dialog"
      aria-labelledby={titleId}
    >
      <div className="pa-bs__jolt" ref={jolt}>
        <span className="pa-roller pa-bs__rod" aria-hidden="true" />
        <motion.div className="pa-bs__sheet" style={{ scaleY: unroll }}>
          <span className="pa-paper-shadow pa-bs__shadow" aria-hidden="true" />
          <div className="pa-bs__paper">
            <svg className="pa-bs__creases" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
              <g fill="none" vectorEffect="non-scaling-stroke">
                <path d="M3 31 L 27 4" stroke="#2B1B12" strokeOpacity=".12" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
                <path d="M3.4 31.6 L 27.4 4.6" stroke="#FBF6EA" strokeOpacity=".5" strokeWidth="1" vectorEffect="non-scaling-stroke" />
                <path d="M62 0 C 61 30 63 64 61.5 100" stroke="#2B1B12" strokeOpacity=".1" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
                <path d="M62.5 0 C 61.5 30 63.5 64 62 100" stroke="#FBF6EA" strokeOpacity=".45" strokeWidth="1" vectorEffect="non-scaling-stroke" />
                <path d="M0 58 C 30 57 70 60 100 57" stroke="#2B1B12" strokeOpacity=".09" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
                <path d="M0 58.6 C 30 57.6 70 60.6 100 57.6" stroke="#FBF6EA" strokeOpacity=".45" strokeWidth="1" vectorEffect="non-scaling-stroke" />
                <path d="M78 100 L 97 74" stroke="#2B1B12" strokeOpacity=".12" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
                <path d="M78.5 100.4 L 97.5 74.4" stroke="#FBF6EA" strokeOpacity=".5" strokeWidth="1" vectorEffect="non-scaling-stroke" />
              </g>
            </svg>
            <div className="pa-bs__scroll">
              <div className="pa-bs__measure" ref={measure}>
                <p className="pa-bs__authority">
                  <HollySprig className="pa-bs__holly" size={40} />
                  <span>{content.authority ?? 'By order of the North Pole'}</span>
                  <HollySprig className="pa-bs__holly" size={40} flip />
                </p>
                <span className="pa-bs__rule pa-bs__rule--thick-thin" aria-hidden="true" />
                <h2 className="pa-bs__headline" id={titleId}>
                  {content.headline.map((line, li) => (
                    <span key={li} className={`pa-bs__line pa-bs__line--${line.style}`} data-fit={FIT[line.style].join(',')}>
                      {line.text.split(' ').map((w, wi, arr) => (
                        <span key={wi}>
                          <span className="pa-bs__word">{w}</span>
                          {wi < arr.length - 1 ? ' ' : null}
                        </span>
                      ))}
                    </span>
                  ))}
                </h2>
                <span className="pa-bs__rule pa-bs__rule--thin-thick" aria-hidden="true" />
                {content.message ? (
                  <p className="pa-bs__message">
                    <PrintedManicule className="pa-bs__fist" size={40} />
                    <span>{content.message}</span>
                    <PrintedManicule className="pa-bs__fist" size={40} flip />
                  </p>
                ) : null}
                <StampRow className="pa-bs__acts" actions={content.actions} onPress={act} />
                <p className="pa-bs__imprint">Printed at the North Pole Press. Posted without permission.</p>
              </div>
            </div>
            <span className="pa-bs__peel" aria-hidden="true" />
          </div>
          <button type="button" className="pa-x pa-bs__x" aria-label="Close" data-chaos-safe="" onClick={close}>
            <span className="pa-bs__x-mark">x</span> <span className="pa-bs__x-word">(close)</span>
          </button>
          <motion.span className="pa-roller pa-bs__roller" style={{ scaleY: counter }} aria-hidden="true" />
        </motion.div>
      </div>
    </div>
  );
}

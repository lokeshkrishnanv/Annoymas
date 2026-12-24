import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useReducedMotionPref } from '../core/motion';
import { cx } from './cx';
import { useLatest } from './useLatest';

/*
 * SplitFlap (spec 8.1 countdown, 7.7 level name): per character, cocoa cards with snow Franklin 700
 * tabular figures and a centre hinge; a changed card drops its top leaf and lands the bottom leaf
 * (rotateX, 120 + 120 = 240 ms). per="line" flips a whole line in its own typography instead (the dock's
 * level name). Reduced motion: instant swap. Screen readers get the plain value.
 */

export interface SplitFlapProps {
  value: string;
  /** Card height in px for per="char". Default 44. */
  size?: number;
  /** char: one card per character. line: the whole value flips as one line, inheriting font and colour. */
  per?: 'char' | 'line';
  /** Called once per change that flips (wave 2 plays the flap clack). */
  onFlip?: () => void;
  className?: string;
  style?: CSSProperties;
}

interface Cell {
  prev: string;
  cur: string;
  flip: number;
}

const NBSP = '\u00A0';

function cellsFor(value: string, old: Cell[]): Cell[] {
  return Array.from(value).map((ch, i) => {
    const c = ch === ' ' ? NBSP : ch;
    const o = old[i];
    if (!o) return { prev: c, cur: c, flip: 0 };
    return o.cur === c ? o : { prev: o.cur, cur: c, flip: o.flip + 1 };
  });
}

export function SplitFlap({ value, size = 44, per = 'char', onFlip, className, style }: SplitFlapProps) {
  const reduced = useReducedMotionPref();
  const [cells, setCells] = useState<Cell[]>(() => cellsFor(value, []));
  const [line, setLine] = useState({ value, flip: 0 });
  const [seen, setSeen] = useState(value);
  if (seen !== value) {
    setSeen(value);
    setCells((old) => cellsFor(value, old));
    setLine((l) => ({ value, flip: l.flip + 1 }));
  }

  const flipCb = useLatest(onFlip);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    flipCb.current?.();
  }, [value, flipCb]);

  if (per === 'line') {
    return (
      <span className={cx('np-flap-line', className)} style={style}>
        <span className="np-sr">{value}</span>
        <span key={line.flip} className="np-flap-line__text" data-flip={line.flip > 0 && !reduced ? 'true' : undefined} aria-hidden="true">
          {line.value}
        </span>
      </span>
    );
  }

  return (
    <span className={cx('np-flap', className)} style={{ '--flap': `${size}px`, ...style } as CSSProperties}>
      <span className="np-sr">{value}</span>
      {cells.map((c, i) => {
        const animate = c.flip > 0 && !reduced;
        return (
          <span key={i} className="np-flap__card" aria-hidden="true">
            <span className="np-flap__half np-flap__half--top">
              <span className="np-flap__glyph">{c.cur}</span>
            </span>
            <span className="np-flap__half np-flap__half--bottom">
              <span className="np-flap__glyph">{animate ? c.prev : c.cur}</span>
            </span>
            {animate ? (
              <>
                <span key={`t${c.flip}`} className="np-flap__leaf np-flap__leaf--top">
                  <span className="np-flap__glyph">{c.prev}</span>
                </span>
                <span key={`b${c.flip}`} className="np-flap__leaf np-flap__leaf--bottom">
                  <span className="np-flap__glyph">{c.cur}</span>
                </span>
              </>
            ) : null}
            <span className="np-flap__hinge" />
          </span>
        );
      })}
    </span>
  );
}

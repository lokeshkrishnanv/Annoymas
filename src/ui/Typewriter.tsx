import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useReducedMotionPref } from '../core/motion';
import { cx } from './cx';
import { useLatest } from './useLatest';

/*
 * Typewriter: types text one character per step (steps(1), 28 ms default; spec 9.3). The untyped rest is laid
 * out invisibly from the start, so lines never reflow while typing. Screen readers get the whole text at once.
 * Reduced motion: instant. onChar fires per character so wave 2 can clack; nothing here plays sound.
 */

export interface TypewriterProps {
  text: string;
  /** Default 28. */
  msPerChar?: number;
  /** Wait before the first character, ms. */
  delay?: number;
  /** false holds at nothing typed; turning it true (again) types from the start. Default true. */
  play?: boolean;
  /** Show a typewriter carriage mark while typing. */
  caret?: boolean;
  onChar?: (index: number, char: string) => void;
  /** Once per run, after the last character (immediately in reduced motion). */
  onDone?: () => void;
  as?: 'span' | 'p' | 'div';
  className?: string;
  style?: CSSProperties;
}

export function Typewriter({
  text,
  msPerChar = 28,
  delay = 0,
  play = true,
  caret = false,
  onChar,
  onDone,
  as = 'span',
  className,
  style,
}: TypewriterProps) {
  const reduced = useReducedMotionPref();
  const [count, setCount] = useState(() => (reduced && play ? text.length : 0));
  const cbs = useLatest({ onChar, onDone });
  const doneFor = useRef<string | null>(null);

  useEffect(() => {
    if (!play) {
      doneFor.current = null;
      setCount(0);
      return undefined;
    }
    const finish = () => {
      if (doneFor.current === text) return;
      doneFor.current = text;
      cbs.current.onDone?.();
    };
    if (reduced || msPerChar <= 0 || text.length === 0) {
      setCount(text.length);
      finish();
      return undefined;
    }
    if (doneFor.current === text) {
      setCount(text.length);
      return undefined;
    }
    setCount(0);
    let i = 0;
    let tick = 0;
    const start = window.setTimeout(() => {
      tick = window.setInterval(() => {
        i += 1;
        setCount(i);
        cbs.current.onChar?.(i - 1, text.charAt(i - 1));
        if (i >= text.length) {
          window.clearInterval(tick);
          finish();
        }
      }, msPerChar);
    }, Math.max(0, delay));
    return () => {
      window.clearTimeout(start);
      window.clearInterval(tick);
    };
  }, [text, play, msPerChar, delay, reduced, cbs]);

  const Tag = as;
  const shown = Math.min(count, text.length);
  const typing = play && shown < text.length;
  return (
    <Tag className={cx('np-typewriter', className)} style={style} data-typing={typing ? 'true' : undefined}>
      <span className="np-sr">{text}</span>
      <span aria-hidden="true">
        {text.slice(0, shown)}
        {caret && typing ? <span className="np-typewriter__caret" /> : null}
        <span className="np-typewriter__rest">{text.slice(shown)}</span>
      </span>
    </Tag>
  );
}

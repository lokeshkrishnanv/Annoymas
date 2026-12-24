import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { ARCADE_COPY } from '../../data/copy/arcade';
import { Bulb, BURN_ORDER_18, useLoopPause, type BulbState } from './bulbs';
import { PlaqueScrews } from '../../art/scenes/arcade/RoomDecor';

/*
 * The wooden marquee "TINSEL'S PENNY ARCADE" (spec 3.4 Games, 8.3 Header; critic #6 fit rule):
 * a walnut frame around a burgundy board, Ultra Brass Highlight letters with a 4 px cocoa hard shadow,
 * 18 bulbs chasing at 6 fps, hung on two brass chains, with the brass sub-plaque below.
 * Troll states are props: burntBulbs (0 to 5, rage wear) and outOfOrder (hovered bulbs spell OUT OF ORDER.).
 */

export interface ArcadeMarqueeProps {
  /** Bulbs burnt out permanently, one per rage level entered (0 to 5). */
  burntBulbs?: number;
  /** The bulbs spell "OUT OF ORDER." (1 s, engine-timed). */
  outOfOrder?: boolean;
  /** Pointer entered the bulb board (an engine hover event decides whether to show OUT OF ORDER). */
  onBulbsHover?: () => void;
  className?: string;
}

type Slot = { left: string; top: string; letter: string };

const F = 'var(--arc-mq-frame)';
function along(i: number, n: number) {
  return `calc(${F} + (100% - 2 * ${F}) * ${((i + 0.5) / n).toFixed(4)})`;
}

/** 18 bulbs clockwise: top left to right (0-5), right side (6-8), bottom right to left (9-14), left side bottom to top (15-17). */
const SLOTS: Slot[] = (() => {
  const top = ARCADE_COPY.outOfOrder.top;
  const bottom = ARCADE_COPY.outOfOrder.bottom;
  const s: Slot[] = [];
  for (let i = 0; i < 6; i++) s.push({ left: along(i, 6), top: `calc(${F} / 2)`, letter: top[i] ?? '' });
  for (let j = 0; j < 3; j++) s.push({ left: `calc(100% - ${F} / 2)`, top: along(j, 3), letter: '' });
  for (let i = 5; i >= 0; i--) s.push({ left: along(i, 6), top: `calc(100% - ${F} / 2)`, letter: bottom[i] ?? '' });
  for (let j = 2; j >= 0; j--) s.push({ left: `calc(${F} / 2)`, top: along(j, 3), letter: '' });
  return s;
})();

function Chain() {
  return (
    <svg className="arc-marquee__chain" viewBox="0 0 12 64" width="12" height="64" aria-hidden="true">
      {[0, 1, 2, 3, 4].map((i) => (
        <ellipse
          key={i}
          cx="6"
          cy={7 + i * 12.5}
          rx={i % 2 ? 2.2 : 4.2}
          ry="6.6"
          fill="none"
          stroke="#2B1B12"
          strokeWidth="3.6"
        />
      ))}
      {[0, 1, 2, 3, 4].map((i) => (
        <ellipse key={`g${i}`} cx="6" cy={7 + i * 12.5} rx={i % 2 ? 2.2 : 4.2} ry="6.6" fill="none" stroke="#B98A3E" strokeWidth="1.8" />
      ))}
    </svg>
  );
}

export function ArcadeMarquee({ burntBulbs = 0, outOfOrder = false, onBulbsHover, className }: ArcadeMarqueeProps) {
  const ref = useRef<HTMLDivElement>(null);
  const loops = useLoopPause(ref);
  const burnt = Math.max(0, Math.min(5, Math.round(burntBulbs)));
  const burntSet = new Set(BURN_ORDER_18.slice(0, burnt));
  const [popping, setPopping] = useState<number | null>(null);
  const prev = useRef(burnt);

  useEffect(() => {
    if (burnt > prev.current) {
      const idx = BURN_ORDER_18[burnt - 1];
      setPopping(idx);
      const t = window.setTimeout(() => setPopping(null), 600);
      prev.current = burnt;
      return () => window.clearTimeout(t);
    }
    prev.current = burnt;
  }, [burnt]);

  return (
    <div ref={ref} className={`arc-marquee${className ? ` ${className}` : ''}`} data-loops={loops} data-out-of-order={outOfOrder ? '' : undefined}>
      <div className="arc-marquee__hang" aria-hidden="true">
        <Chain />
        <Chain />
      </div>
      <div className="arc-marquee__board arc-wood" onPointerEnter={onBulbsHover}>
        <div className="arc-marquee__panel">
          <h1 className="arc-marquee__title" aria-label={ARCADE_COPY.marquee.label}>
            <span className="arc-marquee__small">{ARCADE_COPY.marquee.small}</span>
            <span className="arc-marquee__big">{ARCADE_COPY.marquee.big}</span>
          </h1>
        </div>
        {SLOTS.map((s, i) => {
          let state: BulbState = 'chase';
          if (burntSet.has(i)) state = 'burnt';
          else if (outOfOrder) state = s.letter ? 'letter' : 'off';
          return (
            <Bulb
              key={i}
              phase={i}
              state={state}
              letter={s.letter}
              popping={popping === i}
              className="arc-marquee__bulb"
              style={{ left: s.left, top: s.top } as CSSProperties}
            />
          );
        })}
        {outOfOrder ? (
          <span className="sr-only" role="status">
            {ARCADE_COPY.outOfOrder.label}
          </span>
        ) : null}
      </div>
      <p className="arc-plaque arc-brass">
        <PlaqueScrews />
        <span className="arc-plaque__text">{ARCADE_COPY.plaque}</span>
      </p>
    </div>
  );
}

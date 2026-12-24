import { useEffect, useRef, useState, type CSSProperties, type RefObject } from 'react';
import { Control } from '../kit';
import { ADVENT_COPY, doorDef, type DoorNumber } from '../../data/copy/advent';
import { CARD_UNITS, DOOR_GEOM, numeralSize, type AdventLayout } from '../../art/scenes/advent/geometry';
import { DoorScene } from '../../art/scenes/advent/Facade';

/*
 * One printed die-cut door. The button is the hit area (a trollable Control, trollKey advent:door:<n>); inside it
 * a two-sided leaf swings on rotateY from the hinge side (perspective 900 px, 600 ms ease-paper). The front is
 * printed card with an Ultra numeral and a finger tab; the back is kraft cardboard, "No peeking. (Too late.)",
 * with a small scene lit behind. Troll states arrive as props: resist ('stuck' | 'padlock'), wiggle counter.
 */

export interface AdventDoorProps {
  n: DoorNumber;
  layout: AdventLayout;
  opened: boolean;
  /** Sticker shown on the door (the moving-numbers troll lets it differ from n). */
  label: DoorNumber;
  /** Not yet beaten: this door pushes back for two clicks. */
  resist?: 'stuck' | 'padlock' | null;
  /** Increment to replay the three-wiggle (rotateY -6 deg x3). */
  wiggle?: number;
  /** A transient hand note over the door ("push harder", the padlock give-up line). */
  note?: string | null;
  loading?: boolean;
  onActivate: (n: DoorNumber) => void;
  numberRef?: (el: HTMLElement | null) => void;
}

const LEAF_COLOURS = ['burgundy', 'forest', 'red', 'saddle', 'gold-lo', 'spruce'] as const;

export function AdventDoor({ n, layout, opened, label, resist = null, wiggle = 0, note = null, loading = false, onActivate, numberRef }: AdventDoorProps) {
  const def = doorDef(n);
  const g = DOOR_GEOM[layout][n];
  const u = CARD_UNITS[layout];
  const colour = LEAF_COLOURS[(n * 5) % LEAF_COLOURS.length];
  const pct = (v: number, total: number) => `${(v / total) * 100}%`;
  const style = {
    left: pct(g.cx, u.w),
    top: pct(g.cy, u.h),
    width: `max(56px, ${pct(g.w, u.w)})`,
    height: `max(56px, ${pct(g.h, u.h)})`,
    '--nf': `${layout === 'desktop' ? numeralSize(n) : Math.round(Math.min(g.w, g.h) * 0.46)}`,
    '--leaf': `var(--color-${colour})`,
  } as CSSProperties;

  return (
    <div
      className="adv-door"
      style={style}
      data-n={n}
      data-shape={g.shape}
      data-hinge={g.hinge}
      data-open={opened ? 'true' : 'false'}
      data-resist={resist ?? undefined}
      data-colour={colour}
      {...(n === 7 ? { 'data-elf-perch': 'advent-door-7' } : null)}
    >
      <div className="adv-door__hole" aria-hidden="true">
        <DoorScene n={n} />
      </div>
      <Control
        trollKey={`advent:door:${n}`}
        kind="secondary"
        variant="link"
        label={ADVENT_COPY.doorAria(n, opened, def.title)}
        className="adv-door__btn"
        style={{
          padding: 0,
          border: 0,
          background: 'transparent',
          boxShadow: 'none',
          minHeight: 0,
          fontSize: 'inherit',
          letterSpacing: 'normal',
          textTransform: 'none',
          fontFamily: 'inherit',
          color: 'inherit',
          width: '100%',
          height: '100%',
        }}
        disabled={loading}
        attrs={{ 'aria-pressed': opened ? true : undefined }}
        action={() => onActivate(n)}
      >
        <span className="adv-door__leaf" data-wig={wiggle > 0 ? (wiggle % 2 ? 'a' : 'b') : undefined}>
          <span className="adv-door__face adv-door__face--front">
            <span className="adv-door__panel" aria-hidden="true" />
            <span className="adv-door__num" ref={numberRef} aria-hidden="true">
              {label}
            </span>
            <span className="adv-door__tab" aria-hidden="true" />
          </span>
          <span className="adv-door__face adv-door__face--back" aria-hidden="true">
            <span className="adv-door__peek">
              {ADVENT_COPY.doorBack[0]}
              <br />
              {ADVENT_COPY.doorBack[1]}
            </span>
          </span>
        </span>
      </Control>
      {resist === 'padlock' ? (
        <span className="adv-door__padlock" data-side={g.cy / u.h > 0.55 ? 'up' : 'down'} data-x={g.cx / u.w > 0.65 ? 'right' : undefined} aria-hidden="true">
          <svg viewBox="0 0 24 30" focusable="false">
            <path d="M6 13V9a6 6 0 0 1 12 0v4" fill="none" stroke="#2B1B12" strokeWidth="2.6" strokeLinecap="round" />
            <rect x="3" y="13" width="18" height="14" rx="2" fill="#DDBA72" stroke="#2B1B12" strokeWidth="2.2" />
            <circle cx="12" cy="19.5" r="2" fill="#2B1B12" />
          </svg>
          <span className="adv-door__tagline hand">{ADVENT_COPY.padlockTag}</span>
        </span>
      ) : null}
      {note ? (
        <span className="adv-door__note hand" aria-hidden="true">
          {note}
        </span>
      ) : null}
    </div>
  );
}

/** Auto-clear a transient note after ms. */
export function useTransient<T>(ms: number): [T | null, (v: T | null) => void] {
  const [v, setV] = useState<T | null>(null);
  const t = useRef<number>(0);
  useEffect(() => () => window.clearTimeout(t.current), []);
  return [
    v,
    (next) => {
      window.clearTimeout(t.current);
      setV(next);
      if (next !== null) t.current = window.setTimeout(() => setV(null), ms);
    },
  ];
}
export type { RefObject };

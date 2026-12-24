import { useEffect, type CSSProperties, type ReactNode, type Ref, type RefObject } from 'react';
import { useSvgId } from '../svgId';
import { INK, P } from './palette';

/*
 * Shared plumbing for every prop in src/art/props.
 * - PropFrame: the root <svg> (viewBox, size, accessibility, class names).
 * - frameInfo: derived numbers (rendered px, ink boost, mini detail, misregistration).
 * - useHatch: shared ArtDefs patterns, or private copies when the art must stand alone.
 * - useLoopPause: pauses CSS loops off-screen and while the tab is hidden.
 */

export interface PropSvgProps {
  /** Rendered width: a px number or any CSS length ("100%", "12rem"). The height follows the viewBox ratio. */
  size?: number | string;
  /** Alternative to size: the rendered height (the width follows). Wins over size when both are set. */
  height?: number | string;
  className?: string;
  style?: CSSProperties;
  /** Accessible name. With it the art is role="img"; without it the art is decorative and aria-hidden. */
  title?: string;
  /**
   * Inline private copies of the hatch patterns instead of referencing the shared ArtDefs ids,
   * so the markup still renders when serialised on its own (for example rasterised for a canvas game).
   */
  standalone?: boolean;
}

export interface FrameInfo {
  /** Approximate rendered width in px. A CSS length size falls back to the component's default. */
  px: number;
  /** viewBox units per rendered px. */
  upp: number;
  /** True at 48 px and below (spec 5.1.6): drop hatching and interior detail, keep the silhouette. */
  mini: boolean;
  /** Stroke multiplier (1 at the designed size, up to 2.4 when much smaller) so outlines stay inked. */
  boost: number;
  /** Transform for the misregistered fill plate, or undefined below 64 px (spec 4.4). */
  mis?: string;
  /** Designed stroke width in viewBox units, multiplied by boost and rounded. */
  sw: (n: number) => number;
  /**
   * Line weight for props drawn at very different sizes: n is the px weight at the default size; the result
   * (viewBox units) keeps lines near that px weight, easing gently with scale (x1.4 at 3x, x0.66 at 1/4).
   */
  ink: (n: number) => number;
}

/** Derive rendering numbers for a viewBox of vbW x vbH drawn at the size requested in p. */
export function frameInfo(p: PropSvgProps, vbW: number, vbH: number, def: number, design: number = def): FrameInfo {
  let px = def;
  if (typeof p.height === 'number') px = (p.height * vbW) / vbH;
  else if (p.height == null && typeof p.size === 'number') px = p.size;
  px = Math.max(4, px);
  const upp = vbW / px;
  const boost = px >= design ? 1 : Math.min(2.4, Math.pow(design / px, 0.62));
  const mis = px >= 64 ? `translate(${(1.15 * upp).toFixed(2)} ${(0.9 * upp).toFixed(2)})` : undefined;
  const k = Math.pow(px / def, 0.3);
  return {
    px,
    upp,
    mini: px <= 48,
    boost,
    mis,
    sw: (n: number) => Math.round(n * boost * 100) / 100,
    ink: (n: number) => Math.round(n * k * upp * 100) / 100,
  };
}

export function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ');
}

export function setRef<T>(ref: Ref<T> | undefined, value: T | null): void {
  if (!ref) return;
  if (typeof ref === 'function') ref(value);
  else (ref as RefObject<T | null>).current = value;
}

/** Round to 2 decimals for compact path strings. */
export const f2 = (n: number): string => (Math.round(n * 100) / 100).toString();

interface PropFrameProps extends PropSvgProps {
  /** Component name, used for the class `np-<name>` and data-np-prop. */
  name: string;
  /** viewBox width and height. The viewBox always starts at 0 0 so CSS transform origins stay unambiguous. */
  vb: readonly [number, number];
  /** Default rendered width in px when neither size nor height is given. */
  def: number;
  /** Extra modifier classes. */
  mods?: string;
  rootRef?: Ref<SVGSVGElement>;
  /** Let strokes and jolts spill past the viewBox edge (overflow: visible). */
  spill?: boolean;
  data?: Record<string, string | number | undefined>;
  children?: ReactNode;
}

/** The root <svg> of every prop. */
export function PropFrame({
  name,
  vb,
  def,
  size,
  height,
  className,
  style,
  title,
  mods,
  rootRef,
  spill,
  data,
  children,
}: PropFrameProps) {
  const [w, h] = vb;
  let width: number | string | undefined;
  let ht: number | string | undefined;
  const css: CSSProperties = { aspectRatio: `${w} / ${h}` };
  if (height != null) {
    if (typeof height === 'number') {
      ht = height;
      width = Math.round(((height * w) / h) * 100) / 100;
    } else {
      css.height = height;
      css.width = 'auto';
    }
  } else {
    const s = size ?? def;
    if (typeof s === 'number') {
      width = s;
      ht = Math.round(((s * h) / w) * 100) / 100;
    } else {
      css.width = s;
      css.height = 'auto';
    }
  }
  if (spill) css.overflow = 'visible';
  const dataAttrs: Record<string, string> = {};
  if (data) for (const [k, v] of Object.entries(data)) if (v !== undefined) dataAttrs[`data-${k}`] = String(v);
  return (
    <svg
      ref={rootRef}
      xmlns="http://www.w3.org/2000/svg"
      viewBox={`0 0 ${w} ${h}`}
      width={width}
      height={ht}
      className={cx('np-prop', `np-${name}`, mods, className)}
      style={{ ...css, ...style }}
      focusable="false"
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      data-np-prop={name}
      {...dataAttrs}
    >
      {title ? <title>{title}</title> : null}
      {children}
    </svg>
  );
}

/* ------------------------------------------------------------------ hatching */

export type HatchKind = 'ink' | 'fine' | 'cross' | 'pine' | 'ice' | 'gold' | 'snow' | 'fur' | 'hazard' | 'airmail';

function hatchPattern(kind: HatchKind, id: string): ReactNode {
  switch (kind) {
    case 'ink':
      return (
        <pattern key={id} id={id} width="3.2" height="3.2" patternUnits="userSpaceOnUse" patternTransform="rotate(38)">
          <line y2="3.2" stroke={INK} strokeWidth=".9" />
        </pattern>
      );
    case 'fine':
      return (
        <pattern key={id} id={id} width="3.6" height="3.6" patternUnits="userSpaceOnUse" patternTransform="rotate(38)">
          <line y2="3.6" stroke={INK} strokeWidth=".55" />
        </pattern>
      );
    case 'cross':
      return (
        <pattern key={id} id={id} width="3.2" height="3.2" patternUnits="userSpaceOnUse" patternTransform="rotate(-38)">
          <line y2="3.2" stroke={INK} strokeWidth=".9" />
        </pattern>
      );
    case 'pine':
      return (
        <pattern key={id} id={id} width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line y2="5" stroke={P.pine} strokeWidth="1.3" />
        </pattern>
      );
    case 'ice':
      return (
        <pattern key={id} id={id} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)">
          <line y2="6" stroke={P.ice} strokeWidth="1.4" />
        </pattern>
      );
    case 'gold':
      return (
        <pattern key={id} id={id} width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(38)">
          <line y2="4" stroke={P.goldLo} strokeWidth=".9" />
        </pattern>
      );
    case 'snow':
      return (
        <pattern key={id} id={id} width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(38)">
          <line y2="4" stroke={P.snow} strokeWidth=".9" />
        </pattern>
      );
    case 'fur':
      return (
        <pattern key={id} id={id} width="6" height="6" patternUnits="userSpaceOnUse">
          <circle cx="1.5" cy="1.5" r=".8" fill={P.aged} />
          <circle cx="4.5" cy="4.2" r=".8" fill={P.aged} />
        </pattern>
      );
    case 'hazard':
      return (
        <pattern key={id} id={id} width="24" height="24" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="12" height="24" fill={P.red} />
          <rect x="12" width="12" height="24" fill={P.snow} />
        </pattern>
      );
    case 'airmail':
      return (
        <pattern key={id} id={id} width="20" height="10" patternUnits="userSpaceOnUse" patternTransform="skewX(-35)">
          <rect width="10" height="10" fill={P.red} />
          <rect x="10" width="10" height="10" fill={P.ice} />
        </pattern>
      );
  }
}

export interface Hatch {
  /** `url(#...)` for a hatch kind: the shared np- pattern, or a private copy in standalone mode. */
  url: (kind: HatchKind) => string;
  /** Call after building the art: the private pattern copies (null unless standalone). */
  defs: () => ReactNode;
}

/** The shared ArtDefs ids (src/art/ArtDefs.tsx). */
const SHARED_HATCH: Record<HatchKind, string> = {
  ink: 'np-hatch-ink',
  fine: 'np-hatch-fine',
  cross: 'np-hatch-cross',
  pine: 'np-hatch-pine',
  ice: 'np-hatch-ice',
  gold: 'np-hatch-gold',
  snow: 'np-hatch-snow',
  fur: 'np-fur',
  hazard: 'np-hazard',
  airmail: 'np-airmail',
};

export function useHatch(standalone?: boolean): Hatch {
  const base = useSvgId('nph');
  const used = new Set<HatchKind>();
  return {
    url: (kind) => {
      if (!standalone) return `url(#${SHARED_HATCH[kind]})`;
      used.add(kind);
      return `url(#${base}-${kind})`;
    },
    defs: () => (standalone && used.size ? <>{[...used].map((k) => hatchPattern(k, `${base}-${k}`))}</> : null),
  };
}

/* ------------------------------------------------------------------ pieces */

/** Cocoa 18% contact shadow under a standing object (spec 4.6). */
export function ContactShadow({ cx: x, cy, rx, ry }: { cx: number; cy: number; rx: number; ry: number }) {
  return <ellipse cx={x} cy={cy} rx={rx} ry={ry} fill={INK} opacity={0.18} />;
}

/** String, twine, pipe or limb: the path drawn twice, cocoa at w + 5 then the colour at w (spec 4.5). */
export function Cord({
  d,
  w,
  color,
  outline = 5,
  dash,
  className,
}: {
  d: string;
  w: number;
  color: string;
  outline?: number;
  dash?: string;
  className?: string;
}) {
  return (
    <g className={className} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke={INK} strokeWidth={w + outline} />
      <path d={d} stroke={color} strokeWidth={w} />
      {dash ? <path d={d} stroke={P.umber} strokeWidth={Math.max(0.8, w * 0.4)} strokeDasharray={dash} /> : null}
    </g>
  );
}

/* ------------------------------------------------------------------ loops */

/**
 * Pause CSS loops inside `ref` while it is off-screen or the document is hidden (spec 9.5).
 * Sets data-np-paused on the element; props.css pauses every .np-loop below it.
 */
export function useLoopPause<T extends Element>(ref: RefObject<T | null>, enabled = true): void {
  useEffect(() => {
    const el = ref.current as (T & { dataset?: DOMStringMap }) | null;
    if (!el || !enabled || !el.dataset) return;
    const ds = el.dataset;
    let onScreen = true;
    const apply = () => {
      if (!onScreen || document.hidden) ds.npPaused = 'true';
      else delete ds.npPaused;
    };
    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver((entries) => {
            for (const e of entries) onScreen = e.isIntersecting;
            apply();
          })
        : null;
    io?.observe(el);
    document.addEventListener('visibilitychange', apply);
    apply();
    return () => {
      io?.disconnect();
      document.removeEventListener('visibilitychange', apply);
      delete ds.npPaused;
    };
  }, [ref, enabled]);
}

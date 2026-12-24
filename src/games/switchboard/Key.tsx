import { memo, useEffect, useRef, type CSSProperties, type PointerEvent as ReactPointerEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { COLOUR_NAME, MARK_NAME, PICTO_NAME } from './copy';
import { PictoArt } from './Pictos';
import type { KeyColour } from './rounds';
import type { KeyState } from './machine';

/*
 * An exchange key: a round enamel push button riding a short brass rail, with its paper label slip in a
 * brass frame beneath (spec 7.5 "Enamel push", 8.3 Cabinet 2). Only the enamel cap is the <button>; the slip
 * is printed paper. Red pencil corrections sit above the slip and always tell the truth.
 * Position (translate) and the cap's slide along the rail are written by the panel stage, never by React.
 */

interface EnamelInk {
  base: string;
  lo: string;
  dark: boolean;
  hatch: string;
  hatchOpacity: number;
}

export const ENAMEL: Record<KeyColour, EnamelInk> = {
  red: { base: '#B23A30', lo: '#6B1E2B', dark: true, hatch: 'np-hatch-ink', hatchOpacity: 0.3 },
  forest: { base: '#1F3D2B', lo: '#132A1E', dark: true, hatch: 'np-hatch-ink', hatchOpacity: 0.35 },
  burgundy: { base: '#6B1E2B', lo: '#4A1520', dark: true, hatch: 'np-hatch-ink', hatchOpacity: 0.35 },
  snow: { base: '#FBF6EA', lo: '#E6D6B5', dark: false, hatch: 'np-hatch-ice', hatchOpacity: 1 },
  frost: { base: '#A8C8D6', lo: '#5F8C9F', dark: false, hatch: 'np-hatch-ink', hatchOpacity: 0.22 },
  gold: { base: '#DDBA72', lo: '#B98A3E', dark: false, hatch: 'np-hatch-gold', hatchOpacity: 1 },
};

/** The truthful accessible name: what the slip says right now, the enamel colour and the picture. */
export function keyName(k: KeyState): string {
  const pic = k.picto ? `, ${PICTO_NAME[k.picto]} picture` : '';
  let state = '';
  if (k.safety === 'closed') state = '. Safety catch closed: press twice';
  else if (k.safety === 'open') state = '. Safety catch open: press again';
  else if (k.armed) state = '. Pressed once: press again';
  const note = k.note && !(k.armed && !k.safety) ? `. Pencilled note: ${k.note}` : '';
  const sticky = k.sticky ? `. Handwritten sticky note from Tinsel: ${k.sticky}` : '';
  return `${k.label} (${COLOUR_NAME[k.colour]} button, ${MARK_NAME[k.colour]}${pic})${state}${note}${sticky}`;
}

/** The engraved second mark near the lower rim: gold star, red ring, holly leaf, bar, (snow: none), snowflake. */
function EngravedMark({ colour, dark }: { colour: KeyColour; dark: boolean }) {
  const c = dark ? '#FBF6EA' : '#2B1B12';
  const common = { fill: 'none', stroke: c, strokeWidth: 2.2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, opacity: 0.9 };
  switch (colour) {
    case 'gold':
      return <path d="M30 44.5 L31.9 49.4 L37 49.7 L33 53 L34.4 58 L30 55.2 L25.6 58 L27 53 L23 49.7 L28.1 49.4 Z" {...common} />;
    case 'red':
      return <circle cx="30" cy="51.5" r="5" {...common} />;
    case 'forest':
      return (
        <g {...common}>
          <path d="M23.5 51.5 Q30 43.5 36.5 51.5 Q30 59.5 23.5 51.5 Z" />
          <path d="M25.5 51.5 H34.5" />
        </g>
      );
    case 'burgundy':
      return <path d="M23.5 51.5 H36.5" {...common} strokeWidth={3.4} />;
    case 'frost':
      return (
        <g {...common} strokeWidth={1.8}>
          <path d="M30 45 V58 M24.4 48.2 L35.6 54.8 M35.6 48.2 L24.4 54.8" />
        </g>
      );
    default:
      return null;
  }
}

/** The enamel face, 64-unit viewBox. Light from the top left; the shadow crescent is hatched. */
export function EnamelFace({ colour, picto }: { colour: KeyColour; picto?: KeyState['picto'] }) {
  const ink = ENAMEL[colour];
  return (
    <svg viewBox="0 0 64 64" className="sb-face-svg" aria-hidden="true" focusable="false">
      <circle cx="32" cy="32" r="30" fill={ink.lo} />
      <path d="M57.9 17.6 A30 30 0 0 1 17.6 57.9 A28 28 0 0 0 57.9 17.6 Z" fill={`url(#${ink.hatch})`} opacity={ink.hatchOpacity} />
      <circle cx="30.4" cy="30.4" r="28" fill={ink.base} />
      <EngravedMark colour={colour} dark={ink.dark} />
      {picto ? (
        <g transform="translate(1.3 1)">
          <PictoArt picto={picto} dark={ink.dark} />
        </g>
      ) : null}
      <ellipse cx="21" cy="17.5" rx="12.5" ry="7" transform="rotate(-32 21 17.5)" fill="#FBF6EA" opacity={ink.dark ? 0.3 : 0.55} />
      <circle cx="32" cy="32" r="28.4" fill="none" stroke="#FBF6EA" strokeWidth="1.6" opacity={ink.dark ? 0.9 : 0.6} />
      <circle cx="32" cy="32" r="30.2" fill="none" stroke="#2B1B12" strokeWidth="2.2" />
    </svg>
  );
}

/** The brass SAFETY catch: a D-shaped flap over the right half of the cap (spec 7.5 B05). */
function SafetyCatch() {
  return (
    <svg viewBox="0 0 64 64" className="sb-safety-svg" aria-hidden="true" focusable="false">
      <path d="M32 1.5 A30.5 30.5 0 0 1 32 62.5 Z" fill="#B98A3E" />
      <path d="M32 4.5 A27.5 27.5 0 0 1 56.5 20 L52.6 21.6 A23.4 23.4 0 0 0 32 8.6 Z" fill="#DDBA72" />
      <path d="M58.6 37 A27.5 27.5 0 0 1 34 59.4 L33.6 55.4 A23.4 23.4 0 0 0 54.6 36.2 Z" fill="#7C5A24" />
      <path d="M32 1.5 A30.5 30.5 0 0 1 32 62.5 Z" fill="none" stroke="#2B1B12" strokeWidth="2.2" strokeLinejoin="round" />
      <circle cx="35.5" cy="10" r="2.2" fill="#DDBA72" stroke="#2B1B12" strokeWidth="1.2" />
      <circle cx="35.5" cy="54" r="2.2" fill="#DDBA72" stroke="#2B1B12" strokeWidth="1.2" />
    </svg>
  );
}

export interface ExchangeKeyProps {
  k: KeyState;
  cap: number;
  unitW: number;
  slipH: number;
  gap: number;
  /** Keys are inert between calls (the line is being connected). */
  inert: boolean;
  reduced: boolean;
  /** Bumps when the hint glint should run on this key's brass frame. */
  glintKey?: number;
  /** Bumps on every accepted press of this key (press flash for keyboard activations). */
  pressKey?: number;
  /** Stagger index for the entrance. */
  index: number;
  onPress: (id: string) => void;
  onHover: (id: string, pointerType: string, side: -1 | 1) => void;
  registerUnit: (id: string, el: HTMLDivElement | null) => void;
  registerCap: (id: string, el: HTMLDivElement | null) => void;
}

function ExchangeKeyImpl({
  k,
  cap,
  unitW,
  slipH,
  gap,
  inert,
  reduced,
  glintKey,
  pressKey,
  index,
  onPress,
  onHover,
  registerUnit,
  registerCap,
}: ExchangeKeyProps) {
  const capBtn = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!pressKey) return;
    const el = capBtn.current;
    if (!el) return;
    el.classList.add('is-pressed');
    const t = window.setTimeout(() => el.classList.remove('is-pressed'), 140);
    return () => {
      window.clearTimeout(t);
      el.classList.remove('is-pressed');
    };
  }, [pressKey]);

  const onEnter = (e: ReactPointerEvent<HTMLButtonElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    onHover(k.id, e.pointerType, e.clientX < r.left + r.width / 2 ? -1 : 1);
  };

  const style = {
    width: unitW,
    height: cap + gap + slipH,
    '--cap': `${cap}px`,
    '--slip-h': `${slipH}px`,
    '--gap': `${gap}px`,
    '--i': index,
  } as CSSProperties;

  return (
    <div className="sb-unit" ref={(el) => registerUnit(k.id, el)} style={style} data-key-id={k.id} data-colour={k.colour}>
      <div className="sb-unit__body">
        <span className="sb-rail" aria-hidden="true" />
        <div className="sb-capwrap" ref={(el) => registerCap(k.id, el)}>
          <button
            ref={capBtn}
            type="button"
            className="sb-cap"
            aria-label={keyName(k)}
            aria-disabled={inert || undefined}
            data-sb-key=""
            data-label={k.label}
            data-colour={k.colour}
            data-picto={k.picto}
            data-safety={k.safety}
            onPointerEnter={onEnter}
            onClick={() => {
              if (!inert) onPress(k.id);
            }}
          >
            <span className="sb-cap__face">
              <EnamelFace colour={k.colour} picto={k.picto} />
            </span>
            {k.safety ? (
              <span className="sb-safety" data-open={k.safety === 'open' ? '' : undefined}>
                <SafetyCatch />
                <span className="sb-safety__word">Safety</span>
              </span>
            ) : null}
          </button>
        </div>
        <div className="sb-frame" aria-hidden="true">
          <div className="sb-slip">
            {reduced ? (
              <span className="sb-slip__text">{k.label}</span>
            ) : (
              <AnimatePresence initial={false}>
                <motion.span
                  key={k.label}
                  className="sb-slip__text"
                  initial={{ y: '-108%' }}
                  animate={{ y: '0%' }}
                  exit={{ y: '108%' }}
                  transition={{ duration: 0.18, ease: [0.2, 0.8, 0.2, 1] }}
                >
                  {k.label}
                </motion.span>
              </AnimatePresence>
            )}
          </div>
          {glintKey ? <span key={glintKey} className="sb-glint" /> : null}
        </div>
        {k.sticky ? (
          <span className="sb-sticky hand" aria-hidden="true">
            {k.sticky}
          </span>
        ) : null}
        {k.note ? (
          <span key={k.note} className="sb-note hand" aria-hidden="true">
            <span className="sb-note__text">{k.note}</span>
            <svg className="sb-note__caret" viewBox="0 0 20 10" aria-hidden="true" focusable="false">
              <path d="M2 2 L10 8.5 L18 2" fill="none" stroke="#B23A30" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
        ) : null}
      </div>
    </div>
  );
}

export const ExchangeKey = memo(ExchangeKeyImpl);

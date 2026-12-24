import { motion } from 'framer-motion';
import { useReducedMotionPref } from '../../../core/motion';
import { REGISTER_COPY } from '../../../data/copy/shop';
import { GOLD, GOLD_HI, GOLD_LO, INK, RED, BRICK, SNOW, UMBER, WALNUT, BURGUNDY } from './palette';

/*
 * The brass register (spec 8.4): a cast gold body with an arched crest, a display window,
 * a bed of typewriter keys, a crank and a walnut drawer. Price flags pop up from behind the crest
 * showing the item count (or a lie, or the loader percent). Pure art: the room wires the drawer.
 */

const KEY_ROWS: { y: number; xs: number[]; r: number }[] = [
  { y: 150, xs: [92, 132, 172, 212, 252], r: 10.5 },
  { y: 186, xs: [78, 116, 154, 192, 230, 268], r: 11.5 },
  { y: 226, xs: [62, 104, 146, 188, 230, 272, 312], r: 12.5 },
];

export function TillBody({ className, keysDown = [] }: { className?: string; keysDown?: number[] }) {
  const labels = ['1', '2', '3', '5', '10', '20', '50', '100', 'NO', 'ELF', '7', '8', '9', '0', 'TAX', 'OK', 'SALE', 'X'];
  let k = 0;
  return (
    <svg className={className} viewBox="0 0 360 292" aria-hidden="true" focusable="false">
      <g transform="translate(1.3 1)">
        {/* crest */}
        <path d="M66 58 C78 22 128 6 180 6 C232 6 282 22 294 58 Z" fill={GOLD} />
        <path d="M76 54 C88 26 132 14 180 14 C228 14 272 26 284 54 Z" fill={GOLD_HI} opacity={0.55} />
        <path d="M180 14 C228 14 272 26 284 54 H260 C250 34 220 24 180 22 Z" fill={GOLD_LO} opacity={0.5} />
        {/* upper case */}
        <rect x="48" y="56" width="264" height="70" fill={GOLD} />
        <rect x="48" y="56" width="264" height="8" fill={GOLD_HI} />
        <rect x="300" y="56" width="12" height="70" fill={GOLD_LO} />
        <rect x="94" y="70" width="172" height="44" rx="3" fill={UMBER} />
        <rect x="98" y="74" width="164" height="36" rx="2" fill={SNOW} />
        {/* key bed */}
        <path d="M40 126 H320 L342 264 H18 Z" fill={GOLD} />
        <path d="M300 126 H320 L342 264 H318 Z" fill={GOLD_LO} />
        <path d="M40 126 H320 L322 136 H38 Z" fill={GOLD_HI} />
        {/* base */}
        <rect x="10" y="262" width="340" height="28" rx="3" fill={GOLD_LO} />
        <rect x="10" y="262" width="340" height="6" fill={GOLD} />
      </g>
      {/* engraved scrollwork */}
      <g fill="none" stroke={GOLD_LO} strokeWidth={1.3} strokeLinecap="round">
        <path d="M58 70 C66 64 72 72 66 78 C60 84 68 92 76 88 M302 70 C294 64 288 72 294 78 C300 84 292 92 284 88" />
        <path d="M120 40 C140 30 160 34 170 44 M240 40 C220 30 200 34 190 44" />
      </g>
      <g fill="none" stroke={INK} strokeLinecap="round" strokeLinejoin="round">
        <path d="M66 58 C78 22 128 6 180 6 C232 6 282 22 294 58" strokeWidth={2.6} />
        <rect x="48" y="56" width="264" height="70" strokeWidth={2.6} />
        <rect x="94" y="70" width="172" height="44" rx="3" strokeWidth={2} />
        <path d="M40 126 H320 L342 264 H18 Z" strokeWidth={2.6} />
        <rect x="10" y="262" width="340" height="28" rx="3" strokeWidth={2.6} />
        <path d="M24 276 H336" strokeWidth={1.2} />
      </g>
      <text x="180" y="45" textAnchor="middle" fontSize="15" letterSpacing="1.5" style={{ fontFamily: 'var(--font-fell-sc)' }} fill={GOLD_HI}>
        {REGISTER_COPY.crest}
      </text>
      <text x="180" y="44" textAnchor="middle" fontSize="15" letterSpacing="1.5" style={{ fontFamily: 'var(--font-fell-sc)' }} fill={UMBER}>
        {REGISTER_COPY.crest}
      </text>
      {/* typewriter keys */}
      {KEY_ROWS.map((row, ri) =>
        row.xs.map((x) => {
          const i = k++;
          const down = keysDown.includes(i);
          const label = labels[i % labels.length];
          return (
            <g key={`${ri}-${x}`} transform={down ? 'translate(0 2)' : undefined}>
              <circle cx={x} cy={row.y + 3} r={row.r + 2.5} fill={GOLD_LO} />
              <circle cx={x} cy={row.y} r={row.r + 2.5} fill={GOLD} stroke={INK} strokeWidth={1.6} />
              <circle cx={x} cy={row.y} r={row.r} fill={i === 9 ? RED : INK} />
              <text
                x={x}
                y={row.y + 3}
                textAnchor="middle"
                fontSize={label.length > 2 ? 6.5 : 8.5}
                fontWeight={700}
                style={{ fontFamily: 'var(--font-sans)' }}
                fill={SNOW}
              >
                {label}
              </text>
            </g>
          );
        }),
      )}
      {/* crank */}
      <path d="M334 176 C350 180 356 196 352 214" fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" />
      <path d="M334 176 C350 180 356 196 352 214" fill="none" stroke={GOLD} strokeWidth={4} strokeLinecap="round" />
      <circle cx="352" cy="218" r="8" fill={RED} stroke={INK} strokeWidth={2} />
      <path d="M348 214 A5 5 0 0 1 354 212" fill="none" stroke={BRICK} strokeWidth={1.6} strokeLinecap="round" />
      <circle cx="334" cy="176" r="5" fill={GOLD} stroke={INK} strokeWidth={1.6} />
      {/* finial */}
      <circle cx="180" cy="6" r="6" fill={GOLD} stroke={INK} strokeWidth={2} />
      <circle cx="178" cy="4" r="1.8" fill={GOLD_HI} />
    </svg>
  );
}

/** Walnut drawer front with a brass pull plate (art only; the room renders the pull as a real button over it). */
export function TillDrawerFront({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 340 56" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <rect x="0" y="0" width="340" height="56" fill={WALNUT} />
      <path d="M0 16 C80 12 160 22 340 14 M0 40 C120 46 220 36 340 42" fill="none" stroke={UMBER} strokeWidth={1.2} vectorEffect="non-scaling-stroke" />
      <rect x="0" y="48" width="340" height="8" fill={UMBER} />
      <rect x="1" y="1" width="338" height="54" fill="none" stroke={INK} strokeWidth={2.4} vectorEffect="non-scaling-stroke" />
      <rect x="8" y="7" width="324" height="40" fill="none" stroke={BURGUNDY} strokeWidth={1} vectorEffect="non-scaling-stroke" opacity={0.5} />
    </svg>
  );
}

export interface TillFlagsProps {
  /** What the flags spell. Usually the item count; a lie ("404", "-2", "3.5", "many") or the loader percent. */
  text: string;
  /** Small engraved label flag on the left. */
  label?: string;
  lying?: boolean;
  className?: string;
}

/** Brass price flags popping up from behind the crest (spec 8.4). Re-keyed so every change pops them again. */
export function TillFlags({ text, label = REGISTER_COPY.flagsLabel, lying = false, className }: TillFlagsProps) {
  const reduced = useReducedMotionPref();
  const chars = Array.from(text.length < 2 ? text.padStart(2, '0') : text).slice(0, 5);
  return (
    <span className={className ? `emp-flags ${className}` : 'emp-flags'} data-lying={lying ? 'true' : 'false'} aria-hidden="true">
      <span className="emp-flag emp-flag--label">{label}</span>
      {chars.map((c, i) => (
        <motion.span
          key={`${text}-${i}`}
          className="emp-flag"
          initial={reduced ? { opacity: 0 } : { y: 30 }}
          animate={reduced ? { opacity: 1 } : { y: 0 }}
          transition={reduced ? { duration: 0.15 } : { type: 'spring', stiffness: 600, damping: 30, delay: i * 0.04 }}
        >
          {c}
        </motion.span>
      ))}
    </span>
  );
}

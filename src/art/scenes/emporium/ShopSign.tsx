import { AnimatePresence, motion } from 'framer-motion';
import type { SoldOutState } from '../../../data/copy/shop';
import { SHOP_SIGN } from '../../../data/copy/shop';
import { useReducedMotionPref } from '../../../core/motion';
import { AGED, GOLD, GOLD_HI, INK, UMBER, WALNUT } from './palette';

/*
 * The hanging shop sign (spec 3.4, 8.4): walnut boards on two brass chains, swinging 1.5deg over 4 s,
 * "TOY EMPORIUM" painted in Ultra snow with a Fell SC Brass Highlight sub-line,
 * and the red SOLD OUT paper banner pasted across it diagonally.
 * The banner has three states the engine drives: pasted, peeling (a corner curls off), off (torn away).
 */

export interface ShopSignProps {
  soldOut: SoldOutState;
  /** Heading level for the chapter title (the sign is the chapter heading object). */
  as?: 'h1' | 'h2';
  headingId?: string;
  /** Hover creak (decorative; the sign is on the 9.1 hover whitelist). */
  onCreak?: () => void;
  className?: string;
}

function Chain({ x }: { x: number }) {
  const links = Array.from({ length: 6 }, (_, i) => i);
  return (
    <g>
      {links.map((i) =>
        i % 2 === 0 ? (
          <ellipse key={i} cx={x} cy={6 + i * 11} rx="4" ry="7" fill="none" stroke={INK} strokeWidth={4.2} />
        ) : (
          <rect key={i} x={x - 1.6} y={-1 + i * 11} width="3.2" height="14" rx="1.6" fill={GOLD} stroke={INK} strokeWidth={1.4} />
        ),
      )}
      {links.map((i) =>
        i % 2 === 0 ? <ellipse key={`g${i}`} cx={x} cy={6 + i * 11} rx="4" ry="7" fill="none" stroke={GOLD} strokeWidth={2} /> : null,
      )}
      <circle cx={x} cy="70" r="5" fill={GOLD} stroke={INK} strokeWidth={1.8} />
      <circle cx={x - 1.4} cy="68.6" r="1.4" fill={GOLD_HI} />
    </g>
  );
}

/** Walnut boards with grain, a knot and an umber frame (spec 4.5 wood), stretched behind the lettering. */
export function WalnutBoard({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 600 200" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <rect width="600" height="200" fill={WALNUT} />
      <g fill="none" stroke={UMBER} strokeWidth={1.2} vectorEffect="non-scaling-stroke" strokeLinecap="round">
        <path d="M0 28 C80 22 150 36 240 30 S420 20 600 32" />
        <path d="M0 62 C120 70 210 56 320 64 S500 74 600 60" />
        <path d="M0 132 C90 126 200 140 300 134 S480 124 600 138" />
        <path d="M0 168 C140 176 260 160 380 170 S520 178 600 166" />
        <ellipse cx="452" cy="150" rx="22" ry="7" />
        <ellipse cx="452" cy="150" rx="11" ry="3.4" />
      </g>
      <path d="M0 100 H600" stroke={INK} strokeWidth={2} vectorEffect="non-scaling-stroke" />
      <rect x="0" y="0" width="600" height="200" fill="none" stroke={UMBER} strokeWidth={8} vectorEffect="non-scaling-stroke" />
      <rect x="1" y="1" width="598" height="198" fill="none" stroke={INK} strokeWidth={2.5} vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

function Screw({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 12 12" aria-hidden="true" focusable="false">
      <circle cx="6" cy="6" r="5" fill={GOLD} stroke={INK} strokeWidth={1.4} />
      <path d="M3.2 7.6 L8.8 4.4" stroke={INK} strokeWidth={1.2} strokeLinecap="round" />
    </svg>
  );
}

export function SoldOutBanner({ state }: { state: SoldOutState }) {
  const reduced = useReducedMotionPref();
  return (
    <AnimatePresence>
      {state !== 'off' ? (
        <motion.div
          key="banner"
          className="emp-banner"
          data-state={state}
          initial={false}
          exit={
            reduced
              ? { opacity: 0, transition: { duration: 0.15 } }
              : { x: 140, y: -90, rotate: 18, opacity: 0, transition: { duration: 0.42, ease: [0.5, 0, 0.9, 0.4] } }
          }
          aria-hidden="true"
        >
          <span className="emp-banner__paper">
            <span className="emp-banner__word">{SHOP_SIGN.banner}</span>
            <span className="emp-banner__small">{SHOP_SIGN.bannerSmall}</span>
            <svg className="emp-banner__creases" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true">
              <path d="M22 0 L18 40 M61 0 L66 40 M84 0 L80 40" stroke={AGED} strokeWidth={1.4} vectorEffect="non-scaling-stroke" />
            </svg>
          </span>
          <span className="emp-banner__flap" />
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

export function ShopSign({ soldOut, as = 'h1', headingId, onCreak, className }: ShopSignProps) {
  const H = as;
  return (
    <div className={className ? `emp-sign ${className}` : 'emp-sign'} onPointerEnter={onCreak} data-proof-slot="1">
      <div className="emp-sign__swing">
        <svg className="emp-sign__chain emp-sign__chain--l" viewBox="0 0 16 76" aria-hidden="true" focusable="false">
          <Chain x={8} />
        </svg>
        <svg className="emp-sign__chain emp-sign__chain--r" viewBox="0 0 16 76" aria-hidden="true" focusable="false">
          <Chain x={8} />
        </svg>
        <div className="emp-sign__board">
          <WalnutBoard className="emp-sign__wood" />
          <Screw className="emp-sign__screw emp-sign__screw--l" />
          <Screw className="emp-sign__screw emp-sign__screw--r" />
          <H className="emp-sign__title" id={headingId}>
            <span className="sr-only">Chapter IV. Tinsel and Sons </span>
            <span className="emp-sign__line">{SHOP_SIGN.titleLines[0]}</span> <span className="emp-sign__line">{SHOP_SIGN.titleLines[1]}</span>
          </H>
          <p className="emp-sign__sub">{SHOP_SIGN.subline}</p>
        </div>
        <SoldOutBanner state={soldOut} />
      </div>
      <span className="sr-only">{soldOut === 'off' ? '' : 'A paper banner pasted across the sign says sold out.'}</span>
    </div>
  );
}


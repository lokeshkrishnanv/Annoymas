import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { COOKIE_FINE_PRINT } from '../../data/copy/privacy';
import { StampButton, TextLink } from '../../ui';
import { polar } from '../../art/geometry';
import { useSvgId } from '../../art/svgId';
import { useIsMobile } from '../../core/motion';
import { usePopupBServices } from './b/services';
import { EASE_PAPER, PopupX, REDUCED_EXIT, REDUCED_INITIAL, REDUCED_TRANSITION, useReduced } from './b/shared';
import type { PopupObjectProps } from './b/types';

/*
 * `tin`: the gingerbread-tin cookie notice (spec 5.10, 7.6, 10.6 P14, 11.1). Owner: popups-b.
 * A burgundy lid with two gold rims and the embossed rim lettering rolls in from the bottom-right and
 * lands with three damped wobbles; a kraft tag on twine carries the privacy fine print.
 * ACCEPT COOKIES swaps places with ACCEPT COOKIES, SADLY on the first mouse hover (once).
 */

/** Spec 11.1 fine print, from the engine's copy (src/data/copy/privacy.ts). */
export const TIN_FINE_PRINT: string = COOKIE_FINE_PRINT.text;

export interface CookieTinProps extends PopupObjectProps {
  /** Fell italic 20 px snow line on the lid. */
  headline?: string;
  /** Franklin 15 px snow line on the lid. */
  subline?: string;
  /** Fine print on the kraft tag (spec 11.1). */
  finePrint?: string;
  /** Opens the privacy sheet ("A note on storage"). */
  onStorageNote?: () => void;
  /**
   * The first mouse hover on ACCEPT COOKIES (or its first touch, which is swallowed) swaps the two buttons, once.
   * DOM order and focus never move (CRITIC 30, 42). Default true.
   */
  hoverSwap?: boolean;
  /** Reports the swap (engine caps, achievements). */
  onSwap?: () => void;
  /**
   * CRITIC A.6: after 20 s the layer sets chip and the tin shrinks to a 44 px tin chip at bottom-centre.
   * The chip still closes (X) and still opens the privacy sheet (onStorageNote).
   */
  chip?: boolean;
  /** onAction values are 'accept' and 'accept-sadly'. */
  acceptLabel?: string;
  sadlyLabel?: string;
}

const RIM_TEXT = 'FINEST NORTH POLE GINGERBREAD · EST. 1725 · FINEST NORTH POLE GINGERBREAD · EST. 1725 ·';

function TinLid({ size }: { size: number }) {
  const ring = useSvgId('pb-tinring');
  const c = 150;
  const hi = useMemo(() => {
    const a = polar(c, c, 147, -62);
    const b = polar(c, c, 147, 28);
    const a2 = polar(c, c, 139, 28);
    const b2 = polar(c, c, 139, -62);
    return `M${a.x} ${a.y} A147 147 0 0 1 ${b.x} ${b.y} L${a2.x} ${a2.y} A139 139 0 0 0 ${b2.x} ${b2.y} Z`;
  }, []);
  const lo = useMemo(() => {
    const a = polar(c, c, 147, 118);
    const b = polar(c, c, 147, 208);
    const a2 = polar(c, c, 139, 208);
    const b2 = polar(c, c, 139, 118);
    return `M${a.x} ${a.y} A147 147 0 0 1 ${b.x} ${b.y} L${a2.x} ${a2.y} A139 139 0 0 0 ${b2.x} ${b2.y} Z`;
  }, []);
  const emboss = (dx: number, dy: number, fill: string) => (
    <text fontFamily="var(--font-fell)" fontSize="15" letterSpacing="1.5" fill={fill} transform={`translate(${dx} ${dy})`}>
      <textPath href={`#${ring}`} startOffset="0" textLength="758" lengthAdjust="spacing">
        {RIM_TEXT}
      </textPath>
    </text>
  );
  return (
    <svg width={size} height={size} viewBox="0 0 300 300" aria-hidden="true" focusable="false">
      <defs>
        <path id={ring} d="M 30.5 150 A 119.5 119.5 0 1 1 269.5 150 A 119.5 119.5 0 1 1 30.5 150" />
      </defs>
      {/* outer gold rim */}
      <circle cx={c} cy={c} r="147" fill="#B98A3E" />
      <path d={hi} fill="#DDBA72" />
      <path d={lo} fill="#7C5A24" />
      {/* lettered burgundy band */}
      <circle cx={c} cy={c} r="137" fill="#6B1E2B" />
      <circle cx={c} cy={c} r="137" fill="none" stroke="#4A1520" strokeWidth="3" />
      {emboss(1, 1.1, '#4A1520')}
      {emboss(-0.8, -0.8, '#DDBA72')}
      {emboss(0, 0, '#8A2B3B')}
      {/* inner gold rim */}
      <circle cx={c} cy={c} r="109" fill="none" stroke="#B98A3E" strokeWidth="9" />
      <path d="M58 103 A104 104 0 0 1 150 45" fill="none" stroke="#DDBA72" strokeWidth="3" strokeLinecap="round" />
      {/* field */}
      <circle cx={c} cy={c} r="104.5" fill="#6B1E2B" />
      <path d="M232 205 A104.5 104.5 0 0 1 95 239 A98 98 0 0 0 232 205 Z" fill="#4A1520" />
      <g fill="#B98A3E" stroke="#2B1B12" strokeWidth="1.2" strokeLinejoin="round">
        <path d="M150 64 l3.2 7 7.6 0.8 -5.7 5.1 1.7 7.5 -6.8 -3.9 -6.8 3.9 1.7 -7.5 -5.7 -5.1 7.6 -0.8 Z" />
      </g>
      <path d="M118 234 q16 -8 32 0 q16 8 32 0" fill="none" stroke="#B98A3E" strokeWidth="2" strokeLinecap="round" />
      {/* ink */}
      <g fill="none" stroke="#2B1B12" strokeLinejoin="round">
        <circle cx={c} cy={c} r="147" strokeWidth="2.5" />
        <circle cx={c} cy={c} r="137.5" strokeWidth="1.5" />
        <circle cx={c} cy={c} r="113.5" strokeWidth="1.5" />
        <circle cx={c} cy={c} r="104.5" strokeWidth="1.8" />
      </g>
      <ellipse cx="88" cy="70" rx="16" ry="6" transform="rotate(-40 88 70)" fill="#FBF6EA" opacity=".55" />
    </svg>
  );
}


export function CookieTin({
  id,
  headline = 'This book contains cookies.',
  subline = 'Gingerbread only. None of them follow you home.',
  finePrint = TIN_FINE_PRINT,
  onStorageNote,
  hoverSwap = true,
  onSwap,
  chip = false,
  acceptLabel = 'ACCEPT COOKIES',
  sadlyLabel = 'ACCEPT COOKIES, SADLY',
  onClose,
  onAction,
  className,
  style,
}: CookieTinProps) {
  const reduced = useReduced();
  const mobile = useIsMobile();
  const sfx = usePopupBServices();
  const headId = useId();
  const size = mobile ? 220 : 300;
  const roll = Math.round(2 * Math.PI * (size / 2));
  const [swapped, setSwapped] = useState(!hoverSwap);
  const swallow = useRef(false);
  const fullRef = useRef<HTMLDivElement>(null);
  void id;

  useEffect(() => {
    if (reduced) return;
    sfx.sound('roll');
    const t = window.setTimeout(() => sfx.sound('thud'), 700);
    return () => window.clearTimeout(t);
  }, [reduced, sfx]);


  // Short viewports: shrink the whole tin (lid, tag and X) so its top, and the X, stay on screen above the dock.
  useLayoutEffect(() => {
    const el = fullRef.current;
    if (!el) return undefined;
    const fit = () => {
      el.style.zoom = '1';
      const natural = el.offsetHeight;
      const dock = document.querySelector<HTMLElement>('[data-dock]');
      const dockH = dock ? dock.getBoundingClientRect().height : 96;
      const room = window.innerHeight - dockH - 30;
      const z = natural > room && natural > 0 ? Math.max(0.3, room / natural) : 1;
      el.style.zoom = String(z);
      el.style.setProperty('--tin-z', String(z));
    };
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, [chip]);

  const dodge = () => {
    if (swapped) return false;
    setSwapped(true);
    onSwap?.();
    return true;
  };

  const vars = { ...style, '--tin': `${size}px` } as CSSProperties;

  return (
    <motion.aside
      data-popup="tin"
      data-chip={chip ? '' : undefined}
      role="dialog"
      aria-modal="false"
      aria-labelledby={headId}
      className={className ? `pb-tin ${className}` : 'pb-tin'}
      style={vars}
      initial={reduced ? REDUCED_INITIAL : { opacity: 1, x: roll, y: 24 }}
      animate={{ opacity: 1, x: 0, y: 0 }}
      exit={reduced ? REDUCED_EXIT : { opacity: 0, y: 40, transition: { duration: 0.22, ease: 'easeIn' } }}
      transition={reduced ? REDUCED_TRANSITION : { duration: 0.7, ease: [0.25, 0.7, 0.35, 1] }}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        {chip ? (
          <motion.div
            key="chip"
            className="pb-tin__chip"
            initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.4 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduced ? 0.15 : 0.28, ease: EASE_PAPER }}
          >
            <button type="button" className="pb-tin__chipbtn" data-chaos-safe="" onClick={onStorageNote} aria-label="Cookie notice: a note on storage">
              <TinLid size={44} />
            </button>
            <span id={headId} className="sr-only">
              {headline}
            </span>
            <PopupX variant="brass" className="pb-x--chip" onClick={() => onClose('x')} />
          </motion.div>
        ) : (
          <motion.div
            key="tin"
            ref={fullRef}
            className="pb-tin__full"
            exit={reduced ? { opacity: 0, transition: { duration: 0.15 } } : { opacity: 0, scale: 0.2, y: 60, transition: { duration: 0.3, ease: 'easeIn' } }}
          >
            <motion.div
              className="pb-tin__wobble"
              initial={false}
              animate={reduced ? { rotate: 0 } : { rotate: [0, 0, 4, -3, 2, -1, 0] }}
              transition={reduced ? { duration: 0 } : { duration: 1.3, times: [0, 0.54, 0.64, 0.74, 0.84, 0.93, 1], ease: 'easeInOut' }}
            >
              <motion.div
                className="pb-tin__lid"
                initial={reduced ? false : { rotate: 360 }}
                animate={{ rotate: 0 }}
                transition={{ duration: 0.7, ease: [0.25, 0.7, 0.35, 1] }}
              >
                <TinLid size={size} />
                <div className="pb-tin__lidtext">
                  <p id={headId} className="pb-tin__headline">
                    {headline}
                  </p>
                  <p className="pb-tin__subline">{subline}</p>
                </div>
                <PopupX variant="brass" className="pb-x--tab" onClick={() => onClose('x')} />
              </motion.div>
            </motion.div>

            <motion.div
              className="pb-tin__tag"
              initial={reduced ? false : { opacity: 0, y: -34, rotate: 5 }}
              animate={{ opacity: 1, y: 0, rotate: reduced ? -1 : [5, -3, 1, -1] }}
              transition={reduced ? { duration: 0.15 } : { delay: 0.78, duration: 0.7, ease: EASE_PAPER }}
            >
              <svg className="pb-tin__twine" width="24" height="30" viewBox="0 0 24 30" aria-hidden="true" focusable="false">
                <g fill="none" strokeLinecap="round">
                  <path d="M12 0 C8 10 16 18 12 30" stroke="#2B1B12" strokeWidth="5" />
                  <path d="M12 0 C8 10 16 18 12 30" stroke="#C29A6B" strokeWidth="3" />
                  <path d="M12 0 C8 10 16 18 12 30" stroke="#3B2618" strokeWidth="1" strokeDasharray="3 2" />
                </g>
              </svg>
              <div className="pb-tin__card">
                <span className="pb-tin__eyelet" aria-hidden="true" />
                <p className="pb-tin__fine">{finePrint}</p>
                {onStorageNote ? (
                  <TextLink standalone className="pb-tin__note" data-chaos-safe="" onClick={onStorageNote}>
                    {COOKIE_FINE_PRINT.link}
                  </TextLink>
                ) : null}
                <div className="pb-tin__acts">
                  {(['accept', 'accept-sadly'] as const).map((v) => (
                    <motion.div
                      key={v}
                      className="pb-tin__act"
                      style={{ order: (v === 'accept') === swapped ? 2 : 1 }}
                      layout={!reduced}
                      transition={{ type: 'spring', stiffness: 380, damping: 22 }}
                    >
                      <StampButton
                        variant={v === 'accept' ? 'solid' : 'outline'}
                        className={v === 'accept' ? undefined : 'pb-ink-burgundy'}
                        data-autofocus={v === 'accept' ? '' : undefined}
                        onPointerEnter={v === 'accept' ? (e) => (e.pointerType === 'mouse' ? void dodge() : undefined) : undefined}
                        onPointerDown={
                          v === 'accept'
                            ? (e) => {
                                if (e.pointerType === 'touch' && dodge()) {
                                  swallow.current = true;
                                  window.setTimeout(() => {
                                    swallow.current = false;
                                  }, 450);
                                }
                              }
                            : undefined
                        }
                        onClick={() => {
                          if (swallow.current) {
                            swallow.current = false;
                            return;
                          }
                          onAction?.(v);
                        }}
                      >
                        {v === 'accept' ? acceptLabel : sadlyLabel}
                      </StampButton>
                    </motion.div>
                  ))}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.aside>
  );
}

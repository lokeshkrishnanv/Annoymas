import { motion } from 'framer-motion';
import { useId, useRef } from 'react';
import { Icon, type IconId } from '../../art/Icon';
import { useSvgId } from '../../art/svgId';
import { InkX } from './a/marks';
import { EASE, REDUCED_FROM, REDUCED_TO, stepsEase } from './a/motion';
import { useCue, useDismiss, useReduced } from './a/shared';
import type { PopupObjectBase } from './a/types';

/*
 * Achievement medal (spec 7.6 `medal`): a 78 x 96 medal on a forest felt plaque, 300 px.
 * 'brass': burgundy and snow ribbon, brass disc, optional icon. 'tin' (fake, P17): kraft "tin" with walnut
 * bevels, a bent pin, PARTICIPATION engraved, and the title in Shantell (handwritten means fake).
 * Entrance: the plaque slides in, the medal drops on its ribbon with a bounce (chime), then one flat,
 * stepped snow glint crosses the disc once (glint=false removes it, critic #34).
 * Exit: when the layer removes it (auto after 4.6 s, Escape, eviction) and `flyTo` returns a rect, the
 * medal flies into that rect (scale .3, 500 ms) and `onLanded` fires; after the X it simply slides out.
 */

export interface MedalContent {
  title: string;
  description?: string;
  /** Kicker line. Default "Achievement unlocked (sort of)". */
  kicker?: string;
  /** Icon engraved on the brass disc (default: an engraved star). Ignored on tin. */
  icon?: IconId;
}

export interface MedalProps extends PopupObjectBase {
  content: MedalContent;
  variant?: 'brass' | 'tin';
  /** Target for the fly-to-chapter-VII exit: chapter VII in the running head, else the Contents tab or ribbon. */
  flyTo?: () => DOMRect | null;
  /** Called when the medal has landed in the flyTo rect (light the gold dot on VII for 3 s). */
  onLanded?: () => void;
  /** One stepped glint across the brass disc after it lands. Default true. */
  glint?: boolean;
}

function BrassMedal({ glint, glintDelay, star }: { glint: boolean; glintDelay: number; star: boolean }) {
  const clip = useSvgId('pa-medal-disc');
  return (
    <svg className="pa-medal__art" width="78" height="96" viewBox="0 0 78 96" aria-hidden="true">
      <defs>
        <clipPath id={clip}>
          <circle cx="39" cy="62" r="29" />
        </clipPath>
      </defs>
      <g strokeLinejoin="round" strokeLinecap="round">
        <path d="M22 0 H56 L50 40 H28 Z" fill="#6B1E2B" />
        <path d="M33 0 H45 L42.5 40 H35.5 Z" fill="#FBF6EA" />
        <path d="M50.8 0 H56 L50 40 H46 Z" fill="#4A1520" />
        <path d="M22 0 H56 L50 40 H28 Z" fill="none" stroke="#2B1B12" strokeWidth="2" />
        <rect x="24" y="36" width="30" height="7" rx="2" fill="#B98A3E" stroke="#2B1B12" strokeWidth="1.8" />
        <circle cx="39" cy="62" r="30" fill="#B98A3E" stroke="#2B1B12" strokeWidth="2.4" />
        <path d="M17 52 A 24 24 0 0 1 49 33" fill="none" stroke="#DDBA72" strokeWidth="5" />
        <path d="M61 72 A 24 24 0 0 1 29 91" fill="none" stroke="#7C5A24" strokeWidth="5" />
        <circle cx="39" cy="62" r="21" fill="none" stroke="#2B1B12" strokeWidth="1.3" strokeDasharray="1.5 3" />
        {star ? (
        <path
          d="M39 49.5 L42.4 57.2 L50.6 57.6 L44.2 62.8 L46.4 70.8 L39 66.2 L31.6 70.8 L33.8 62.8 L27.4 57.6 L35.6 57.2 Z"
          fill="#7C5A24"
          stroke="#2B1B12"
          strokeWidth="1.6"
          className="pa-medal__star"
        />
        ) : null}
      </g>
      {glint ? (
        <g clipPath={`url(#${clip})`}>
          <motion.path
            d="M0 32 L12 32 L-8 96 L-20 96 Z"
            fill="#FBF6EA"
            opacity=".7"
            initial={{ x: 0 }}
            animate={{ x: 96, transition: { delay: glintDelay, duration: 0.5, ease: stepsEase(5) } }}
          />
        </g>
      ) : null}
    </svg>
  );
}

function TinMedal() {
  const arc = useSvgId('pa-medal-arc');
  return (
    <svg className="pa-medal__art" width="78" height="96" viewBox="0 0 78 96" aria-hidden="true">
      <defs>
        <path id={arc} d="M17 64 A 22 22 0 0 1 61 64" />
      </defs>
      <g strokeLinejoin="round" strokeLinecap="round" fill="none">
        {/* the bent safety pin it hangs from */}
        <path d="M24 14 C 30 10 44 9 52 13 L 47 17" stroke="#2B1B12" strokeWidth="4.2" />
        <path d="M24 14 C 30 10 44 9 52 13 L 47 17" stroke="#B98A3E" strokeWidth="2.2" />
        <path d="M24 14 C 25 20 30 23 33 26 L 36.6 31.6" stroke="#2B1B12" strokeWidth="4.2" />
        <path d="M24 14 C 25 20 30 23 33 26 L 36.6 31.6" stroke="#B98A3E" strokeWidth="2.2" />
        <path d="M47 17 C 45 22 43 26 41.6 31.6" stroke="#2B1B12" strokeWidth="4.2" />
        <path d="M47 17 C 45 22 43 26 41.6 31.6" stroke="#B98A3E" strokeWidth="2.2" />
        <circle cx="22.6" cy="14.6" r="3.2" fill="#B98A3E" stroke="#2B1B12" strokeWidth="1.6" />
      </g>
      <g strokeLinejoin="round">
        <path d="M36 30 H42 V36 H36 Z" fill="#7A4E33" stroke="#2B1B12" strokeWidth="1.6" />
        <circle cx="39" cy="63" r="28" fill="#C29A6B" stroke="#2B1B12" strokeWidth="2.4" />
        <path d="M18.6 54 A 22 22 0 0 1 48 37.6" fill="none" stroke="#E6D6B5" strokeWidth="4" strokeLinecap="round" />
        <path d="M59.4 72 A 22 22 0 0 1 30 88.4" fill="none" stroke="#7A4E33" strokeWidth="4" strokeLinecap="round" />
        <circle cx="39" cy="63" r="21.5" fill="none" stroke="#5A3A28" strokeWidth="1.2" />
        {/* a dent: this medal has been sat on */}
        <path d="M50 76 q4 -1 5 -5" fill="none" stroke="#5A3A28" strokeWidth="1.3" strokeLinecap="round" />
        <text fontFamily="'Libre Franklin', Arial, sans-serif" fontWeight="800" fontSize="6.4" letterSpacing=".9" fill="#E6D6B5" dy=".6">
          <textPath href={`#${arc}`} startOffset="50%" textAnchor="middle">
            PARTICIPATION
          </textPath>
        </text>
        <text fontFamily="'Libre Franklin', Arial, sans-serif" fontWeight="800" fontSize="6.4" letterSpacing=".9" fill="#3B2618">
          <textPath href={`#${arc}`} startOffset="50%" textAnchor="middle">
            PARTICIPATION
          </textPath>
        </text>
        <path d="M33 66 L 37.4 70.4 L 46 61" fill="none" stroke="#5A3A28" strokeWidth="2.4" strokeLinecap="round" />
      </g>
    </svg>
  );
}

export function Medal({ content, variant = 'brass', flyTo, onLanded, glint = true, onClose, onCue, className, style }: MedalProps) {
  const reduced = useReduced();
  const cue = useCue(onCue);
  const { via, close } = useDismiss(onClose);
  const titleId = useId();
  const medalRef = useRef<HTMLDivElement>(null);
  const flew = useRef(false);
  const tin = variant === 'tin';

  const medalExit = () => {
    flew.current = false;
    if (reduced) return { opacity: 0, transition: { duration: 0.15 } };
    const target = via.current === 'x' ? null : flyTo?.();
    const el = medalRef.current;
    if (!target || !el) return { x: 30, opacity: 0, transition: { duration: 0.2, ease: EASE.paper } };
    const r = el.getBoundingClientRect();
    flew.current = true;
    return {
      x: target.left + target.width / 2 - (r.left + r.width / 2),
      y: target.top + target.height / 2 - (r.top + r.height / 2),
      scale: 0.3,
      transition: { duration: 0.5, ease: EASE.paper },
    };
  };

  return (
    <div className={['pa-medal', tin ? 'pa-medal--tin' : '', className ?? ''].join(' ').trim()} style={style} data-popup="medal" data-variant={variant} role="dialog" aria-modal="false" aria-labelledby={titleId}>
      <motion.div
        className="pa-medal__plaque"
        initial={reduced ? REDUCED_FROM : { opacity: 0, x: 26 }}
        animate={reduced ? REDUCED_TO : { opacity: 1, x: 0, transition: { duration: 0.22, ease: EASE.paper } }}
        exit={reduced ? { opacity: 0, transition: { duration: 0.15 } } : { opacity: 0, x: 18, transition: { duration: 0.24, ease: EASE.paper } }}
      >
        <div className="pa-medal__copy">
          <p className="pa-medal__kicker">{content.kicker ?? 'Achievement unlocked (sort of)'}</p>
          <h2 className={tin ? 'pa-medal__title pa-medal__title--hand' : 'pa-medal__title'} id={titleId}>
            {content.title}
          </h2>
          {content.description ? <p className="pa-medal__desc">{content.description}</p> : null}
        </div>
        <button type="button" className="pa-x pa-medal__x" aria-label="Close" data-chaos-safe="" onClick={close}>
          <span className="pa-minikey">
            <InkX size={10} weight={2.4} colour="#FBF6EA" />
          </span>
        </button>
      </motion.div>
      <motion.div
        ref={medalRef}
        className="pa-medal__hang"
        initial={reduced ? { opacity: 0 } : { opacity: 0, y: -64 }}
        animate={
          reduced
            ? { opacity: 1, transition: { duration: 0.15 } }
            : { opacity: 1, y: 0, transition: { y: { type: 'spring', stiffness: 420, damping: 13, delay: 0.12 }, opacity: { duration: 0.08, delay: 0.12 } } }
        }
        variants={{ out: medalExit }}
        exit="out"
        onAnimationStart={(def) => {
          if (!reduced && def && typeof def === 'object' && 'y' in def && (def as { y?: number }).y === 0) window.setTimeout(() => cue('chime'), 330);
        }}
        onAnimationComplete={(def) => {
          if (def === 'out' && flew.current) onLanded?.();
        }}
      >
        {tin ? <TinMedal /> : <BrassMedal glint={glint && !reduced} glintDelay={0.75} star={!content.icon} />}
        {!tin && content.icon ? (
          <span className="pa-medal__icon" aria-hidden="true">
            <Icon name={content.icon} size={22} />
          </span>
        ) : null}
      </motion.div>
    </div>
  );
}

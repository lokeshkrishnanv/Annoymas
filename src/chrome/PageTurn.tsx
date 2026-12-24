import { AnimatePresence, motion } from 'framer-motion';
import { useRef, type ReactNode } from 'react';
import { useIsMobile, useReducedMotionPref } from '../core/motion';

/*
 * Page transitions (spec 7.16). Children are keyed by routeKey.
 * Desktop: the outgoing page rotates rotateY(0 to -100deg) about its left edge, perspective 1800 px, 650 ms,
 * with a flat cocoa band sweeping 0 to 18% across it while the incoming page waits underneath.
 * Mobile: a 300 ms slide (translateX 8%) and fade. Reduced motion: a 150 ms crossfade.
 * The wiring wave plays the paper rustle from onTurnStart.
 */

export interface PageTurnProps {
  /** The current route id. A new value triggers the transition. */
  routeKey: string;
  children: ReactNode;
  /** auto picks from the viewport and the reduced-motion preference. Galleries force one. */
  mode?: 'auto' | 'turn' | 'slide' | 'fade';
  /** Fires when an outgoing page starts leaving (play the rustle here). */
  onTurnStart?: () => void;
  /** Fires when the outgoing page has fully left. */
  onTurnEnd?: () => void;
  className?: string;
}

const EASE_PAPER = [0.4, 0.1, 0.2, 1] as const;

export function PageTurn({ routeKey, children, mode = 'auto', onTurnStart, onTurnEnd, className }: PageTurnProps) {
  const reduced = useReducedMotionPref();
  const mobile = useIsMobile();
  const kind = reduced ? 'fade' : mode === 'auto' ? (mobile ? 'slide' : 'turn') : mode;
  const first = useRef(true);
  const cur = first.current;
  first.current = false;

  const page =
    kind === 'turn'
      ? {
          initial: false as const,
          animate: { rotateY: 0, opacity: 1 },
          exit: { rotateY: -100, opacity: 1, transition: { duration: 0.65, ease: EASE_PAPER } },
        }
      : kind === 'slide'
        ? {
            initial: cur ? (false as const) : { opacity: 0, x: '8%' },
            animate: { opacity: 1, x: 0, transition: { duration: 0.3, ease: EASE_PAPER } },
            exit: { opacity: 0, x: '-8%', transition: { duration: 0.3, ease: EASE_PAPER } },
          }
        : {
            initial: cur ? (false as const) : { opacity: 0 },
            animate: { opacity: 1, transition: { duration: 0.15 } },
            exit: { opacity: 0, transition: { duration: 0.15 } },
          };

  return (
    <div className={['pt', className].filter(Boolean).join(' ')} data-turn={kind}>
      <AnimatePresence initial={false} mode={kind === 'turn' ? 'popLayout' : 'sync'} onExitComplete={onTurnEnd}>
        <motion.div
          key={routeKey}
          className="pt__page"
          style={kind === 'turn' ? { transformOrigin: '0% 50%', willChange: 'transform' } : undefined}
          {...page}
          onAnimationStart={(def) => {
            if (def === 'exit') onTurnStart?.();
          }}
        >
          {children}
          {kind === 'turn' ? <PageBand /> : null}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function PageBand() {
  return <motion.span className="pt__band" aria-hidden="true" initial={{ opacity: 0 }} exit={{ opacity: 0.18, transition: { duration: 0.65 } }} />;
}

import { AnimatePresence, motion, useIsPresent, type MotionStyle, type TargetAndTransition, type Transition } from 'framer-motion';
import { useRef, type CSSProperties, type MouseEvent, type ReactNode, type RefObject } from 'react';
import { useReducedMotionPref } from '../core/motion';
import { useFocusTrap, useScrollLock, type ReturnFocusTarget } from './a11y';
import { cx } from './cx';
import { Portal } from './Portal';
import { useLatest } from './useLatest';

/*
 * Sheet: the modal mechanism under requested dialogs, the Control Cabinet and the Contents page.
 * It supplies position, the flat scrim, motion, role="dialog" + aria-modal, a focus trap, Escape, focus
 * return and a scroll lock without layout shift. It draws no material: the child is the object
 * (a walnut cabinet door, a torn ivory Contents page, a Paper). Portalled to body at z 80 by default,
 * so the dock (z 90) stays above it and clickable.
 */

export type SheetSide = 'right' | 'bottom' | 'full';
export type SheetMotion = 'auto' | 'fade' | 'none';

export interface SheetProps {
  open: boolean;
  /** Escape, the scrim and your own close object call this. */
  onClose: () => void;
  /** id of the visible title. Use aria-label when there is none. */
  labelledBy?: string;
  'aria-label'?: string;
  'aria-describedby'?: string;
  /** right: 420 px slide-over. bottom: full-width sheet (lift it above the dock with bottomOffset). full: the whole viewport. */
  side?: SheetSide;
  /** Default var(--z-sheets) (80). */
  zIndex?: number | string;
  /** Focused on open. Default: the first tabbable element in the panel. */
  initialFocusRef?: RefObject<HTMLElement | null>;
  /** Where focus goes on close if the opener is gone or unfocusable. Last resort: body. */
  returnFocus?: ReturnFocusTarget;
  /** The flat cocoa scrim rgba(28,18,12,.55). Default true. */
  scrim?: boolean;
  /** Clicking the scrim (or the empty part of a full panel) closes. Default true. */
  closeOnScrim?: boolean;
  role?: 'dialog' | 'alertdialog';
  /** CSS length the bottom sheet sits above, for example "calc(80px + env(safe-area-inset-bottom))". */
  bottomOffset?: string;
  /** auto: right slides in from the right, bottom rises, full drops from the top. fade: 150 ms fade and 8 px rise. none: instant (animate the child yourself). Reduced motion always fades. */
  motion?: SheetMotion;
  /** CSS selector focus may visit without being pulled back (for example the dock). */
  allowFocusOutside?: string;
  /** Panel class and style (the panel is the role="dialog" element). */
  className?: string;
  style?: CSSProperties;
  /** After the exit animation has finished and the sheet is gone. */
  onExitComplete?: () => void;
  children?: ReactNode;
}

interface MotionSet {
  initial: TargetAndTransition;
  animate: TargetAndTransition;
  exit: TargetAndTransition;
  transition: Transition;
}

const EASE_PAPER = [0.2, 0.8, 0.2, 1] as const;
const EASE_DROP = [0.5, 0, 0.9, 0.4] as const;

function motionFor(side: SheetSide, kind: SheetMotion, reduced: boolean): MotionSet {
  if (kind === 'none') {
    return { initial: { opacity: 1 }, animate: { opacity: 1 }, exit: { opacity: 1, transition: { duration: 0 } }, transition: { duration: 0 } };
  }
  if (reduced || kind === 'fade') {
    return {
      initial: { opacity: 0, y: 8 },
      animate: { opacity: 1, y: 0 },
      exit: { opacity: 0, y: 8, transition: { duration: 0.15, ease: 'easeIn' } },
      transition: { duration: 0.15, ease: 'easeOut' },
    };
  }
  const exitT: Transition = { duration: 0.22, ease: EASE_DROP };
  if (side === 'right') {
    return { initial: { x: '100%' }, animate: { x: 0 }, exit: { x: '100%', transition: exitT }, transition: { duration: 0.34, ease: EASE_PAPER } };
  }
  if (side === 'bottom') {
    return { initial: { y: '100%' }, animate: { y: 0 }, exit: { y: '100%', transition: exitT }, transition: { duration: 0.34, ease: EASE_PAPER } };
  }
  return { initial: { y: '-100%' }, animate: { y: 0 }, exit: { y: '-100%', transition: exitT }, transition: { duration: 0.42, ease: EASE_PAPER } };
}

export function Sheet(props: SheetProps) {
  const { open, onExitComplete } = props;
  return (
    <Portal>
      <AnimatePresence onExitComplete={onExitComplete}>{open ? <SheetLayer key="np-sheet" {...props} /> : null}</AnimatePresence>
    </Portal>
  );
}

function SheetLayer({
  onClose,
  labelledBy,
  side = 'right',
  zIndex,
  initialFocusRef,
  returnFocus,
  scrim = true,
  closeOnScrim = true,
  role = 'dialog',
  bottomOffset,
  motion: motionKind = 'auto',
  allowFocusOutside,
  className,
  style,
  children,
  ...aria
}: SheetProps) {
  const present = useIsPresent();
  const reduced = useReducedMotionPref();
  const panelRef = useRef<HTMLDivElement>(null);
  const close = useLatest(onClose);

  useFocusTrap(panelRef, {
    active: present,
    initialFocusRef,
    returnFocus,
    allowOutside: allowFocusOutside,
    onEscape: () => close.current(),
  });
  useScrollLock(present);

  const m = motionFor(side, motionKind, reduced);
  const onPanelClick = (e: MouseEvent<HTMLDivElement>) => {
    if (closeOnScrim && side === 'full' && e.target === e.currentTarget) close.current();
  };
  const panelStyle = {
    ...(bottomOffset ? { '--sheet-bottom': bottomOffset } : null),
    ...style,
  } as MotionStyle;

  return (
    <div className="np-sheet-root" style={{ zIndex: zIndex ?? 'var(--z-sheets)' }} data-sheet-side={side}>
      {scrim ? (
        <motion.div
          className="np-sheet-scrim"
          aria-hidden="true"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: reduced ? 0.15 : 0.2 } }}
          transition={{ duration: reduced ? 0.15 : 0.22 }}
          onClick={closeOnScrim ? () => close.current() : undefined}
        />
      ) : null}
      <motion.div
        ref={panelRef}
        role={role}
        aria-modal={allowFocusOutside ? undefined : true}
        aria-labelledby={labelledBy}
        aria-label={aria['aria-label']}
        aria-describedby={aria['aria-describedby']}
        tabIndex={-1}
        className={cx('np-sheet', className)}
        data-side={side}
        style={panelStyle}
        initial={m.initial}
        animate={m.animate}
        exit={m.exit}
        transition={m.transition}
        onClick={onPanelClick}
      >
        {children}
      </motion.div>
    </div>
  );
}

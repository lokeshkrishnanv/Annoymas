import { AnimatePresence, motion } from 'framer-motion';
import { useId, type ReactNode } from 'react';
import { useReducedMotionPref } from '../../core/motion';
import { formatINR } from '../../data/copy/products';
import { REGISTER_COPY } from '../../data/copy/shop';
import { TillFlags } from '../../art/scenes/emporium/Till';

/*
 * Phones (spec 8.4 mobile): the register becomes a sticky brass counter bar at
 * bottom: calc(88px + env(safe-area-inset-bottom)), above the dock rail. It shows the price flags, the item
 * count and the total; RING IT UP sits on the bar. Tapping the flags pulls the till drawer up as a panel
 * holding the receipt, the Form S-1 copies, the loader and the final receipt.
 */

export interface CounterBarProps {
  flags: string;
  flagsLying?: boolean;
  flagsLabel?: string;
  count: number;
  total: number;
  open: boolean;
  /** Increment to replay the jam rattle. */
  rattle?: number;
  onToggle: () => void;
  /** The RING IT UP control (rendered by the Shop through <Control/>). */
  checkout: ReactNode;
  /** Panel contents (receipt, forms, loader, final receipt, CONTINUE SHOPPING). */
  children?: ReactNode;
}

export function CounterBar({ flags, flagsLying = false, flagsLabel, count, total, open, rattle = 0, onToggle, checkout, children }: CounterBarProps) {
  const reduced = useReducedMotionPref();
  const panelId = useId();
  const { amount } = formatINR(total);
  return (
    <div className="emp-bar" data-open={open ? 'true' : 'false'}>
      <AnimatePresence initial={false}>
        {open ? (
          <motion.div
            key="panel"
            id={panelId}
            className="emp-bar__panel"
            initial={reduced ? { opacity: 0 } : { y: 40, opacity: 0 }}
            animate={reduced ? { opacity: 1 } : { y: 0, opacity: 1 }}
            exit={reduced ? { opacity: 0 } : { y: 40, opacity: 0 }}
            transition={{ duration: reduced ? 0.15 : 0.32, ease: [0.2, 0.8, 0.2, 1] }}
          >
            {children}
          </motion.div>
        ) : null}
      </AnimatePresence>
      <motion.div
        className="emp-bar__rail"
        initial={false}
        animate={rattle > 0 && !reduced ? { x: rattle % 2 ? [0, -2, 2, -2, 2, 0] : [0, 2, -2, 2, -2, 0] } : { x: 0 }}
        transition={{ duration: 0.3 }}
      >
        <span className="emp-bar__screw emp-bar__screw--l" aria-hidden="true" />
        <button
          type="button"
          className="emp-bar__toggle"
          onClick={onToggle}
          aria-expanded={open}
          aria-controls={panelId}
          aria-label={`${open ? REGISTER_COPY.receiptHide : REGISTER_COPY.receiptToggle}. ${REGISTER_COPY.counterItems(count)}, total ${amount} rupees`}
        >
          <TillFlags text={flags} lying={flagsLying} label={flagsLabel} className="emp-bar__flags" />
          <span className="emp-bar__sum" aria-hidden="true">
            <span className="emp-bar__total tabular">
              <span className="cur">₹</span>
              {amount}
            </span>
            <span className="emp-bar__count">{REGISTER_COPY.counterItems(count)}</span>
          </span>
          {rattle > 0 ? (
            <span key={rattle} className="emp-bar__jam hand" aria-hidden="true">
              {REGISTER_COPY.jam}
            </span>
          ) : null}
        </button>
        <span className="emp-bar__checkout">{checkout}</span>
        <span className="emp-bar__screw emp-bar__screw--r" aria-hidden="true" />
      </motion.div>
    </div>
  );
}

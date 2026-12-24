import { AnimatePresence, motion } from 'framer-motion';
import { useId, type ReactNode } from 'react';
import { BrassPlate } from '../../ui';
import { useReducedMotionPref } from '../../core/motion';
import { formatINR } from '../../data/copy/products';
import { REGISTER_COPY, SHOP_LABELS } from '../../data/copy/shop';
import { TillBody, TillDrawerFront, TillFlags } from '../../art/scenes/emporium/Till';

/*
 * The brass register on the counter (desktop and tablet). Presentational: the Shop flow decides what the
 * flags spell, whether the drawer is open or rattling, and what lies in the tray under the drawer.
 */

export interface RegisterProps {
  /** What the price flags spell (count, a lie, or the loader percent). */
  flags: string;
  flagsLying?: boolean;
  flagsLabel?: string;
  /** Total shown in the display window, in imaginary rupees. */
  total: number;
  drawerOpen: boolean;
  /** Increment to replay the 2 px jam rattle. 0 means never rattled. */
  rattle?: number;
  onPull: () => void;
  /** Tray contents under the drawer (receipt, Form S-1, the loader, the final receipt) plus its two keys. */
  children?: ReactNode;
  className?: string;
}

export function Register({ flags, flagsLying = false, flagsLabel, total, drawerOpen, rattle = 0, onPull, children, className }: RegisterProps) {
  const reduced = useReducedMotionPref();
  const trayId = useId();
  const { amount } = formatINR(total);
  return (
    <div className={className ? `emp-register ${className}` : 'emp-register'} data-elf-perch="shop-register">
      <div className="emp-register__flags">
        <TillFlags text={flags} lying={flagsLying} label={flagsLabel} />
      </div>
      <div className="emp-register__body">
        <TillBody className="emp-register__art" />
        <p className="emp-register__window tabular" aria-label={`Till total ${amount} rupees`}>
          <span className="cur">₹</span>
          {amount}
        </p>
        <p className="emp-register__maker" aria-hidden="true">
          {REGISTER_COPY.maker}
        </p>
      </div>
      <div className="emp-register__drawer" data-open={drawerOpen ? 'true' : 'false'}>
        <motion.div
          className="emp-register__drawer-face"
          initial={false}
          animate={rattle > 0 && !reduced ? { x: rattle % 2 ? [0, -2, 2, -2, 2, 0] : [0, 2, -2, 2, -2, 0] } : { x: 0 }}
          transition={{ duration: 0.3 }}
        >
          <TillDrawerFront className="emp-register__drawer-art" />
          <BrassPlate
            className="emp-register__pull"
            onClick={onPull}
            aria-expanded={drawerOpen}
            aria-controls={trayId}
            aria-label={drawerOpen ? SHOP_LABELS.drawerClose : SHOP_LABELS.drawerOpen}
            seed="till-pull"
          >
            {SHOP_LABELS.drawerPull}
          </BrassPlate>
          {rattle > 0 ? (
            <span key={`n${rattle}`} className="emp-register__jam hand" aria-hidden="true">
              {REGISTER_COPY.jam}
              <small>{REGISTER_COPY.jamNote}</small>
            </span>
          ) : null}
        </motion.div>
      </div>
      <div className="emp-register__tray" id={trayId}>
        <AnimatePresence initial={false}>
          {drawerOpen ? (
            <motion.div
              key="tray"
              className="emp-register__tray-inner"
              initial={reduced ? { opacity: 0 } : { scaleY: 0.2, opacity: 0 }}
              animate={reduced ? { opacity: 1 } : { scaleY: 1, opacity: 1 }}
              exit={reduced ? { opacity: 0 } : { scaleY: 0.2, opacity: 0 }}
              transition={{ duration: reduced ? 0.15 : 0.42, ease: [0.2, 0.8, 0.2, 1] }}
              style={{ transformOrigin: 'top center' }}
            >
              {children}
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </div>
  );
}

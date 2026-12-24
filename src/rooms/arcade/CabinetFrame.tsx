import { createContext, useContext, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import type { GameId } from '../../games/types';
import { Control } from '../kit';
import { Icon } from '../../art/Icon';
import { ARCADE_COPY } from '../../data/copy/arcade';
import { Bulb, useLoopPause } from './bulbs';
import { FrameCrest, FrameKickDecor } from '../../art/scenes/arcade/FrameDecor';

/*
 * CabinetFrame: the play view of one arcade machine (spec 8.3 Play mode; critic #3).
 * A full-width cabinet (max 1100 px): marquee header 72 px (48 px narrow), the game window
 * (logical canvas 720x440 when the window column is 600 px or wider, else 360x480), a control
 * plate 96 px (72 px narrow), the typed instruction card on the right (wide) or below (narrow),
 * the brass plate "Step away from the machine" and the printed rule.
 *
 * Fit: the window is capped by --arc-window-max-h (viewport height minus the running head,
 * marquee, plate and dock reserve), so the window and plate stay clear of the compact dock
 * at 1366x768 and 375x667. Override --arc-reserve on .arc-frame to tune it.
 */

export type CabinetVariant = GameId;

export interface CabinetWindowBox {
  /** Rendered size of the window in CSS px. */
  width: number;
  height: number;
  /** Logical canvas: 720x440 (wide window) or 360x480 (narrow window). */
  logicalWidth: number;
  logicalHeight: number;
  /** width / logicalWidth. */
  scale: number;
}

export interface CabinetContextValue {
  variant: CabinetVariant;
  /** 'wide': instructions and HUD in the right column. 'narrow': one column (phones, tablets). */
  layout: 'wide' | 'narrow';
  box: CabinetWindowBox;
}

const CabinetContext = createContext<CabinetContextValue | null>(null);

/** Read the cabinet's layout and window box from inside any slot. Returns null outside a CabinetFrame. */
export function useCabinet(): CabinetContextValue | null {
  return useContext(CabinetContext);
}

export interface CabinetFrameProps {
  variant: CabinetVariant;
  /** Name painted on the marquee, e.g. "THE CHIMNEY DROP". */
  title: string;
  /**
   * The game window. Fill it: the slot is a positioned box with an explicit width and height
   * (render your canvas at 100% x 100%). A function receives the measured box.
   */
  window: ReactNode | ((box: CabinetWindowBox) => ReactNode);
  /** Cabinet-face instruments outside the canvas (odometer, timer dial, lives, lamps, porthole). */
  faceHud?: ReactNode;
  /** Contents of the brass control plate under the window (centred). */
  controls?: ReactNode;
  /** The typed instruction card (TypedCard, with StickyNotes over it). */
  instructions: ReactNode;
  /** The brass plate "Step away from the machine". */
  onStepAway: () => void;
  /** A ResultTicket: it feeds out of the ticket slot at the top of the window. */
  ticket?: ReactNode;
  /** Tinsel's marquee name swap on the play-view marquee (rare; the room swaps names more often). */
  titleSwap?: string | null;
  /** Overlays positioned over the whole cabinet (start screens, banners that must cover the face). */
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
}

const LOGICAL_WIDE = { w: 720, h: 440 };
const LOGICAL_NARROW = { w: 360, h: 480 };

export function CabinetFrame({
  variant,
  title,
  window: windowSlot,
  faceHud,
  controls,
  instructions,
  onStepAway,
  ticket,
  titleSwap,
  children,
  className,
  style,
}: CabinetFrameProps) {
  const rootRef = useRef<HTMLElement>(null);
  const screenRef = useRef<HTMLDivElement>(null);
  const windowRef = useRef<HTMLDivElement>(null);
  const loops = useLoopPause(rootRef);
  const [layout, setLayout] = useState<'wide' | 'narrow'>('wide');
  const [logical, setLogical] = useState(LOGICAL_WIDE);
  const [size, setSize] = useState({ w: LOGICAL_WIDE.w, h: LOGICAL_WIDE.h });

  useLayoutEffect(() => {
    const root = rootRef.current;
    const screen = screenRef.current;
    const win = windowRef.current;
    if (!root || !screen || !win) return;
    const measure = () => {
      const rw = root.getBoundingClientRect().width;
      setLayout(rw >= 900 ? 'wide' : 'narrow');
      const sw = screen.getBoundingClientRect().width;
      setLogical(sw >= 600 ? LOGICAL_WIDE : LOGICAL_NARROW);
      const r = win.getBoundingClientRect();
      setSize((s) => (Math.abs(s.w - r.width) < 0.5 && Math.abs(s.h - r.height) < 0.5 ? s : { w: r.width, h: r.height }));
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(measure);
    ro.observe(root);
    ro.observe(screen);
    ro.observe(win);
    return () => ro.disconnect();
  }, []);

  const box = useMemo<CabinetWindowBox>(
    () => ({
      width: Math.round(size.w),
      height: Math.round(size.h),
      logicalWidth: logical.w,
      logicalHeight: logical.h,
      scale: size.w > 0 ? size.w / logical.w : 1,
    }),
    [size, logical],
  );
  const ctx = useMemo<CabinetContextValue>(() => ({ variant, layout, box }), [variant, layout, box]);
  const sideBulbs = layout === 'wide' ? 5 : 2;
  const vars = {
    '--arc-ar': `${logical.w} / ${logical.h}`,
    '--arc-aspect': String(logical.w / logical.h),
    ...style,
  } as CSSProperties;

  return (
    <CabinetContext.Provider value={ctx}>
      <section
        ref={rootRef}
        className={`arc-frame${className ? ` ${className}` : ''}`}
        data-variant={variant}
        data-layout={layout}
        data-loops={loops}
        data-logical={`${logical.w}x${logical.h}`}
        aria-label={title}
        style={vars}
      >
        <div className="arc-frame__body arc-wood">
          <FrameCrest variant={variant} layout={layout} />
          <header className="arc-frame__marquee">
            <span className="arc-frame__bulbs" aria-hidden="true">
              {Array.from({ length: sideBulbs }, (_, i) => (
                <Bulb key={i} phase={i} />
              ))}
            </span>
            <h2 className="arc-frame__title" data-swapped={titleSwap ? '' : undefined}>
              <span className="arc-frame__title-text">{title}</span>
              {titleSwap ? (
                <span className="arc-frame__title-swap" aria-hidden="true">
                  {titleSwap}
                </span>
              ) : null}
            </h2>
            <span className="arc-frame__bulbs" aria-hidden="true">
              {Array.from({ length: sideBulbs }, (_, i) => (
                <Bulb key={i} phase={sideBulbs - i} />
              ))}
            </span>
          </header>

          <div className="arc-frame__grid">
            <div className="arc-frame__step">
              <Control
                trollKey="games:step-away"
                kind="secondary"
                variant="plate"
                safe
                label={ARCADE_COPY.frame.stepAway}
                look={{ size: layout === 'wide' ? 'md' : 'sm', icon: 'back' }}
                action={onStepAway}
                className="arc-frame__step-btn"
              >
                {layout === 'wide' ? (
                  ARCADE_COPY.frame.stepAway
                ) : (
                  <>
                    <Icon name="back" size={20} />
                    <span>{ARCADE_COPY.frame.stepAwayShort}</span>
                  </>
                )}
              </Control>
            </div>

            {faceHud ? <div className="arc-frame__hud">{faceHud}</div> : null}

            <div className="arc-frame__screen" ref={screenRef}>
              <div className="arc-frame__bezel">
                <span className="arc-frame__slot" aria-hidden="true">
                  <span className="arc-frame__slot-mouth" />
                  <span className="arc-frame__slot-label">{ARCADE_COPY.frame.ticketSlot}</span>
                </span>
                <div className="arc-frame__window" ref={windowRef}>
                  {typeof windowSlot === 'function' ? windowSlot(box) : windowSlot}
                  <span className="arc-frame__glint" aria-hidden="true" />
                </div>
                {ticket ? <div className="arc-frame__ticket">{ticket}</div> : null}
                <span className="arc-screw arc-frame__screw arc-frame__screw--tl" style={{ '--slot': '35deg' } as CSSProperties} aria-hidden="true" />
                <span className="arc-screw arc-frame__screw arc-frame__screw--tr" style={{ '--slot': '-20deg' } as CSSProperties} aria-hidden="true" />
                <span className="arc-screw arc-frame__screw arc-frame__screw--bl" style={{ '--slot': '80deg' } as CSSProperties} aria-hidden="true" />
                <span className="arc-screw arc-frame__screw arc-frame__screw--br" style={{ '--slot': '12deg' } as CSSProperties} aria-hidden="true" />
              </div>
            </div>

            <div className="arc-frame__plate arc-brass">
              <span className="arc-screw" style={{ '--slot': '64deg' } as CSSProperties} aria-hidden="true" />
              <div className="arc-frame__controls">{controls}</div>
              <span className="arc-screw" style={{ '--slot': '-38deg' } as CSSProperties} aria-hidden="true" />
            </div>

            <div className="arc-frame__card">{instructions}</div>

            <p className="arc-frame__rule">{ARCADE_COPY.frame.rule}</p>
          </div>

          <div className="arc-frame__kick" aria-hidden="true">
            <FrameKickDecor variant={variant} />
            <span className="arc-frame__coin-door arc-brass">
              <span className="arc-frame__coin-mouth" />
              <span className="arc-frame__coin-text">{ARCADE_COPY.coin.plate}</span>
            </span>
          </div>
        </div>
        {children ? <div className="arc-frame__overlay">{children}</div> : null}
      </section>
    </CabinetContext.Provider>
  );
}

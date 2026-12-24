import { useMemo, type CSSProperties, type ReactNode, type Ref } from 'react';
import { seedOf, mulberry32 } from '../art/geometry';
import { CloseX, KeyCap, KraftTag, StampButton, Ticket, WoodSign, type CloseXVariant } from '../ui';

/*
 * Small printed objects shared by the loaders, the interstitials and the Proclamation (owner: overlays-visuals).
 *
 * The buttons here are the "way forward" controls of overlays. They are never trolled (they are part of a troll,
 * like popup actions; spec 10.4), so they render the ui-kit objects directly and carry data-chaos-safe.
 */

export function cx(...parts: (string | false | null | undefined)[]): string {
  return parts.filter(Boolean).join(' ');
}

interface BaseButtonProps {
  children: ReactNode;
  onClick?: () => void;
  className?: string;
  style?: CSSProperties;
  /** Accessible name when the visible label is not enough. */
  ariaLabel?: string;
  disabled?: boolean;
  buttonRef?: Ref<HTMLButtonElement>;
  /** Extra data attributes (data-testid and so on). */
  attrs?: Record<string, string | undefined>;
}

/** Typewriter key (spec 7.5) from the ui-kit: small actions, Esc, Skip, Cancel. */
export function KeyButton({ children, onClick, className, style, ariaLabel, disabled, buttonRef, attrs, size = 'md', tone = 'cocoa' }: BaseButtonProps & { size?: 'sm' | 'md'; tone?: 'cocoa' | 'forest' | 'red' | 'ivory' }) {
  return (
    <KeyCap ref={buttonRef} size={size} tone={tone} className={className} style={style} aria-label={ariaLabel} disabled={disabled} data-chaos-safe="" onClick={onClick} {...attrs}>
      {children}
    </KeyCap>
  );
}

/** Notched ticket (spec 4.3, 7.5) from the ui-kit, with the "Admit / One" stub. */
export function TicketButton({
  children,
  onClick,
  className,
  style,
  ariaLabel,
  disabled,
  buttonRef,
  attrs,
  tone = 'red',
  size = 'md',
  stub,
}: BaseButtonProps & { tone?: 'red' | 'gold' | 'forest' | 'burgundy'; size?: 'md' | 'lg' | 'full'; stub?: string | null }) {
  return (
    <Ticket
      ref={buttonRef}
      variant={tone}
      size={size}
      stub={stub === undefined ? 'Admit / One' : stub}
      className={className}
      style={style}
      aria-label={ariaLabel}
      disabled={disabled}
      data-chaos-safe=""
      onClick={onClick}
      {...attrs}
    >
      {children}
    </Ticket>
  );
}

/** Rubber-stamp action (spec 7.5) from the ui-kit: outline or solid red. Popup and form actions. */
export function SafeStamp({ children, onClick, className, style, ariaLabel, disabled, buttonRef, attrs, solid = false }: BaseButtonProps & { solid?: boolean }) {
  return (
    <StampButton
      ref={buttonRef}
      variant={solid ? 'solid' : 'outline'}
      tone="red"
      className={className}
      style={style}
      aria-label={ariaLabel}
      disabled={disabled}
      data-chaos-safe=""
      onClick={onClick}
      {...attrs}
    >
      {children}
    </StampButton>
  );
}

/** Kraft tag (spec 7.5) from the ui-kit: clipped corners, brass eyelet, twine loop, Shantell 700; swings on hover. */
export function TagButton({ children, onClick, className, style, ariaLabel, disabled, buttonRef, attrs, tilt = -2 }: BaseButtonProps & { tilt?: number }) {
  return (
    <KraftTag ref={buttonRef} rotation={tilt} className={className} style={style} aria-label={ariaLabel} disabled={disabled} data-chaos-safe="" onClick={onClick} {...attrs}>
      {children}
    </KraftTag>
  );
}

/** Wooden sign with an arrow end (spec 7.5) from the ui-kit: walnut, Fell SC snow, never animated. */
export function SignButton({ children, onClick, className, style, ariaLabel, disabled, buttonRef, attrs, arrow = 'right' }: BaseButtonProps & { arrow?: 'right' | 'left' | 'none' }) {
  return (
    <WoodSign ref={buttonRef} arrow={arrow} className={className} style={style} aria-label={ariaLabel} disabled={disabled} data-chaos-safe="" onClick={onClick} {...attrs}>
      {children}
    </WoodSign>
  );
}

/** The in-material X every overlay shows (CRITIC #1): aria-label Close, 44 px hit. From the ui-kit. */
export function OverlayX({
  onClick,
  label = 'Close',
  variant = 'standard',
  tone = 'ink',
  className,
  style,
}: {
  onClick: () => void;
  label?: string;
  variant?: CloseXVariant;
  tone?: 'ink' | 'snow';
  className?: string;
  style?: CSSProperties;
}) {
  return <CloseX variant={variant} tone={tone} label={label} className={cx('ov-x', className)} style={style} onClick={onClick} data-overlay-close="" />;
}

/** Red-bead sewing pin (spec 4.5). Decorative. */
export function Pin({ className, style, tilt = 8 }: { className?: string; style?: CSSProperties; tilt?: number }) {
  return (
    <svg className={cx('ov-pin', className)} style={{ ...style, transform: `rotate(${tilt}deg)` }} viewBox="0 0 40 56" width="40" height="56" aria-hidden="true">
      <ellipse cx="22" cy="54" rx="5" ry="1.6" fill="#2B1B12" opacity=".18" />
      <line x1="20" y1="18" x2="20" y2="53" stroke="#7C5A24" strokeWidth="2.4" strokeLinecap="round" />
      <line x1="20" y1="18" x2="20" y2="53" stroke="#2B1B12" strokeWidth=".8" strokeLinecap="round" opacity=".6" />
      <circle cx="20" cy="13" r="11" fill="#B23A30" stroke="#2B1B12" strokeWidth="2" />
      <path d="M13.5 9.5 A 7 7 0 0 1 19 6" fill="none" stroke="#FBF6EA" strokeWidth="2.6" strokeLinecap="round" opacity=".85" />
    </svg>
  );
}

/** Brass thumbtack (spec 4.5). Decorative. */
export function Thumbtack({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg className={cx('ov-tack', className)} style={style} viewBox="0 0 20 20" width="20" height="20" aria-hidden="true">
      <circle cx="11" cy="11.5" r="7" fill="#2B1B12" opacity=".2" />
      <circle cx="10" cy="10" r="7" fill="#B98A3E" stroke="#2B1B12" strokeWidth="1.6" />
      <path d="M5.8 8.6 A 4.6 4.6 0 0 1 9.4 5.4" fill="none" stroke="#DDBA72" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

/** Masking tape strip (spec 4.5): aged at 85%, jagged short ends, seeded tilt within 6deg. */
export function MaskingTape({ seed, className, style, width = 70 }: { seed: string; className?: string; style?: CSSProperties; width?: number }) {
  const { tilt, clip } = useMemo(() => {
    const r = mulberry32(seedOf(seed));
    const t = (r() * 2 - 1) * 6;
    const j = () => (r() * 3).toFixed(1);
    const c = `polygon(${j()}px 0, calc(100% - ${j()}px) 0, 100% 30%, calc(100% - ${j()}px) 55%, 100% 78%, calc(100% - ${j()}px) 100%, ${j()}px 100%, 0 72%, ${j()}px 48%, 0 22%)`;
    return { tilt: t, clip: c };
  }, [seed]);
  return <span className={cx('ov-tape', className)} style={{ ...style, width, transform: `${style?.transform ?? ''} rotate(${tilt.toFixed(2)}deg)`, clipPath: clip }} aria-hidden="true" />;
}

/** Holly sprig ornament (two leaves, three berries) for letterheads and broadsides. Decorative. */
export function Holly({ size = 28, className, style }: { size?: number; className?: string; style?: CSSProperties }) {
  return (
    <svg className={className} style={style} viewBox="0 0 40 28" width={size * (40 / 28)} height={size} aria-hidden="true">
      <g transform="translate(1.3 1)">
        <path d="M20 16 C14 6 6 8 2 4 C4 10 2 14 6 18 C10 20 16 20 20 16 Z" fill="#1F3D2B" />
        <path d="M20 16 C26 6 34 8 38 4 C36 10 38 14 34 18 C30 20 24 20 20 16 Z" fill="#1F3D2B" />
        <circle cx="17" cy="19" r="3.4" fill="#B23A30" />
        <circle cx="23" cy="19" r="3.4" fill="#B23A30" />
        <circle cx="20" cy="23.5" r="3.4" fill="#B23A30" />
      </g>
      <g fill="none" stroke="#2B1B12" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5">
        <path d="M20 16 C14 6 6 8 2 4 C4 10 2 14 6 18 C10 20 16 20 20 16 Z" />
        <path d="M20 16 C26 6 34 8 38 4 C36 10 38 14 34 18 C30 20 24 20 20 16 Z" />
        <path d="M19 15 C14 11 9 9 5 7 M21 15 C26 11 31 9 35 7" strokeWidth="1" />
        <circle cx="17" cy="19" r="3.4" />
        <circle cx="23" cy="19" r="3.4" />
        <circle cx="20" cy="23.5" r="3.4" />
      </g>
    </svg>
  );
}

/** Pointing hand (manicule), drawn small for broadside rules. Decorative. */
export function ManiculeSmall({ flip = false, size = 34, className }: { flip?: boolean; size?: number; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 60 32" width={size * (60 / 32)} height={size} aria-hidden="true" style={flip ? { transform: 'scaleX(-1)' } : undefined}>
      <g fill="#FBF6EA" stroke="#2B1B12" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round">
        <path d="M2 10 H14 C18 10 20 8 24 8 H54 C57.5 8 57.5 13 54 13 H34 V14 H40 C43 14 43 18.5 40 18.5 H34 V19 H38 C41 19 41 23.5 38 23.5 H33 V24 H36 C38.8 24 38.8 28 36 28 H22 C17 28 14 25 13 23 H2 Z" />
        <path d="M2 10 V23" />
        <path d="M24 8 C21 4 17 4 16 7" />
      </g>
      <path d="M6 12 V22" stroke="#2B1B12" strokeWidth="1" opacity=".5" />
    </svg>
  );
}

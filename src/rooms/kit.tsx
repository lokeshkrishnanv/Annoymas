import { createContext, useContext, type CSSProperties, type ReactNode } from 'react';

/*
 * Room kit (contract; owner: orchestrator).
 *
 * Rooms and chrome render every control the engine may troll through <Control/>, never a bare <button>.
 * Today the default renderer draws a plain stand-in; the wiring wave provides a renderer that uses
 * TrollButton (engine-driven trolls on top of the ui-kit visuals) through ControlRendererContext.
 * So a room never needs to know how a troll works: it declares what the control is and what it does.
 */

export type ControlKind = 'cta' | 'nav' | 'submit' | 'secondary' | 'game-menu' | 'decor';
export type ControlVariant = 'ticket' | 'stamp' | 'key' | 'enamel' | 'plate' | 'sign' | 'tag' | 'link';

export interface ControlSpec {
  /** Stable troll key, e.g. 'home:hero-cta', 'shop:wrap:patience', 'wishes:send', 'advent:door:7'. */
  trollKey: string;
  kind: ControlKind;
  /** Essential controls are guaranteed to succeed within their run cap (spec 10.9). */
  essential?: boolean;
  /** The truthful action name. Always used as the accessible name, even when a troll changes the visible label. */
  label: string;
  /** Which ui-kit object draws it. */
  variant: ControlVariant;
  /**
   * Visual options forwarded to the ui-kit component for that variant, for example
   * { variant: 'red', size: 'lg' } for a ticket, { variant: 'solid', tone: 'red' } for a stamp,
   * { colour: 'forest', slip: 'INSERT ONE COOKIE' } for an enamel push, { arrow: 'right' } for a sign.
   */
  look?: Record<string, unknown>;
  /** Runs when the activation finally succeeds (after any troll). May be async. */
  action: () => void | Promise<void>;
  /** Harmless sibling keys a swap troll may trade places with (never destructive actions). */
  partners?: string[];
  disabled?: boolean;
  /** Never trolled (popup X, dock, privacy links, PLAY AGAIN, necessary confirms). */
  safe?: boolean;
  className?: string;
  style?: CSSProperties;
  /** Visible content; defaults to label. */
  children?: ReactNode;
  /** Extra attributes for the rendered element (data-*, aria-describedby, id, type, form...). */
  attrs?: Record<string, string | number | boolean | undefined>;
}

export type ControlRenderer = (spec: ControlSpec) => ReactNode;

/** Plain stand-in used until the wiring wave installs the TrollButton renderer. */
export const plainControlRenderer: ControlRenderer = (spec) => (
  <button
    type="button"
    className={spec.className}
    style={{
      fontFamily: 'var(--font-sans)',
      fontWeight: 800,
      textTransform: 'uppercase',
      letterSpacing: '0.07em',
      fontSize: 15,
      padding: '12px 20px',
      minHeight: 44,
      border: '2px solid var(--color-cocoa)',
      background: spec.variant === 'ticket' ? 'var(--color-red)' : 'var(--color-snow)',
      color: spec.variant === 'ticket' ? 'var(--color-snow)' : 'var(--color-cocoa)',
      boxShadow: 'var(--shadow-press)',
      cursor: spec.disabled ? 'not-allowed' : 'pointer',
      ...spec.style,
    }}
    disabled={spec.disabled}
    aria-label={spec.label}
    data-troll-key={spec.trollKey}
    data-variant={spec.variant}
    {...(spec.safe ? { 'data-chaos-safe': '' } : null)}
    {...spec.attrs}
    onClick={() => {
      void spec.action();
    }}
  >
    {spec.children ?? spec.label}
  </button>
);

export const ControlRendererContext = createContext<ControlRenderer>(plainControlRenderer);

/** Render a trollable control. See ControlSpec. */
export function Control(props: ControlSpec) {
  const render = useContext(ControlRendererContext);
  return <>{render(props)}</>;
}

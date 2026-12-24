import type { CSSProperties } from 'react';
import { Control, type ControlSpec } from '../rooms/kit';

/*
 * The chrome draws its own objects (chapter labels, the wooden Back sign, Contents entries), so every
 * Control it renders is "bare": look.bare tells the wiring wave's renderer to forward className, style,
 * children and attrs untouched and add only the troll overlay sibling. The inline reset below neutralises
 * the stand-in renderer's default skin, so the chrome looks right before and after wiring.
 */
const BARE: CSSProperties = {
  fontFamily: 'inherit',
  fontWeight: 'inherit',
  fontSize: 'inherit',
  textTransform: 'none',
  letterSpacing: 'inherit',
  padding: 0,
  border: 0,
  background: 'none',
  color: 'inherit',
  boxShadow: 'none',
  cursor: 'pointer',
};

export function ChromeControl(props: ControlSpec) {
  return <Control {...props} look={{ bare: true, ...props.look }} style={{ ...BARE, ...props.style }} />;
}

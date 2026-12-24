import type { CSSProperties } from 'react';

/*
 * Scene-drawn controls (signpost boards, Dispatch containers, Gazette briefs, the tree, the fine print)
 * pass look.bare = true plus this style: the art is in their children, so the renderer must draw no
 * ui-kit chrome. The plain stand-in renderer in src/rooms/kit.tsx applies spec.style last, so this reset
 * already works today; the wiring renderer is asked to honour look.bare the same way.
 */
export const BARE_CONTROL: CSSProperties = {
  background: 'transparent',
  border: 0,
  padding: 0,
  margin: 0,
  boxShadow: 'none',
  minHeight: 0,
  fontFamily: 'inherit',
  fontWeight: 'inherit',
  fontSize: 'inherit',
  letterSpacing: 'normal',
  textTransform: 'none',
  color: 'inherit',
  textAlign: 'inherit',
  lineHeight: 'inherit',
  cursor: 'pointer',
};

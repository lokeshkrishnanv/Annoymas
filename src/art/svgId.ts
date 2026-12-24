import { useId } from 'react';

/** useId() sanitised for use inside SVG url(#...) references. Use for every per-instance clipPath, mask or pattern id. */
export function useSvgId(prefix: string): string {
  return prefix + useId().replace(/[^a-zA-Z0-9_-]/g, '');
}

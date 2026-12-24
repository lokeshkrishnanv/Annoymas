import { useLayoutEffect, useRef, type RefObject } from 'react';

/** Keeps the latest value in a ref so timers and listeners never call a stale callback. */
export function useLatest<T>(value: T): RefObject<T> {
  const ref = useRef(value);
  useLayoutEffect(() => {
    ref.current = value;
  });
  return ref;
}

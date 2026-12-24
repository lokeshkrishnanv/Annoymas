import { useEffect, useRef } from 'react';
import { PottedTree, type TreeHandle } from '../../art/props/Trees';

/*
 * The small potted tree on the Epilogue table (props <PottedTree/>). `dancing` turning true plays the
 * dance once (spec 5.7: 1.6 s; reduced motion: its lights blink). It is finite by construction.
 */
export function TableTree({ dancing }: { dancing: boolean }) {
  const ref = useRef<TreeHandle>(null);
  useEffect(() => {
    if (dancing) ref.current?.dance();
  }, [dancing]);
  return <PottedTree ref={ref} size="100%" />;
}

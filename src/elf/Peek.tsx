import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Tinsel, tinselAspect } from '../art/characters';
import { useReducedMotionPref } from '../core/motion';
import type { ElfView } from '../core/engine/types';

/*
 * V02: Tinsel's head and hands (about 56 px) peek from behind a [data-elf-perch] element's edge. The
 * Tinsel peek frames end exactly on the edge line, so the box simply sits against the perch's edge.
 */

const SIZE = 56;

interface Box {
  left: number;
  top: number;
  w: number;
  h: number;
  dx: number;
  dy: number;
}

function place(el: Element | null, fallback: ElfView['peek'], side: 'left' | 'right' | 'top' | 'bottom'): Box | null {
  const r = el?.getBoundingClientRect() ?? (fallback?.rect ? { left: fallback.rect.x, top: fallback.rect.y, width: fallback.rect.w, height: fallback.rect.h, right: fallback.rect.x + fallback.rect.w, bottom: fallback.rect.y + fallback.rect.h } : null);
  if (!r) return null;
  const aspect = tinselAspect('bust', side);
  const w = SIZE * aspect;
  const h = SIZE;
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const clampX = (x: number) => Math.max(4, Math.min(vw - w - 4, x));
  const clampY = (y: number) => Math.max(4, Math.min(vh - h - 4, y));
  switch (side) {
    case 'top':
      return { left: clampX(r.left + r.width / 2 - w / 2), top: r.top - h, w, h, dx: 0, dy: h };
    case 'bottom':
      return { left: clampX(r.left + r.width / 2 - w / 2), top: r.bottom, w, h, dx: 0, dy: -h };
    case 'left':
      return { left: r.left - w, top: clampY(r.top + r.height / 2 - h / 2), w, h, dx: w, dy: 0 };
    default:
      return { left: r.right, top: clampY(r.top + r.height / 2 - h / 2), w, h, dx: -w, dy: 0 };
  }
}

export function Peek({ peek }: { peek: NonNullable<ElfView['peek']> }) {
  const reduced = useReducedMotionPref();
  const [box, setBox] = useState<Box | null>(null);
  useEffect(() => {
    const find = () => document.querySelector(`[data-elf-perch="${CSS.escape(peek.perch)}"]`);
    setBox(place(find(), peek, peek.side));
    const onMove = () => setBox(place(find(), peek, peek.side));
    window.addEventListener('scroll', onMove, { passive: true });
    window.addEventListener('resize', onMove);
    return () => {
      window.removeEventListener('scroll', onMove);
      window.removeEventListener('resize', onMove);
    };
  }, [peek]);
  if (!box) return null;
  return (
    <div
      className="np-peek"
      aria-hidden="true"
      style={{ position: 'fixed', left: box.left, top: box.top, width: box.w, height: box.h, overflow: 'visible', pointerEvents: 'none' }}
    >
      <motion.div
        key={peek.n}
        initial={reduced ? { opacity: 0 } : { x: box.dx, y: box.dy }}
        animate={reduced ? { opacity: 1 } : { x: 0, y: 0 }}
        transition={reduced ? { duration: 0.15 } : { type: 'spring', stiffness: 260, damping: 18 }}
      >
        <Tinsel mood="smug" peek={peek.side} size={SIZE} detail="mini" />
      </motion.div>
    </div>
  );
}

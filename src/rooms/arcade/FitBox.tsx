import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';

/*
 * FitBox: scales a self-sized game console down so it ends above the dock zone and Tinsel's perch
 * (CRITIC 3, ruling 9). Height only; never scales up; never below `min` (then the page scrolls). Not on phones.
 */
export function FitBox({ children, reserve, min = 0.5 }: { children: ReactNode; reserve: (vw: number) => number; min?: number }) {
  const outer = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState({ s: 1, h: 0 });

  useLayoutEffect(() => {
    const o = outer.current;
    const i = inner.current;
    if (!o || !i) return;
    const measure = () => {
      const nat = i.offsetHeight;
      if (nat <= 0) return;
      const top = o.getBoundingClientRect().top + window.scrollY;
      const avail = window.innerHeight - top - reserve(window.innerWidth);
      // Phones keep the natural size (readable) and scroll; the play view reserves the rail below.
      const s = window.innerWidth < 640 ? 1 : Math.max(min, Math.min(1, avail / nat));
      setFit((f) => (Math.abs(f.s - s) < 0.004 && Math.abs(f.h - nat) < 1 ? f : { s, h: nat }));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(i);
    window.addEventListener('resize', measure);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [reserve, min]);

  return (
    <div ref={outer} className="arc-fit" style={fit.h ? { height: fit.h * fit.s } : undefined}>
      <div ref={inner} className="arc-fit__inner" style={{ transform: fit.s < 1 ? `scale(${fit.s})` : undefined }}>
        {children}
      </div>
    </div>
  );
}

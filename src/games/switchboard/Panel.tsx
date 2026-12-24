import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react';
import { animate } from 'animejs';
import { mulberry32 } from '../../art/geometry';
import { ExchangeKey } from './Key';
import { WrongStamp } from './Parts';
import type { SwitchboardSnapshot } from './machine';

/*
 * The brass key panel. React renders the keys in slot order (so Tab follows the eye); a small imperative
 * stage writes every key's position, so swaps can run two keys along crossing arcs, shuffles can move all of
 * them at once and the shy key can slide along its rail, while the patch cords stay plugged into them.
 * Reduced motion: swaps and shuffles are instant, and the machine turns dodges into pencilled notes.
 */

export interface PanelLayout {
  w: number;
  h: number;
  wide: boolean;
  cols: number;
  cap: number;
  gap: number;
  slipH: number;
  unitW: number;
  unitH: number;
  /** Top-left of each unit, by slot. */
  slots: { x: number; y: number }[];
  /** Jack holes along the bottom strip. */
  jacks: { x: number; y: number }[];
  /** How far the cap can slide either way along its rail. */
  rail: number;
  jackY: number;
}

const JACKS = 9;

export function computeLayout(w: number, count: number): PanelLayout {
  const width = Math.max(260, w);
  const wide = width >= 540;
  const cols = !wide ? 3 : count === 6 || count === 9 ? 3 : 4;
  const rows = Math.max(1, Math.ceil(count / cols));
  const cap = wide ? 64 : 56;
  const gap = wide ? 10 : 8;
  const slipH = wide ? 42 : 40;
  const unitH = cap + gap + slipH;
  const padX = wide ? 26 : 12;
  const padTop = wide ? 30 : 22;
  const rowGap = wide ? 30 : 22;
  const jackStrip = 46;
  const cellW = (width - padX * 2) / cols;
  const unitW = Math.floor(Math.min(cellW - (wide ? 16 : 6), 176));
  const slots: { x: number; y: number }[] = [];
  for (let i = 0; i < count; i++) {
    const row = Math.floor(i / cols);
    const inRow = Math.min(cols, count - row * cols);
    const col = i - row * cols;
    const offset = ((cols - inRow) / 2) * cellW;
    slots.push({ x: Math.round(padX + offset + col * cellW + (cellW - unitW) / 2), y: padTop + row * (unitH + rowGap) });
  }
  const keysBottom = padTop + rows * unitH + (rows - 1) * rowGap;
  const h = keysBottom + 26 + jackStrip;
  const jackY = h - jackStrip / 2 - 2;
  const span = width - padX * 2;
  const jacks = Array.from({ length: JACKS }, (_, i) => ({ x: Math.round(padX + ((i + 0.5) * span) / JACKS), y: jackY }));
  return { w: width, h, wide, cols, cap, gap, slipH, unitW, unitH, slots, jacks, rail: Math.max(0, Math.floor((unitW - cap) / 2) - 2), jackY };
}

interface Vis {
  x: number;
  y: number;
  s: number;
  cx: number;
}

interface Move {
  id: string;
  fx: number;
  fy: number;
  tx: number;
  ty: number;
  qx: number;
  qy: number;
  sMid: number;
  fcx: number;
}

const CORD_INKS = ['#B23A30', '#1F3D2B', '#6B1E2B', '#C29A6B', '#7A4E33', '#B23A30', '#1F3D2B', '#6B1E2B', '#C29A6B'];
/** Key wired at slot c at the start of round 5 plugs into this jack: a permutation with plenty of crossings. */
const jackFor = (c: number) => (c * 4) % JACKS;

function droopPaths(lay: PanelLayout) {
  const j = lay.jacks;
  const loop = (a: number, b: number, depth: number) =>
    `M ${j[a].x} ${j[a].y} C ${j[a].x + 6} ${j[a].y + depth}, ${j[b].x - 6} ${j[b].y + depth}, ${j[b].x} ${j[b].y}`;
  const loose = (a: number) => `M ${j[a].x} ${j[a].y} C ${j[a].x + 4} ${j[a].y + 34}, ${j[a].x - 26} ${j[a].y + 40}, ${j[a].x - 20} ${j[a].y + 62}`;
  return [
    { d: loop(0, 3, 46), ink: CORD_INKS[0] },
    { d: loop(2, 5, 64), ink: CORD_INKS[3] },
    { d: loop(4, 8, 40), ink: CORD_INKS[1] },
    { d: loose(7), ink: CORD_INKS[2], plugAt: { x: j[7].x - 20, y: j[7].y + 62 } },
  ];
}

export interface SwitchboardPanelProps {
  snap: SwitchboardSnapshot;
  reduced: boolean;
  onPress: (id: string) => void;
  onHover: (id: string, pointerType: string, side: -1 | 1) => void;
  /** Start plate or result ticket, drawn on the brass when no call is live. */
  overlay?: ReactNode;
  groupRef: RefObject<HTMLDivElement | null>;
}

export function SwitchboardPanel({ snap, reduced, onPress, onHover, overlay, groupRef }: SwitchboardPanelProps) {
  const panelRef = useRef<HTMLDivElement | null>(null);
  const [w, setW] = useState(720);
  useLayoutEffect(() => {
    const el = panelRef.current;
    if (!el) return;
    setW(Math.round(el.clientWidth));
    const ro = new ResizeObserver((entries) => {
      const cw = Math.round(entries[0]?.contentRect.width ?? el.clientWidth);
      setW((prev) => (prev === cw ? prev : cw));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const live = snap.phase === 'playing' || snap.phase === 'between';
  const count = live && snap.order.length ? snap.order.length : 8;
  const layout = useMemo(() => computeLayout(w, count), [w, count]);

  // ---- the stage ----------------------------------------------------------------------------------
  const units = useRef(new Map<string, HTMLDivElement>());
  const caps = useRef(new Map<string, HTMLDivElement>());
  const vis = useRef(new Map<string, Vis>());
  const owner = useRef(new Map<string, number>());
  const capOwner = useRef(new Map<string, number>());
  const batchSeq = useRef(0);
  const running = useRef(new Set<{ cancel: () => unknown }>());
  const L = useRef(layout);
  const order = useRef<readonly string[]>(snap.order);
  const wires = useRef<string[]>([]);
  const tangle = useRef(false);
  const under = useRef<(SVGPathElement | null)[]>([]);
  const over = useRef<(SVGPathElement | null)[]>([]);
  const sway = useRef(0);
  const reducedRef = useRef(reduced);
  // Latest-value mirrors for the imperative stage (written during render on purpose: refs only).
  L.current = layout;
  order.current = snap.order;
  reducedRef.current = reduced;

  const homeOf = (id: string) => {
    const i = order.current.indexOf(id);
    return L.current.slots[i] ?? { x: 0, y: 0 };
  };

  const apply = (id: string) => {
    const v = vis.current.get(id);
    if (!v) return;
    const el = units.current.get(id);
    if (el) el.style.transform = `translate3d(${v.x.toFixed(2)}px, ${v.y.toFixed(2)}px, 0) scale(${v.s.toFixed(4)})`;
    const c = caps.current.get(id);
    if (c) c.style.transform = v.cx ? `translateX(${v.cx.toFixed(2)}px)` : '';
  };

  const drawCords = () => {
    if (!tangle.current) return;
    const lay = L.current;
    const t = sway.current;
    wires.current.forEach((id, c) => {
      const v = vis.current.get(id);
      const j = lay.jacks[jackFor(c)];
      if (!v || !j) return;
      const px = v.x + lay.unitW / 2 + v.cx;
      const py = v.y + lay.cap / 2;
      const s1 = Math.sin(t * 1.7 + c * 1.3) * 10;
      const s2 = Math.sin(t * 1.15 + c * 2.1) * 14;
      const d = `M ${j.x} ${j.y} C ${(j.x + s1).toFixed(1)} ${j.y - 80}, ${(px + s2).toFixed(1)} ${(py + 100).toFixed(1)}, ${px.toFixed(1)} ${py.toFixed(1)}`;
      under.current[c]?.setAttribute('d', d);
      over.current[c]?.setAttribute('d', d);
    });
  };

  const cancelAll = () => {
    running.current.forEach((a) => a.cancel());
    running.current.clear();
    owner.current.clear();
    capOwner.current.clear();
  };

  const snapAll = () => {
    cancelAll();
    const next = new Map<string, Vis>();
    for (const id of order.current) {
      const p = homeOf(id);
      next.set(id, { x: p.x, y: p.y, s: 1, cx: 0 });
    }
    vis.current = next;
    order.current.forEach((id) => {
      apply(id);
      const el = units.current.get(id);
      if (el) el.style.zIndex = '';
    });
    drawCords();
  };

  const registerUnit = useCallback((id: string, el: HTMLDivElement | null) => {
    if (!el) {
      units.current.delete(id);
      return;
    }
    units.current.set(id, el);
    if (!vis.current.has(id)) {
      const p = homeOf(id);
      vis.current.set(id, { x: p.x, y: p.y, s: 1, cx: 0 });
    }
    apply(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const registerCap = useCallback((id: string, el: HTMLDivElement | null) => {
    if (!el) {
      caps.current.delete(id);
      return;
    }
    caps.current.set(id, el);
    apply(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // New layout (a new round or a retry) or a resize: everything goes straight home.
  useLayoutEffect(() => {
    tangle.current = snap.cords && live;
    wires.current = snap.cords ? snap.order.slice() : [];
    snapAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [snap.roundKey, layout, live]);

  // Swaps and shuffles.
  const prevOrderKey = useRef(snap.orderKey);
  useLayoutEffect(() => {
    if (prevOrderKey.current === snap.orderKey) return;
    prevOrderKey.current = snap.orderKey;
    const lay = L.current;
    const ids = order.current.slice();
    if (reducedRef.current) {
      ids.forEach((id, slot) => {
        const p = lay.slots[slot];
        const v = vis.current.get(id);
        if (!p || !v) return;
        vis.current.set(id, { x: p.x, y: p.y, s: 1, cx: 0 });
        apply(id);
      });
      drawCords();
      return;
    }
    const batch = ++batchSeq.current;
    const rnd = mulberry32(snap.orderKey * 7919 + 13);
    const moves: Move[] = [];
    ids.forEach((id, slot) => {
      const p = lay.slots[slot];
      const v = vis.current.get(id);
      if (!p || !v) return;
      const dx = p.x - v.x;
      const dy = p.y - v.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 0.5 && Math.abs(v.cx) < 0.5) return;
      const sign = snap.moveKind === 'swap' ? 1 : rnd() < 0.5 ? 1 : -1;
      const nx = dist ? -dy / dist : 0;
      const ny = dist ? dx / dist : 0;
      const bulge = Math.min(96, dist * 0.34) * sign;
      moves.push({
        id,
        fx: v.x,
        fy: v.y,
        tx: p.x,
        ty: p.y,
        qx: (v.x + p.x) / 2 + nx * bulge,
        qy: (v.y + p.y) / 2 + ny * bulge,
        sMid: moves.length % 2 === 0 ? 1.06 : 0.94,
        fcx: v.cx,
      });
      owner.current.set(id, batch);
      capOwner.current.set(id, batch);
      const el = units.current.get(id);
      if (el) el.style.zIndex = moves[moves.length - 1].sMid > 1 ? '4' : '3';
    });
    if (!moves.length) return;
    const proxy = { p: 0 };
    const frame = () => {
      const t = proxy.p;
      const u = 1 - t;
      for (const m of moves) {
        if (owner.current.get(m.id) !== batch) continue;
        const v = vis.current.get(m.id);
        if (!v) continue;
        v.x = u * u * m.fx + 2 * u * t * m.qx + t * t * m.tx;
        v.y = u * u * m.fy + 2 * u * t * m.qy + t * t * m.ty;
        v.s = 1 + (m.sMid - 1) * Math.sin(Math.PI * t);
        if (capOwner.current.get(m.id) === batch) v.cx = m.fcx * u;
        apply(m.id);
      }
      drawCords();
    };
    const anim = animate(proxy, {
      p: [0, 1],
      duration: 420,
      ease: 'inOut(2)',
      onUpdate: frame,
      onComplete: () => {
        proxy.p = 1;
        frame();
        running.current.delete(anim);
        for (const m of moves) {
          if (owner.current.get(m.id) !== batch) continue;
          const el = units.current.get(m.id);
          if (el) el.style.zIndex = '';
        }
      },
    });
    running.current.add(anim);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [snap.orderKey]);

  // The shy key slides along its rail, and back.
  useLayoutEffect(() => {
    const d = snap.dodge;
    const lay = L.current;
    vis.current.forEach((v, id) => {
      const target = d && d.id === id ? d.side * lay.rail : 0;
      if (Math.abs(v.cx - target) < 0.5) return;
      if (reducedRef.current) {
        v.cx = target;
        apply(id);
        drawCords();
        return;
      }
      const batch = ++batchSeq.current;
      capOwner.current.set(id, batch);
      const from = v.cx;
      const proxy = { p: 0 };
      const away = target !== 0;
      const frame = () => {
        if (capOwner.current.get(id) !== batch) return;
        v.cx = from + (target - from) * proxy.p;
        apply(id);
        drawCords();
      };
      const anim = animate(proxy, {
        p: [0, 1],
        duration: away ? 280 : 320,
        ease: away ? 'outBack(1.5)' : 'inOut(2)',
        onUpdate: frame,
        onComplete: () => {
          proxy.p = 1;
          frame();
          running.current.delete(anim);
        },
      });
      running.current.add(anim);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [snap.dodge]);

  // Round 5: the cords never quite hang still (on twos, 12 fps; off under reduced motion or when hidden).
  const cordsLive = snap.cords && live && !reduced;
  useEffect(() => {
    if (!cordsLive) return;
    const id = window.setInterval(() => {
      if (document.hidden) return;
      sway.current += 0.083;
      drawCords();
    }, 83);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cordsLive]);

  useEffect(() => () => cancelAll(), []);

  // ---- keep keyboard focus on a key when the keys are rearranged -------------------------------------
  const focusKey = useRef<string | null>(null);
  const onFocusCapture = (e: React.FocusEvent<HTMLDivElement>) => {
    const unit = (e.target as HTMLElement).closest('[data-key-id]');
    focusKey.current = unit?.getAttribute('data-key-id') ?? null;
  };
  const onBlurCapture = (e: React.FocusEvent<HTMLDivElement>) => {
    const next = e.relatedTarget as Node | null;
    if (next && !groupRef.current?.contains(next)) focusKey.current = null;
  };
  useLayoutEffect(() => {
    const id = focusKey.current;
    if (!id) return;
    const active = document.activeElement;
    if (active && active !== document.body) return;
    const btn = units.current.get(id)?.querySelector('button');
    if (btn) btn.focus({ preventScroll: true });
  }, [snap.orderKey]);

  // ---- render -------------------------------------------------------------------------------------
  const lay = layout;
  const droops = useMemo(() => droopPaths(layout), [layout]);
  const showKeys = live;
  const keyIds = showKeys ? snap.order : [];
  const screws = useMemo(() => {
    const r = mulberry32(42);
    return [
      { x: 13, y: 13 },
      { x: lay.w - 13, y: 13 },
      { x: 13, y: lay.h - 13 },
      { x: lay.w - 13, y: lay.h - 13 },
    ].map((p) => ({ ...p, a: Math.round(r() * 180) }));
  }, [lay.w, lay.h]);

  return (
    <div
      ref={panelRef}
      className="sb-panel"
      data-live={live ? '' : undefined}
      style={{ height: showKeys ? lay.h : undefined, minHeight: showKeys ? undefined : lay.h }}
    >
      <svg className="sb-panel__art" width={lay.w} height={lay.h} viewBox={`0 0 ${lay.w} ${lay.h}`} aria-hidden="true" focusable="false">
        <rect x="7.5" y="7.5" width={Math.max(0, lay.w - 15)} height={Math.max(0, lay.h - 15)} fill="none" stroke="#7C5A24" strokeWidth="1.5" />
        <rect x="10.5" y="10.5" width={Math.max(0, lay.w - 21)} height={Math.max(0, lay.h - 21)} fill="none" stroke="#DDBA72" strokeWidth="1" opacity="0.8" />
        {screws.map((s, i) => (
          <g key={i} transform={`translate(${s.x} ${s.y}) rotate(${s.a})`}>
            <circle r="4.2" fill="#B98A3E" stroke="#2B1B12" strokeWidth="1.2" />
            <path d="M -2.8 0 H 2.8" stroke="#2B1B12" strokeWidth="1.1" />
          </g>
        ))}
        {showKeys ? (
          <g>
            <rect x="16" y={lay.jackY - 17} width={Math.max(0, lay.w - 32)} height="34" fill="#7C5A24" opacity="0.32" />
            <path d={`M 16 ${lay.jackY - 17.5} H ${lay.w - 16}`} stroke="#7C5A24" strokeWidth="1.4" />
            <path d={`M 16 ${lay.jackY + 17.5} H ${lay.w - 16}`} stroke="#DDBA72" strokeWidth="1.4" />
            {lay.jacks.map((j, i) => (
              <g key={i}>
                <circle cx={j.x} cy={j.y} r="8.5" fill="#DDBA72" stroke="#2B1B12" strokeWidth="1.6" />
                <circle cx={j.x} cy={j.y} r="4.8" fill="#2B1B12" />
              </g>
            ))}
            {snap.cords ? (
              <g className="sb-cordset">
                {Array.from({ length: Math.min(JACKS, snap.order.length) }, (_, c) => {
                  const ink = CORD_INKS[c % CORD_INKS.length];
                  const j = lay.jacks[jackFor(c)];
                  const v = lay.slots[c] ?? { x: 0, y: 0 };
                  const d0 = `M ${j.x} ${j.y} C ${j.x} ${j.y - 80}, ${v.x + lay.unitW / 2} ${v.y + lay.cap / 2 + 100}, ${v.x + lay.unitW / 2} ${v.y + lay.cap / 2}`;
                  return (
                    <g key={`${snap.roundKey}-${c}`}>
                      <path ref={(el) => void (under.current[c] = el)} d={d0} fill="none" stroke="#2B1B12" strokeWidth="9" strokeLinecap="round" />
                      <path ref={(el) => void (over.current[c] = el)} d={d0} fill="none" stroke={ink} strokeWidth="4.4" strokeLinecap="round" />
                    </g>
                  );
                })}
              </g>
            ) : (
              <g className="sb-droops">
                {droops.map((c, i) => (
                  <g key={i}>
                    <path d={c.d} fill="none" stroke="#2B1B12" strokeWidth="9" strokeLinecap="round" />
                    <path d={c.d} fill="none" stroke={c.ink} strokeWidth="4.4" strokeLinecap="round" />
                    {c.plugAt ? (
                      <g transform={`translate(${c.plugAt.x} ${c.plugAt.y}) rotate(18)`}>
                        <rect x="-4.5" y="-2" width="9" height="13" fill="#B98A3E" stroke="#2B1B12" strokeWidth="1.6" />
                        <path d="M0 11 V18" stroke="#2B1B12" strokeWidth="3" strokeLinecap="round" />
                      </g>
                    ) : null}
                  </g>
                ))}
              </g>
            )}
            {lay.jacks.map((j, i) => (
              <rect key={`plug${i}`} x={j.x - 4.5} y={j.y - 7} width="9" height="9" fill="#B98A3E" stroke="#2B1B12" strokeWidth="1.4" className="sb-plug" />
            ))}
          </g>
        ) : null}
      </svg>

      <div
        ref={groupRef}
        className="sb-keys"
        role="group"
        aria-label="Switchboard buttons"
        tabIndex={-1}
        onFocusCapture={onFocusCapture}
        onBlurCapture={onBlurCapture}
      >
        {keyIds.map((id, i) => {
          const k = snap.keys[id];
          if (!k) return null;
          return (
            <ExchangeKey
              key={id}
              k={k}
              cap={lay.cap}
              unitW={lay.unitW}
              slipH={lay.slipH}
              gap={lay.gap}
              inert={snap.phase !== 'playing'}
              reduced={reduced}
              glintKey={snap.glint && snap.glint.id === id ? snap.glint.key : undefined}
              pressKey={snap.press && snap.press.id === id ? snap.press.key : undefined}
              index={i}
              onPress={onPress}
              onHover={onHover}
              registerUnit={registerUnit}
              registerCap={registerCap}
            />
          );
        })}
      </div>

      {live ? <WrongStamp wrong={snap.wrong} reduced={reduced} /> : null}
      {overlay ? <div className="sb-panel__overlay">{overlay}</div> : null}
    </div>
  );
}

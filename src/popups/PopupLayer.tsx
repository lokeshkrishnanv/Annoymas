import { AnimatePresence, useIsPresent } from 'framer-motion';
import { createContext, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type MutableRefObject } from 'react';
import type { Popup } from '../core/engine/types';
import { enginePort, usePopupData } from './bind';
import { coverSignBox } from './objects/CoverSign';
import { PopupBServicesContext } from './objects/b/services';
import { PopupObject, useBServices } from './PopupObject';
import { PopupPortContext } from './port';
import { useModalFocus } from './useModalFocus';

/*
 * The popup layer (spec 7.6, 10.5; CRITIC A6, A7, A10, 35, 36). It renders what the engine's ledger holds and
 * decides nothing: the 3-on-screen, 2-centre, 5-in-a-row and cooldown limits all live in the engine.
 * Escape is the engine's (a capture listener that closes the top surface); this layer owns slot geometry,
 * the single flat scrim behind centre popups, and the focus loop (dialog + dock, never locking the dock out).
 */

/** Slot-stack position; forms may carry the sheet pile in `stack` (see requests/engine/popup-layer-1). */
function slotN(p: Popup): number {
  return typeof p.stack === 'number' ? p.stack : 0;
}

/** The live ledger, so an exiting popup can tell it has been replaced in its own slot. */
const LiveLedger = createContext<MutableRefObject<Popup[]>>({ current: [] });

function Slotted({ p, children }: { p: Popup; children: React.ReactNode }) {
  const n = slotN(p);
  // Baubles sit side by side: their column is the body index, not the (always 0) stack.
  const col = p.kind === 'bauble' ? p.index : n;
  const style = { '--pl-n': col } as CSSProperties;
  const present = useIsPresent();
  const ledger = useContext(LiveLedger);
  // A popup replaced by a newer one in the same slot leaves at once (no cross-fade of 3+ centre nodes).
  const gone = !present && ledger.current.some((q) => q.slot === p.slot && q.id > p.id);
  return (
    <div className="pl-item" data-pl-id={p.id} data-kind={p.kind} data-slot={p.slot} data-stack={n} data-pair={p.kind === 'memo' && p.pair ? p.pair.index : undefined} data-gone={gone ? '' : undefined} style={style}>
      {children}
    </div>
  );
}

function liveRect(p: Popup & { kind: 'cover' }): { x: number; y: number; width: number; height: number } {
  if (p.target.key) {
    const el = document.querySelector(`[data-chaos-coverable="${p.target.key}"]`);
    const r = el?.getBoundingClientRect();
    if (r && r.width > 0) return { x: r.x, y: r.y, width: r.width, height: r.height };
  }
  const t = p.target.rect;
  return { x: t.x, y: t.y, width: t.w, height: t.h };
}

/** A cover sign stays over its target while the page scrolls or resizes. */
function CoverSlot({ p, children }: { p: Popup & { kind: 'cover' }; children: React.ReactNode }) {
  const [rect, setRect] = useState(() => liveRect(p));
  useEffect(() => {
    let raf = 0;
    const upd = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => setRect(liveRect(p)));
    };
    upd();
    window.addEventListener('scroll', upd, true);
    window.addEventListener('resize', upd);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', upd, true);
      window.removeEventListener('resize', upd);
    };
  }, [p]);
  const box = coverSignBox(rect);
  return (
    <div className="pl-item pl-cover" data-pl-id={p.id} data-kind="cover" data-slot="anchored" style={{ left: box.x, top: box.y }}>
      {children}
    </div>
  );
}

function Item({ p, data }: { p: Popup; data: ReturnType<typeof usePopupData> }) {
  const obj = <PopupObject p={p} progress={data.progress} />;
  if (p.kind === 'cover') return <CoverSlot p={p}>{obj}</CoverSlot>;
  return <Slotted p={p}>{obj}</Slotted>;
}

function useDockZone(rootRef: React.RefObject<HTMLDivElement | null>) {
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    const dock = document.querySelector<HTMLElement>('[data-dock]');
    const set = () => {
      const h = dock ? Math.round(dock.getBoundingClientRect().height) : 0;
      root.style.setProperty('--pl-dock', `${h || 96}px`);
    };
    set();
    if (!dock || typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(set);
    ro.observe(dock);
    window.addEventListener('resize', set);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', set);
    };
  }, [rootRef]);
}

/** One live region, one announcement per 3 s (CRITIC 39). */
function useLive(popups: Popup[]): string {
  const [text, setText] = useState('');
  const last = useRef({ at: 0, id: 0 });
  const newest = popups[popups.length - 1];
  useEffect(() => {
    if (!newest || newest.id === last.current.id) return undefined;
    const label = 'title' in newest && newest.title ? newest.title : newest.kind === 'tape' ? newest.text : newest.kind;
    const wait = Math.max(0, 3000 - (Date.now() - last.current.at));
    const id = window.setTimeout(() => {
      last.current = { at: Date.now(), id: newest.id };
      setText(String(label));
    }, wait);
    return () => window.clearTimeout(id);
  }, [newest]);
  return text;
}

const GROUPS: { cls: string; match: (p: Popup) => boolean }[] = [
  { cls: 'pl-centre', match: (p) => p.slot === 'centre' },
  { cls: 'pl-tr', match: (p) => p.slot === 'top-right' },
  { cls: 'pl-right', match: (p) => p.slot === 'right' },
  { cls: 'pl-underhead', match: (p) => p.slot === 'under-head' },
  { cls: 'pl-side', match: (p) => p.slot === 'side' },
  { cls: 'pl-c-tl', match: (p) => p.slot === 'corner' && p.kind === 'scribble' && p.corner === 'tl' },
  { cls: 'pl-c-tr', match: (p) => p.slot === 'corner' && p.kind === 'scribble' && p.corner === 'tr' },
  { cls: 'pl-c-br', match: (p) => p.slot === 'corner' && p.kind === 'scribble' && p.corner === 'br' },
  { cls: 'pl-topedge', match: (p) => p.slot === 'top-edge' },
  { cls: 'pl-bottom', match: (p) => p.slot === 'bottom-centre' },
  { cls: 'pl-full', match: (p) => p.slot === 'full' },
  { cls: 'pl-anchored', match: (p) => p.slot === 'anchored' },
];

export function PopupLayer() {
  const data = usePopupData();
  const rootRef = useRef<HTMLDivElement>(null);
  const bServices = useBServices(enginePort.sfx);
  useDockZone(rootRef);
  const { popups } = data;
  const ledger = useRef<Popup[]>(popups);
  ledger.current = popups;
  const modals = useMemo(() => popups.filter((p) => p.modal).sort((a, b) => (a.slot === 'full' ? 1 : 0) - (b.slot === 'full' ? 1 : 0) || slotN(a) - slotN(b)), [popups]);
  useModalFocus(modals, rootRef);
  const live = useLive(popups);
  const scrim = popups.some((p) => p.slot === 'centre');
  const groups = useMemo(() => GROUPS.map((g) => ({ ...g, list: popups.filter(g.match).sort((a, b) => slotN(a) - slotN(b) || a.id - b.id) })), [popups]);

  return (
    <PopupPortContext.Provider value={enginePort}>
      <PopupBServicesContext.Provider value={bServices}>
        <LiveLedger.Provider value={ledger}>
        <div className="pl-root" ref={rootRef} data-popup-layer data-count={popups.length}>
          <div className="pl-scrim" data-on={scrim ? '' : undefined} aria-hidden="true" />
          {groups.map((g) => (
            <div key={g.cls} className={`pl-slot ${g.cls}`}>
              <AnimatePresence>
                {g.list.map((p) => (
                  <Item key={p.id} p={p} data={data} />
                ))}
              </AnimatePresence>
            </div>
          ))}
          <div className="pl-live" role="status" aria-live="polite">
            {live}
          </div>
        </div>
        </LiveLedger.Provider>
      </PopupBServicesContext.Provider>
    </PopupPortContext.Provider>
  );
}

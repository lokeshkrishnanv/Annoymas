import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { Control } from '../../../rooms/kit';
import { DISPATCH_COPY, DISPATCH_ITEMS, type ContainerKind, type DispatchItem, type HomeDestination } from '../../../data/copy/home';
import { BARE_CONTROL } from '../stage/bare';
import { ContainerArt } from './containers';

/*
 * Dispatch, the toy factory (spec 8.1 below the fold, 5.9): aged plaster under walnut beams, a kraft
 * board sign, two forest enamel lamps, and a conveyor at 60% height carrying seven different containers
 * that are real links (Control kind nav, drawn bare). The belt moves left at 12 px/s, pauses on hover or
 * focus (a container lifts 4 px), and is static in reduced motion. The brass Relabelling Machine thumps
 * every 8 s and stamps the label under it. Troll states: two labels swap for 2.5 s; a crate tips off the
 * belt for 5 s and leaves a typed note. Mobile: a horizontal scroll-snap belt with 220 px containers.
 */

export interface DispatchProps {
  /** Two destination labels traded (C04). Destinations and accessible names never change. */
  swap?: readonly [ContainerKind, ContainerKind] | null;
  /** A container that has tipped off the belt. */
  tipped?: ContainerKind | null;
  /** The machine thumps every 8 s (default true). */
  machine?: boolean;
  /** Static belt, no thump motion (the stamps still land). */
  reduced?: boolean;
  /** Phone layout: scroll-snap belt. */
  compact?: boolean;
  onNavigate: (to: HomeDestination) => void;
  onStamp?: (word: string) => void;
}

const SPEED = 12; // px per second

function Lamp({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 120 230" aria-hidden="true" focusable="false">
      <path d="M60 0 V58" stroke="#2B1B12" strokeWidth="2.4" />
      <g fill="#DDBA72">
        <path d="M34 96 L-10 230 H130 L86 96 Z" opacity=".06" />
        <path d="M40 96 L10 230 H110 L80 96 Z" opacity=".1" />
      </g>
      <g stroke="#2B1B12" strokeWidth="2.4" strokeLinejoin="round">
        <rect x="52" y="56" width="16" height="12" fill="#B98A3E" />
        <path d="M58 58 h4" stroke="#DDBA72" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M52 68 L26 96 H94 L68 68 Z" fill="#1F3D2B" />
        <path d="M68 68 L94 96 H78 L62 68 Z" fill="#132A1E" />
        <path d="M44 74 L32 90" stroke="#FBF6EA" strokeWidth="2.4" strokeLinecap="round" opacity=".7" />
        <path d="M44 96 A16 9 0 0 0 76 96 Z" fill="#DDBA72" />
      </g>
    </svg>
  );
}

function Machine({ thump, reduced }: { thump: number; reduced: boolean }) {
  return (
    <div className="hm-machine" aria-hidden="true">
      <svg className="hm-machine__body" viewBox="0 0 170 120" focusable="false">
        <g stroke="#2B1B12" strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round">
          {/* bracket from the beam */}
          <path d="M70 0 V22 M110 0 V22" strokeWidth="5" />
          <path d="M70 0 V22 M110 0 V22" stroke="#7C5A24" strokeWidth="2" />
          {/* brass housing */}
          <rect x="40" y="20" width="100" height="62" rx="3" fill="#B98A3E" />
          <path d="M44 24 H136" stroke="#DDBA72" strokeWidth="2" />
          <path d="M44 78 H136" stroke="#7C5A24" strokeWidth="2" />
          <circle cx="48" cy="28" r="2" fill="#7C5A24" stroke="none" />
          <circle cx="132" cy="28" r="2" fill="#7C5A24" stroke="none" />
          {/* gauge */}
          <circle cx="114" cy="50" r="15" fill="#FBF6EA" />
          <circle cx="114" cy="50" r="15" fill="none" stroke="#B98A3E" strokeWidth="2" />
          <path d="M104 50 A10 10 0 0 1 124 50" fill="none" stroke="#B23A30" strokeWidth="2" />
          <path className="hm-machine__needle" d="M114 50 L106 44" strokeWidth="1.8" />
          {/* plate */}
          <rect x="50" y="38" width="44" height="26" fill="#3B2618" />
          <path d="M54 46 H90 M54 52 H82 M54 58 H86" stroke="#DDBA72" strokeWidth="1.4" />
          {/* pipe */}
          <path d="M140 40 H160 V120" fill="none" strokeWidth="10" />
          <path d="M140 40 H160 V120" fill="none" stroke="#B98A3E" strokeWidth="5.6" />
          {/* pivot */}
          <circle cx="56" cy="82" r="9" fill="#7C5A24" />
          <circle cx="56" cy="82" r="3.4" fill="#DDBA72" />
        </g>
      </svg>
      <div key={reduced ? 'still' : thump} className={`hm-machine__arm${thump && !reduced ? ' is-thump' : ''}`}>
        <svg viewBox="0 0 60 130" focusable="false">
          <g stroke="#2B1B12" strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round">
            <path d="M30 6 V92" strokeWidth="11" />
            <path d="M30 6 V92" stroke="#B98A3E" strokeWidth="6.6" />
            <path d="M28 10 V88" stroke="#DDBA72" strokeWidth="1.6" />
            <rect x="14" y="90" width="32" height="18" rx="3" fill="#5A3A28" />
            <rect x="8" y="108" width="44" height="12" fill="#B23A30" />
            <path d="M12 112 H48" stroke="#CF6A57" strokeWidth="1.6" />
          </g>
        </svg>
      </div>
      <span className="hm-machine__plate">
        <span className="hm-machine__name">{DISPATCH_COPY.machine}</span>
        <span className="hm-machine__sub">{DISPATCH_COPY.machineSub}</span>
      </span>
    </div>
  );
}

function Label({ item, shown, stamp }: { item: DispatchItem; shown: DispatchItem; stamp?: string }) {
  const swapped = shown.id !== item.id;
  return (
    <span className={`hm-label${swapped ? ' is-swapped' : ''}`}>
      <span className="hm-label__eyelet" aria-hidden="true" />
      <span className="hm-label__text" key={shown.id}>
        <span className="hm-label__ship">{DISPATCH_COPY.shipToPrefix}</span>
        <span className="hm-label__dest">{shown.shipTo}</span>
      </span>
      <span className="hm-label__num" key={`n${shown.id}`}>
        {shown.numeral}
      </span>
      {stamp ? (
        <span className="hm-label__stamp" key={stamp}>
          {stamp}
        </span>
      ) : null}
    </span>
  );
}

export function Dispatch({ swap = null, tipped = null, machine = true, reduced = false, compact = false, onNavigate, onStamp }: DispatchProps) {
  const rootRef = useRef<HTMLElement>(null);
  const setRef = useRef<HTMLUListElement>(null);
  const [dur, setDur] = useState(140);
  const [thump, setThump] = useState(0);
  const [stamps, setStamps] = useState<Record<string, string>>({});
  const moving = !reduced && !compact;
  const stampRef = useRef(onStamp);
  stampRef.current = onStamp;

  // belt duration from the measured set width (12 px/s)
  useLayoutEffect(() => {
    const set = setRef.current;
    if (!set || !moving) return;
    const ro = new ResizeObserver(() => setDur(Math.max(20, set.getBoundingClientRect().width / SPEED)));
    ro.observe(set);
    return () => ro.disconnect();
  }, [moving]);

  // the Relabelling Machine: a thump every 8 s while on screen
  useEffect(() => {
    if (!machine) return;
    let word = 0;
    let t2 = 0;
    const id = window.setInterval(() => {
      const root = rootRef.current;
      if (!root || document.hidden || root.classList.contains('is-offscreen')) return;
      setThump((n) => n + 1);
      t2 = window.setTimeout(() => {
        const head = root.querySelector('.hm-machine__arm');
        if (!head) return;
        const hr = head.getBoundingClientRect();
        const x = hr.left + hr.width / 2;
        const labels = Array.from(root.querySelectorAll<HTMLElement>('[data-inst]'));
        const hit = labels.find((el) => {
          const r = el.getBoundingClientRect();
          return x >= r.left && x <= r.right;
        });
        if (!hit) return;
        const w = DISPATCH_COPY.stamps[word % DISPATCH_COPY.stamps.length];
        word += 1;
        const key = hit.dataset.inst ?? '';
        setStamps((s) => ({ ...s, [key]: w }));
        stampRef.current?.(w);
      }, 150);
    }, 8000);
    return () => {
      window.clearInterval(id);
      window.clearTimeout(t2);
    };
  }, [machine]);

  const byId = (id: ContainerKind) => DISPATCH_ITEMS.find((d) => d.id === id) ?? DISPATCH_ITEMS[0];
  const shownFor = (item: DispatchItem): DispatchItem => {
    if (!swap) return item;
    if (item.id === swap[0]) return byId(swap[1]);
    if (item.id === swap[1]) return byId(swap[0]);
    return item;
  };

  const renderSet = (set: 0 | 1) => (
    <ul className="hm-belt__set" ref={set === 0 ? setRef : undefined} aria-hidden={set === 1 ? true : undefined} role={set === 0 ? 'list' : undefined}>
      {DISPATCH_ITEMS.map((item) => {
        const inst = `${set}-${item.id}`;
        const isTipped = tipped === item.id;
        return (
          <li key={item.id} className={`hm-item hm-item--${item.id}${isTipped ? ' is-tipped' : ''}`} data-inst={inst}>
            <Control
              trollKey={`home:dispatch:${item.to}`}
              kind="nav"
              variant="link"
              label={item.label}
              look={{ bare: true }}
              className="hm-item__btn"
              style={BARE_CONTROL}
              action={() => onNavigate(item.to)}
              attrs={set === 1 ? { tabIndex: -1, 'aria-hidden': true, 'data-to': item.to } : { 'data-to': item.to }}
            >
              <span className="hm-item__box">
                <ContainerArt kind={item.id} className="hm-item__art" />
              </span>
              <Label item={item} shown={shownFor(item)} stamp={stamps[inst]} />
            </Control>
            {isTipped ? (
              <span className="hm-item__note" role={set === 0 ? 'status' : undefined}>
                {DISPATCH_COPY.missing}
              </span>
            ) : null}
          </li>
        );
      })}
    </ul>
  );

  return (
    <section
      ref={rootRef}
      className={`hm-dispatch${compact ? ' hm-dispatch--compact' : ''}${reduced ? ' is-reduced' : ''}`}
      aria-labelledby="hm-dispatch-title"
    >
      <div className="hm-dispatch__beams" aria-hidden="true">
        <span className="hm-beam hm-beam--a" />
        <span className="hm-beam hm-beam--b" />
      </div>
      <Lamp className="hm-dispatch__lamp hm-dispatch__lamp--a" />
      <Lamp className="hm-dispatch__lamp hm-dispatch__lamp--b" />
      <h2 id="hm-dispatch-title" className="hm-dispatch__sign" data-proof-slot="6">
        <span className="hm-dispatch__nail hm-dispatch__nail--l" aria-hidden="true" />
        {DISPATCH_COPY.sign}
        <span className="hm-dispatch__nail hm-dispatch__nail--r" aria-hidden="true" />
      </h2>
      {compact ? null : <Machine thump={thump} reduced={reduced} />}
      <div className={`hm-belt${moving ? ' is-moving' : ''}`} style={{ '--belt-dur': `${dur.toFixed(1)}s` } as CSSProperties}>
        <div className="hm-belt__lane">
          <div className="hm-belt__track">
            {renderSet(0)}
            {moving ? renderSet(1) : null}
          </div>
        </div>
        <div className="hm-belt__frame" aria-hidden="true">
          <span className="hm-belt__rail hm-belt__rail--top" />
          <span className="hm-belt__surface">
            <span className="hm-belt__treads" />
          </span>
          <span className="hm-belt__rollers">
            {Array.from({ length: 26 }, (_, i) => (
              <svg key={i} className="hm-roller" viewBox="-12 -12 24 24" focusable="false">
                <circle r="10.5" fill="#3B2618" stroke="#2B1B12" strokeWidth="2" />
                <g className="hm-roller__hub">
                  <circle r="5" fill="#B98A3E" stroke="#2B1B12" strokeWidth="1.6" />
                  <path d="M-3.4 0 H3.4 M0 -3.4 V3.4" stroke="#7C5A24" strokeWidth="1.4" />
                </g>
              </svg>
            ))}
          </span>
          <span className="hm-belt__rail hm-belt__rail--bottom" />
          <span className="hm-belt__legs">
            <span />
            <span />
            <span />
            <span />
          </span>
        </div>
      </div>
      <div className="hm-dispatch__floor" aria-hidden="true" />
    </section>
  );
}

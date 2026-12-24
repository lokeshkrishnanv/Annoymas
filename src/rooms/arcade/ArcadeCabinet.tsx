import { useLayoutEffect, useRef, useState, type CSSProperties, type ComponentType } from 'react';
import type { GameId, GameProgressView } from '../../games/types';
import { Control } from '../kit';
import { Icon } from '../../art/Icon';
import { ARCADE_CABINETS, ARCADE_COPY, type CabinetCopy } from '../../data/copy/arcade';
import { ChimneyCabinetArt, CHIMNEY_ANCHORS, CHIMNEY_VIEW } from '../../art/scenes/arcade/ChimneyCabinetArt';
import { SwitchboardCabinetArt, SWITCHBOARD_ANCHORS, SWITCHBOARD_VIEW } from '../../art/scenes/arcade/SwitchboardCabinetArt';
import { ViseCabinetArt, VISE_ANCHORS, VISE_VIEW } from '../../art/scenes/arcade/ViseCabinetArt';

/*
 * One cabinet standing in the arcade room (spec 8.3 Room composition, Cabinet controls, annoyances).
 * The coin slot is the cabinet's Play button: an enamel key with i-play and the slip "INSERT ONE COOKIE"
 * (Control: trollKey games:coin:<id>, kind game-menu, essential, variant enamel).
 * Troll states are props: nameSwapped (Tinsel's proof correction on the name board),
 * coinRejected (COIN RETURN, the key pops back up, a chocolate coin lands in the cup),
 * inserting (L13 "Inserting cookie" inside the cabinet window).
 */

type Anchors = typeof CHIMNEY_ANCHORS;
interface CabinetDef {
  view: { w: number; h: number };
  anchors: Anchors;
  Art: ComponentType;
  /** Design width at the 1440 composition, used to scale the coin key with the cabinet. */
  design: number;
}

const DEFS: Record<GameId, CabinetDef> = {
  chimney: { view: CHIMNEY_VIEW, anchors: CHIMNEY_ANCHORS, Art: ChimneyCabinetArt, design: 380 },
  switchboard: { view: SWITCHBOARD_VIEW, anchors: SWITCHBOARD_ANCHORS, Art: SwitchboardCabinetArt, design: 470 },
  vise: { view: VISE_VIEW, anchors: VISE_ANCHORS, Art: ViseCabinetArt, design: 340 },
};

const pctX = (v: number, d: CabinetDef) => `${((v / d.view.w) * 100).toFixed(3)}%`;
const pctY = (v: number, d: CabinetDef) => `${((v / d.view.h) * 100).toFixed(3)}%`;

function boxStyle(b: { x: number; y: number; w: number; h: number }, d: CabinetDef): CSSProperties {
  return { left: pctX(b.x, d), top: pctY(b.y, d), width: pctX(b.w, d), height: pctY(b.h, d) };
}

/** Name board words, with Tinsel's red-pencil proof correction when swapped. */
function NameBoard({ copy, swapped }: { copy: CabinetCopy; swapped: boolean }) {
  const [small, ...big] = copy.board;
  const renderLine = (line: string, cls: string, key: number) => {
    const words = line.split(' ');
    return (
      <span className={cls} key={key}>
        {words.map((w, i) => {
          const sep = i < words.length - 1 ? ' ' : '';
          if (swapped && copy.swap.strike === w) {
            return (
              <span key={i}>
                <span className="arc-proof arc-proof--strike">
                  {w}
                  <span className="arc-proof__write">{copy.swap.write}</span>
                </span>
                {sep}
              </span>
            );
          }
          if (swapped && copy.swap.insertAfter === w) {
            return (
              <span key={i}>
                {w}
                <span className="arc-proof arc-proof--caret">
                  <span className="arc-proof__write">{copy.swap.write}</span>
                </span>
                {sep}
              </span>
            );
          }
          return (
            <span key={i}>
              {w}
              {sep}
            </span>
          );
        })}
      </span>
    );
  };
  return (
    <>
      {renderLine(small, 'arc-board__small', 0)}
      {big.map((l, i) => renderLine(l, 'arc-board__big', i + 1))}
    </>
  );
}

/** A chocolate coin in gold foil, the foil peeled back on one side. */
function ChocolateCoin() {
  return (
    <svg className="arc-coin__choc" viewBox="0 0 30 30" width="30" height="30" aria-hidden="true">
      <circle cx="15" cy="15" r="12" fill="#B98A3E" stroke="#2B1B12" strokeWidth="1.8" />
      <circle cx="15" cy="15" r="9" fill="none" stroke="#7C5A24" strokeWidth="1.2" strokeDasharray="1.6 1.8" />
      <path d="M15 3 A12 12 0 0 1 27 15 L19 15 C19 10 17.5 8 15 7.5 Z" fill="#5A3A28" stroke="#2B1B12" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M12 10.5 L13.4 13.4 L16.6 13.6 L14.2 15.6 L15 18.8 L12 17 L9.2 18.8 L10 15.6 L7.6 13.6 L10.8 13.4 Z" fill="#DDBA72" stroke="#2B1B12" strokeWidth=".8" strokeLinejoin="round" />
      <path d="M7 9 C8.4 7 10 5.8 12 5.2" fill="none" stroke="#FBF6EA" strokeWidth="1.6" strokeLinecap="round" opacity=".7" />
    </svg>
  );
}

function fmtWatch(ms: number) {
  const s = Math.max(0, ms) / 1000;
  return `${s < 10 ? '0' : ''}${s.toFixed(1)} S`;
}

/** L13 drawn inside the cabinet window (spec 7.10 variant 4, critic #32). */
function InsertScreen({ view, onCancel }: { view: GameProgressView; onCancel?: () => void }) {
  const L = ARCADE_COPY.insertLoader;
  const pct = Math.max(0, Math.min(100, Math.round(view.value)));
  return (
    <div className="arc-insert" role="status" aria-live="polite" data-phase={view.phase}>
      <p className="arc-insert__title">{L.title}</p>
      <div className="arc-insert__row">
        <span className="arc-insert__strip" aria-hidden="true">
          <span className="arc-insert__ink" style={{ transform: `scaleX(${pct / 100})` }} />
        </span>
        <span className="arc-insert__pct tabular">{pct}%</span>
      </div>
      <p className="arc-insert__line">{view.line}</p>
      {view.phase === 'hang' ? (
        <p className="arc-insert__watch">
          <Icon name="stopwatch" size={16} />
          <span>
            {L.stopwatch}: {fmtWatch(view.hangElapsedMs)}
          </span>
        </p>
      ) : null}
      {onCancel && view.phase !== 'complete' ? (
        <Control trollKey="games:insert:cancel" kind="secondary" variant="key" safe label={L.cancel} action={onCancel} className="arc-insert__cancel">
          {L.cancel}
        </Control>
      ) : null}
    </div>
  );
}

export interface ArcadeCabinetProps {
  id: GameId;
  onInsertCoin: (id: GameId) => void;
  /** Tinsel's 2 s name swap on this cabinet's name board. */
  nameSwapped?: boolean;
  /** The first cookie was rejected: COIN RETURN state. */
  coinRejected?: boolean;
  /** L13 progress inside this cabinet's window. */
  inserting?: GameProgressView | null;
  onCancelInsert?: () => void;
  /** Another machine is busy (its coin slot is disabled meanwhile). */
  disabled?: boolean;
  /** Play transition: 'in' zooms this cabinet from its window, 'out' fades it to 20%. */
  zoom?: 'in' | 'out' | null;
  className?: string;
  style?: CSSProperties;
}

export function ArcadeCabinet({ id, onInsertCoin, nameSwapped = false, coinRejected = false, inserting, onCancelInsert, disabled, zoom, className, style }: ArcadeCabinetProps) {
  const d = DEFS[id];
  const copy = ARCADE_CABINETS[id];
  const ref = useRef<HTMLElement>(null);
  const [k, setK] = useState(1);
  const Art = d.Art;
  const a = d.anchors;

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => setK(Math.max(0.72, Math.min(1, el.getBoundingClientRect().width / d.design)));
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [d.design]);

  const winCx = a.window.x + a.window.w / 2;
  const winCy = a.window.y + a.window.h / 2;
  const vars = {
    '--arc-k': String(k),
    '--arc-origin': `${pctX(winCx, d)} ${pctY(winCy, d)}`,
    aspectRatio: `${d.view.w} / ${d.view.h}`,
    ...style,
  } as CSSProperties;

  return (
    <article
      ref={ref}
      className={`arc-cab${className ? ` ${className}` : ''}`}
      data-cab={id}
      data-zoom={zoom ?? undefined}
      data-rejected={coinRejected ? '' : undefined}
      aria-label={copy.title}
      style={vars}
    >
      <Art />
      <p className="arc-board" style={boxStyle(a.board, d)} aria-hidden="true" data-swapped={nameSwapped ? '' : undefined}>
        <NameBoard copy={copy} swapped={nameSwapped} />
      </p>
      {nameSwapped ? (
        <span className="sr-only" role="status">
          {copy.swappedTitle}
        </span>
      ) : null}

      {inserting ? (
        <div className="arc-cab__screen" style={boxStyle(a.window, d)}>
          <InsertScreen view={inserting} onCancel={onCancelInsert} />
        </div>
      ) : null}

      <div className="arc-coin" style={{ left: pctX(a.key.x, d), top: pctY(a.key.y, d) }}>
        <span className="arc-coin__glow" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span className="arc-coin__key" data-popped={coinRejected ? '' : undefined}>
          <Control
            trollKey={`games:coin:${id}`}
            kind="game-menu"
            essential
            variant="enamel"
            label={copy.coinLabel}
            look={{ colour: 'red', slip: ARCADE_COPY.coin.slip, icon: 'play', size: 64 }}
            action={() => onInsertCoin(id)}
            disabled={disabled}
            attrs={{ 'data-coin-slot': id }}
          >
            <Icon name="play" size={26} />
          </Control>
        </span>
      </div>

      <span className="arc-cup" style={{ left: pctX(a.cup.x, d), top: pctY(a.cup.y, d) }} aria-hidden="true">
        {coinRejected ? <ChocolateCoin /> : null}
      </span>
      {coinRejected ? (
        <div className="arc-reject" role="status" style={{ left: pctX(a.key.x, d), top: pctY(a.key.y, d) }}>
          <span className="arc-reject__head">{ARCADE_COPY.coin.rejectHead}</span>
          <span className="arc-reject__line">{ARCADE_COPY.coin.rejectLine}</span>
        </div>
      ) : null}
    </article>
  );
}

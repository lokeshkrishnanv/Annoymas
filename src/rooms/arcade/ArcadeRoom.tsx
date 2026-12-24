import type { GameId, GameProgressView } from '../../games/types';
import { ARCADE_ORDER } from '../../data/copy/arcade';
import { Pipes, PendantLamp, TinSign, ArcadePoster } from '../../art/scenes/arcade/RoomDecor';
import { ArcadeMarquee } from './Marquee';
import { ArcadeCabinet } from './ArcadeCabinet';
import { HighScoreCard, type HighScoreEntry } from './HighScoreCard';
import { ARCADE_COPY } from '../../data/copy/arcade';

/* The arcade room (spec 8.3 Place, Header, Room composition, Positions; mobile scroll-snap row). */
export interface ArcadeRoomProps {
  onInsertCoin: (id: GameId) => void;
  burntBulbs?: number;
  bulbsOutOfOrder?: boolean;
  onBulbsHover?: () => void;
  /** Cabinets whose name board Tinsel has swapped (2 s). */
  nameSwap?: Partial<Record<GameId, boolean>>;
  /** Cabinets showing COIN RETURN. */
  coinRejected?: Partial<Record<GameId, boolean>>;
  /** L13 inline loader view per cabinet while its cookie is being inserted. */
  inserting?: Partial<Record<GameId, GameProgressView | null>>;
  onCancelInsert?: (id: GameId) => void;
  highScores?: readonly HighScoreEntry[];
  tinselScorePinned?: boolean;
  /** Play transition: the cabinet that zooms in; the others fade to 20 %. */
  zoomGame?: GameId | null;
}

export function ArcadeRoom({
  onInsertCoin,
  burntBulbs = 0,
  bulbsOutOfOrder = false,
  onBulbsHover,
  nameSwap = {},
  coinRejected = {},
  inserting = {},
  onCancelInsert,
  highScores = [],
  tinselScorePinned = false,
  zoomGame = null,
}: ArcadeRoomProps) {
  const busy = ARCADE_ORDER.find((g) => inserting[g]);
  return (
    <section className="arc-room" aria-label={ARCADE_COPY.roomLabel}>
      <div className="arc-room__wainscot" aria-hidden="true" />
      <div className="arc-room__baseboard" aria-hidden="true" />
      <div className="arc-room__floor" aria-hidden="true" />
      <Pipes />
      <PendantLamp style={{ position: 'absolute', top: 20, zIndex: 2, left: '21%' }} />
      <PendantLamp style={{ position: 'absolute', top: 20, zIndex: 2, left: '62%' }} />
      <div className="arc-room__marquee">
        <ArcadeMarquee burntBulbs={burntBulbs} outOfOrder={bulbsOutOfOrder} onBulbsHover={onBulbsHover} />
      </div>
      <div className="arc-room__wall-row">
        <ArcadePoster className="arc-room__poster" />
        <TinSign className="arc-room__tin" />
      </div>
      <HighScoreCard className="arc-room__scores" scores={highScores} tinselPinned={tinselScorePinned} />
      <div className="arc-room__cabs">
        {ARCADE_ORDER.map((id) => (
          <ArcadeCabinet
            key={id}
            id={id}
            onInsertCoin={onInsertCoin}
            nameSwapped={!!nameSwap[id]}
            coinRejected={!!coinRejected[id]}
            inserting={inserting[id] ?? null}
            onCancelInsert={onCancelInsert ? () => onCancelInsert(id) : undefined}
            disabled={!!busy && busy !== id}
            zoom={zoomGame ? (zoomGame === id ? 'in' : 'out') : null}
          />
        ))}
      </div>
    </section>
  );
}

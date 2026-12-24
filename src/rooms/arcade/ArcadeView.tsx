import { useEffect, type ReactNode } from 'react';
import type { GameId, GameProgressView } from '../../games/types';
import { ArcadeRoom } from './ArcadeRoom';
import type { HighScoreEntry } from './HighScoreCard';
import { mockArcadeServices, type ArcadeServices } from './services';

/*
 * Chapter III view: the room, or the play view the wiring renders through renderGame(id) (each game wraps itself
 * in <CabinetFrame>). Controlled: every troll state is a prop. The room-to-play change is a crossfade.
 */
export interface ArcadeViewProps {
  mode: 'room' | 'play';
  activeGame?: GameId | null;
  /** Renders the game's whole play view (CabinetFrame included). */
  renderGame: (id: GameId) => ReactNode;
  onInsertCoin: (id: GameId) => void;
  /** 0 to 5 burnt marquee bulbs (rage wear). */
  burntBulbs?: number;
  nameSwap?: Partial<Record<GameId, boolean>>;
  coinRejected?: Partial<Record<GameId, boolean>>;
  inserting?: Partial<Record<GameId, GameProgressView | null>>;
  highScores?: readonly HighScoreEntry[];
  tinselScorePinned?: boolean;
  bulbsOutOfOrder?: boolean;
  zoomGame?: GameId | null;
  services?: ArcadeServices;
}

export function ArcadeView({
  mode,
  activeGame = null,
  renderGame,
  onInsertCoin,
  burntBulbs = 0,
  nameSwap,
  coinRejected,
  inserting,
  highScores,
  tinselScorePinned,
  bulbsOutOfOrder,
  zoomGame,
  services = mockArcadeServices,
}: ArcadeViewProps) {
  useEffect(() => {
    if (mode === 'room') services.roomShown();
  }, [mode, services]);
  const playing = mode === 'play' && activeGame;
  return (
    <div className="arc-view" data-mode={playing ? 'play' : 'room'}>
      {playing ? (
        <div className="arc-view__fade" key={activeGame}>
          {renderGame(activeGame)}
        </div>
      ) : (
        <div className="arc-view__fade" key="room">
          <ArcadeRoom
            onInsertCoin={(id) => {
              services.insertCoin(id);
              onInsertCoin(id);
            }}
            burntBulbs={burntBulbs}
            bulbsOutOfOrder={bulbsOutOfOrder}
            onBulbsHover={services.marqueeHover}
            nameSwap={nameSwap}
            coinRejected={coinRejected}
            inserting={inserting}
            onCancelInsert={services.cancelInsert}
            highScores={highScores}
            tinselScorePinned={tinselScorePinned}
            zoomGame={zoomGame}
          />
        </div>
      )}
    </div>
  );
}

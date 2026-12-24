/*
 * Chapter III, Tinsel's Penny Arcade. Public pieces for the games and the wiring wave.
 * Games import the play-view parts from here (or from the files directly):
 *   import { CabinetFrame, TypedCard, StickyNote, ResultTicket, useCabinet } from '../../rooms/arcade';
 */
export { CabinetFrame, useCabinet } from './CabinetFrame';
export type { CabinetFrameProps, CabinetVariant, CabinetWindowBox, CabinetContextValue } from './CabinetFrame';
export { TypedCard, StickyNote } from './InstructionCards';
export type { TypedCardProps, StickyNoteProps } from './InstructionCards';
export { ResultTicket } from './ResultTicket';
export type { ResultTicketProps } from './ResultTicket';
export { Bulb } from './bulbs';
export type { BulbProps, BulbState } from './bulbs';
export { ArcadeMarquee } from './Marquee';
export type { ArcadeMarqueeProps } from './Marquee';
export { ArcadeCabinet } from './ArcadeCabinet';
export type { ArcadeCabinetProps } from './ArcadeCabinet';
export { ArcadeRoom } from './ArcadeRoom';
export type { ArcadeRoomProps } from './ArcadeRoom';
export { ArcadeView } from './ArcadeView';
export type { ArcadeViewProps } from './ArcadeView';
export { HighScoreCard } from './HighScoreCard';
export type { HighScoreCardProps, HighScoreEntry } from './HighScoreCard';
export { mockArcadeServices } from './services';
export type { ArcadeServices } from './services';

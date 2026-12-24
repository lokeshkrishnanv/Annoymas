import { useEffect, type CSSProperties } from 'react';
import { Tinsel } from '../art/characters/Tinsel';
import { Paper } from '../ui';
import { Beacon, Receiver, RollerBar, WaxSealArt } from './art';
import { DEFAULT_NICKNAME, PROCLAMATION_COPY as C } from './copy';
import { LetterSheet } from './LetterSheet';
import { TagButton, TicketButton, cx } from './kit';
import { Takeover, useOnce, useStages } from './shell';
import { NOOP_SERVICES, type OverlayServices } from './types';

/*
 * The Proclamation (spec 8.10; owner: overlays-visuals): the rage-100 takeover at z var(--z-proclamation).
 * The broadside unrolls from the top, the beacon throws a rotating red wedge (it rotates, never strobes; still under
 * reduced motion), Tinsel rope-drops with the telephone, then Santa's letter and the two never-trolled buttons.
 * Tinsel and the letter render inside this layer (CRITIC: they must sit above z 75). Escape and the X call onClose.
 */

export interface ProclamationProps {
  /** The visitor's nickname, printed in Franklin 800 red. Default "The Visitor". */
  nickname?: string;
  /** [ACCEPT THE PARDON]: navigate to the Epilogue with source 'safe' (skips N08). */
  onAccept: () => void;
  /** [KEEP THE TITLE AND KEEP EXPLORING]: close, rage stays at 100, Probation starts. */
  onKeep: () => void;
  /** The X and Escape: same as keeping the title. Called at most once. */
  onClose: () => void;
  /**
   * Frozen step of the timeline (gallery and tests). 0 unrolling, 1 Tinsel line one, 2 Tinsel line two, 3 the letter and buttons.
   * Omit it in production: the piece runs 0, 1.6, 3.6 and 6.6 s on its own.
   */
  stage?: number;
  onStage?: (stage: number) => void;
  services?: OverlayServices;
  className?: string;
  style?: CSSProperties;
}

/** Stage times in ms: Tinsel drops, line two (+2 s), the letter. */
const STAGE_MS = [1600, 3600, 6600] as const;

export function Proclamation({ nickname, onAccept, onKeep, onClose, stage: controlled, onStage, services = NOOP_SERVICES, className, style }: ProclamationProps) {
  const nick = (nickname ?? '').trim() || DEFAULT_NICKNAME;
  const [stage] = useStages(controlled, STAGE_MS, onStage);
  const accept = useOnce(onAccept);
  const keep = useOnce(onKeep);
  const close = useOnce(onClose);

  useEffect(() => {
    if (stage === 0) {
      services.sound('whoosh');
      const id = window.setTimeout(() => services.sound('thunk'), 1500);
      return () => window.clearTimeout(id);
    }
    if (stage === 1) {
      services.sound('whistle');
      services.announce(C.tinsel1);
    }
    if (stage === 2) services.announce(C.tinsel2);
    if (stage === 3) services.sound('rustle');
  }, [stage, services]);

  const line = stage >= 2 ? C.tinsel2 : stage >= 1 ? C.tinsel1 : '';
  return (
    <Takeover label={C.dialog} onClose={close} ground="night" z="proclamation" className={cx('ov-proc', className)} style={style} id="ov-proclamation">
      <Beacon className="ov-proc__beacon" />
      <div className="ov-proc__stage" data-stage={stage}>
        <article className="ov-broadside" aria-label={C.dialog}>
          <div className="ov-broadside__paper">
            <Paper stock="ivory" edge="deckle" seed="broadside" shadow="lift" className="ov-broadside__sheet">
              <div className="ov-broadside__inner">
                <p className="ov-bs ov-bs--order">{C.order}</p>
                <p className="ov-bs ov-bs--known">{C.known}</p>
                <p className="ov-bs ov-bs--nick ov-nick">{nick}</p>
                <p className="ov-bs ov-bs--declared">{C.declared}</p>
                <p className="ov-bs ov-bs--threat">{C.threat}</p>
                <p className="ov-bs ov-bs--signed">
                  <span>{C.signed}</span>
                  <WaxSealArt size={96} tone="red" monogram="NP" className="ov-bs__seal" />
                </p>
              </div>
            </Paper>
            <RollerBar className="ov-broadside__roller" />
          </div>
        </article>

        <div className={cx('ov-proc__tinsel', stage >= 1 && 'ov-proc__tinsel--down')} aria-hidden={stage < 1}>
          <span className="ov-proc__rope" aria-hidden="true" />
          <div className="ov-proc__elf">
            <Tinsel mood="panic" pose="phone" size={190} talking={stage >= 1 && stage < 3} />
            <Receiver className="ov-proc__phone" />
          </div>
          <p className={cx('ov-balloon ov-balloon--proc', line && 'ov-balloon--on')} role="status" aria-live="polite">
            {line}
          </p>
        </div>

        {stage >= 3 ? (
          <div className="ov-proc__letter">
            <LetterSheet
              letterhead={C.letterhead}
              salutation="Dear"
              nickname={nick}
              body={C.letterBody}
              signoff={C.letterSignoff}
              signature={C.letterSignature}
              seed="proc-letter"
              runIn
              rotate={1.6}
            >
              <TicketButton tone="gold" onClick={accept}>
                {C.accept}
              </TicketButton>
              <TagButton onClick={keep} tilt={-2}>
                {C.keep}
              </TagButton>
            </LetterSheet>
          </div>
        ) : null}
      </div>
    </Takeover>
  );
}


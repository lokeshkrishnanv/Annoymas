import type { ReactNode } from 'react';
import { Paper } from '../ui';
import { WaxSealArt } from './art';
import { Holly, cx } from './kit';

/*
 * Santa's letter as a local printed object for N08 and the Proclamation (owner: overlays-visuals).
 * Matches popups-b's Letter (snow letterhead, holly crest, deckled edge, Fell italic body, Pinyon signature, wax seal)
 * without its popup services, so it stays standalone. The nickname is set in Franklin, never Fell (CRITIC: latin-ext).
 */
export function LetterSheet({
  letterhead,
  salutation,
  nickname,
  body,
  signoff,
  signature,
  children,
  seed,
  runIn = false,
  rotate = 1.2,
  className,
}: {
  letterhead: string;
  /** e.g. "Dear". The nickname follows in Franklin. */
  salutation: string;
  nickname: string;
  body: ReactNode;
  signoff: string;
  signature: string;
  /** Buttons under the signature. */
  children?: ReactNode;
  seed: string;
  /** Set the body on the salutation line: "Dear Nick, the elves voted." */
  runIn?: boolean;
  rotate?: number;
  className?: string;
}) {
  return (
    <Paper stock="snow" edge="deckle" seed={seed} rotate={rotate} shadow="lift" className={cx('ov-letter', className)}>
      <header className="ov-letter__head">
        <Holly size={26} />
        <span>{letterhead}</span>
        <Holly size={26} />
      </header>
      {runIn ? (
        <p className="ov-letter__body ov-letter__body--runin">
          {salutation} <b className="ov-nick">{nickname}</b>, {body}
        </p>
      ) : (
        <>
          <p className="ov-letter__dear">
            {salutation} <b className="ov-nick">{nickname}</b>,
          </p>
          <p className="ov-letter__body">{body}</p>
        </>
      )}
      <p className="ov-letter__off">{signoff}</p>
      <div className="ov-letter__sign">
        <span className="ov-letter__sig">{signature}</span>
        <WaxSealArt size={54} tone="burgundy" className="ov-letter__seal" />
      </div>
      {children ? <div className="ov-letter__actions">{children}</div> : null}
    </Paper>
  );
}

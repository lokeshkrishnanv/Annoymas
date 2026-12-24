import { useId, type Ref } from 'react';
import { Paper } from '../../ui/Paper';
import { TextLink } from '../../ui/TextLink';
import { WISH_MAX, WISHES_COPY } from '../../data/copy/wishes';
import { InkBottle } from '../../art/scenes/letters/LettersArt';
import { PencilArrow, PencilNote } from './bits';

/*
 * The visitor's letter: a deckled ruled sheet (spec 4.2, 7.9) with "Dear Santa," in Pinyon, the wish
 * textarea in Shantell 20/32 on the rules, the ink-bottle counter (142 of 220, and its lying state),
 * the optional From line (CRITIC #16) and Tinsel's margin proofreading note (WS3).
 * Trolls never alter the value: they act on labels, counters and notes only (spec 7.9).
 * Owner: room-wishes-office.
 */

export interface LetterSheetProps {
  value: string;
  onChange: (value: string) => void;
  /** Signature (optional, a made-up name). */
  from: string;
  onFromChange: (value: string) => void;
  /** The ink-bottle counter lies ("2,200 of 220") while true (entry script +6.0 s, 1 s). */
  counterLie?: boolean;
  /** Tinsel's margin note "sp? (line 1)" is written beside the letter (WS3). */
  marginNote?: boolean;
  /** "undo the elf": erases the margin note. */
  onUndoElf?: () => void;
  /** Red-pencil validation under the letter ("Santa needs this."). */
  error?: string | null;
  /** Read-only while the letter is in the tube. */
  locked?: boolean;
  onLetterFocus?: () => void;
  onLetterBlur?: (value: string) => void;
  /** Fires on every input with the textarea, so the engine can time V04 (Santa flyby). */
  onTyping?: (el: HTMLTextAreaElement) => void;
  textareaRef?: Ref<HTMLTextAreaElement>;
  /** Paper seed, so the deckle never re-tears. */
  seed?: number;
  /** A fresh sheet slid in after a delivery: brief caption in the salutation row. */
  freshCaption?: string | null;
}

export function LetterSheet({
  value,
  onChange,
  from,
  onFromChange,
  counterLie,
  marginNote,
  onUndoElf,
  error,
  locked,
  onLetterFocus,
  onLetterBlur,
  onTyping,
  textareaRef,
  seed = 2512,
  freshCaption,
}: LetterSheetProps) {
  const ids = useId();
  const letterId = `${ids}-letter`;
  const countId = `${ids}-count`;
  const errId = `${ids}-err`;
  const noteId = `${ids}-note`;
  const fromId = `${ids}-from`;
  const fromHint = `${ids}-fromhint`;
  const used = value.length;
  const level = 1 - used / WISH_MAX;
  const c = WISHES_COPY;

  return (
    <div className="wl-letter-wrap">
      <Paper
        as="div"
        stock="ruled"
        edge="deckle"
        seed={seed}
        rotate={-0.8}
        className="wl-letter"
        data-proof-slot="3"
      >
        <div className="wl-letter__top">
          <p className="wl-letter__dear" aria-hidden="true">
            {c.salutation}
          </p>
          {freshCaption ? <span className="wl-letter__fresh hand">{freshCaption}</span> : null}
          <div className="wl-letter__bottle" aria-hidden="true">
            <InkBottle level={counterLie ? 0.02 : level} size={46} className="wl-letter__bottle-art" />
            <span className="wl-letter__count tabular" data-lie={counterLie ? 'true' : undefined}>
              {counterLie ? c.counterLie : c.counter(used, WISH_MAX)}
            </span>
          </div>
        </div>
        <label htmlFor={letterId} className="sr-only">
          {`${c.salutation} ${c.letterLabel}`}
        </label>
        <textarea
          id={letterId}
          ref={textareaRef}
          className="wl-letter__text hand"
          value={value}
          maxLength={WISH_MAX}
          rows={6}
          placeholder={c.placeholder}
          readOnly={locked}
          spellCheck
          aria-invalid={error ? true : undefined}
          aria-describedby={[countId, error ? errId : '', marginNote ? noteId : ''].filter(Boolean).join(' ')}
          onFocus={() => onLetterFocus?.()}
          onBlur={(e) => onLetterBlur?.(e.currentTarget.value)}
          onChange={(e) => {
            onChange(e.currentTarget.value);
            onTyping?.(e.currentTarget);
          }}
        />
        <span id={countId} className="sr-only" aria-live="polite">
          {c.counterLabel(used, WISH_MAX)}
        </span>
        <div className="wl-letter__from">
          <label htmlFor={fromId} className="wl-letter__fromlabel">
            {c.fromLabel}
          </label>
          <input
            id={fromId}
            className="wl-letter__fromfield hand"
            value={from}
            maxLength={24}
            placeholder={c.fromPlaceholder}
            readOnly={locked}
            autoComplete="off"
            aria-describedby={fromHint}
            onChange={(e) => onFromChange(e.currentTarget.value)}
          />
          <span id={fromHint} className="sr-only">
            {c.fromHint}
          </span>
        </div>
        {error ? (
          <PencilNote id={errId} role="alert" className="wl-letter__error" rotate={-2} size={19}>
            {error}
          </PencilNote>
        ) : null}
        {marginNote ? <span className="wl-letter__loop" aria-hidden="true" /> : null}
      </Paper>
      {marginNote ? (
        <div className="wl-margin" id={noteId}>
          <PencilArrow className="wl-margin__arrow" width={70} height={40} d="M66 8 C50 6 30 12 8 30 M8 30 L12 19 M8 30 L19 31" />
          <PencilNote rotate={-6} size={22}>
            {c.marginNote}
          </PencilNote>
          <TextLink standalone className="wl-margin__undo" data-chaos-safe="" aria-label={c.undoElfLabel} onClick={onUndoElf}>
            {c.undoElf}
          </TextLink>
        </div>
      ) : null}
    </div>
  );
}

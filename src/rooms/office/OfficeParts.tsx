import { useId, useState } from 'react';
import { Control } from '../kit';
import { OFFICE_COPY, NAME_MAX } from '../../data/copy/office';
import { SantaFigure } from '../../art/characters/Santa';
import { WaxSeal } from '../../art/props/Seals';
import { ChimneyTile, GuillocheBorder, LedgerArt, MagnifierArt } from '../../art/scenes/study/StudyArt';
import { InkStrip, StopwatchChip, TypedLine } from '../wishes/bits';
import type { InlineLoaderView } from '../wishes/loader';

/*
 * Pieces of Santa's Office flow: the Santa-reading loader (variant 5, L03), the reindeer test and the
 * certificate. All driven by props and callbacks; no engine import. Owner: room-wishes-office.
 */

/* ------------------------------------------------------------------ loader variant 5: Santa reading */

export interface ReadingLoaderProps {
  view: InlineLoaderView;
  onCancel: () => void;
  title?: string;
}

/** Index of the checklist item currently being typed for a given progress value. */
function stepFor(value: number): number {
  return Math.min(4, Math.floor(value / 25));
}

export function ReadingLoader({ view, onCancel, title = OFFICE_COPY.loader.title }: ReadingLoaderProps) {
  const c = OFFICE_COPY.loader;
  const hanging = view.phase === 'hang';
  const done = view.phase === 'complete';
  const step = done || hanging ? 4 : stepFor(view.value);
  const asleep = hanging && view.line === c.asleepLine;
  return (
    <div className="of-read" role="group" aria-label={title} aria-busy={!done} data-phase={view.phase}>
      <p className="of-read__kicker">{OFFICE_COPY.form.number} · Pending</p>
      <h3 className="of-read__title">{title}</h3>
      <div className="of-read__stage">
        <div className="of-read__santa">
          <SantaFigure expression={asleep ? 'asleep' : 'reading'} size={190} shadow={false} />
          <MagnifierArt size={92} className="of-read__lens" />
        </div>
        <LedgerArt size={210} className="of-read__ledger" />
      </div>
      <ul className="of-read__list">
        {c.checklist.map((item, i) => {
          const state = i < step ? 'done' : i === step ? 'live' : 'wait';
          return (
            <li key={item} data-state={state}>
              <span className="of-read__tick" aria-hidden="true">
                {state === 'done' ? '✓' : ''}
              </span>
              {state === 'wait' ? <span className="of-read__ghost">{item}</span> : state === 'live' ? <TypedLine text={item} /> : <span>{item}</span>}
            </li>
          );
        })}
      </ul>
      <InkStrip view={view} label="CHECKING THE LIST" />
      <div className="of-read__status">
        <TypedLine text={view.line} className="of-read__line" />
        {hanging ? <StopwatchChip ms={view.hangElapsedMs} format={c.stopwatch} /> : null}
      </div>
      <span className="sr-only" role="status">
        {hanging ? `99 percent. ${view.line}` : view.line}
      </span>
      <div className="of-read__cancel">
        <Control trollKey="office:read-cancel" kind="secondary" variant="key" label={c.cancelLabel} safe action={onCancel} look={{ size: 'sm' }}>
          {c.cancel}
        </Control>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ the reindeer test */

export interface ReindeerTestProps {
  /** Which Verify press this is; the wiring wave may persist it. 1 fails, 2 passes. */
  onPass: () => void;
  onFail?: () => void;
}

export function ReindeerTest({ onPass, onFail }: ReindeerTestProps) {
  const c = OFFICE_COPY.captcha;
  const [picked, setPicked] = useState<ReadonlySet<number>>(new Set());
  const [tries, setTries] = useState(0);
  const [msg, setMsg] = useState<string | null>(null);
  const [passed, setPassed] = useState(false);
  const msgId = useId();

  const toggle = (i: number) => {
    if (passed) return;
    setPicked((s) => {
      const n = new Set(s);
      if (n.has(i)) n.delete(i);
      else n.add(i);
      return n;
    });
  };
  const verify = () => {
    if (tries === 0) {
      setTries(1);
      setMsg(c.fail);
      onFail?.();
      return;
    }
    setPassed(true);
    setMsg(c.pass);
    window.setTimeout(onPass, 900);
  };

  return (
    <section className="of-captcha" aria-label={c.title}>
      <header className="of-captcha__head">
        <span className="of-captcha__form">{c.form}</span>
        <span className="of-captcha__agency">{c.agency}</span>
      </header>
      <h3 className="of-captcha__title">{c.title}</h3>
      <p className="of-captcha__ask">{c.instruction}</p>
      <div className="of-captcha__grid" role="group" aria-label={c.instruction}>
        {c.tiles.map((label, i) => (
          <button
            key={label}
            type="button"
            className="of-captcha__tile"
            aria-pressed={picked.has(i)}
            aria-label={label}
            data-on={picked.has(i) ? 'true' : undefined}
            onClick={() => toggle(i)}
          >
            <ChimneyTile index={i} className="of-captcha__art" />
            <span className="of-captcha__check" aria-hidden="true">
              <svg viewBox="0 0 28 28" width="28" height="28">
                <path d="M5 15 L11 21 L23 6" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
          </button>
        ))}
      </div>
      <div className="of-captcha__foot">
        <p id={msgId} className="of-captcha__msg" role="status" data-tone={passed ? 'pass' : msg ? 'fail' : undefined}>
          {msg ?? ''}
        </p>
        <Control trollKey="office:verify" kind="secondary" essential variant="stamp" label={c.verifyLabel} look={{ variant: 'solid', tone: 'red' }} action={verify} disabled={passed} attrs={{ 'aria-describedby': msgId }}>
          {c.verify}
        </Control>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ the certificate */

export interface CertificateProps {
  name: string;
  nice: number;
  framed?: boolean;
  /** The FRAME IT button is covered by the RESERVED FOR SANTA sign (P12 sets this externally). It stays marked data-chaos-coverable regardless. */
  frameCovered?: boolean;
  onFrame: () => void;
  onAppeal: () => void;
  onAgain?: () => void;
  note?: string | null;
}

/** Font size in px for the Pinyon name: 54 for short names, shrinking so a 24 character name still fits one line. */
export function nameFontSize(name: string): number {
  const n = [...name].length;
  return Math.max(26, Math.min(54, Math.round((54 * 15) / Math.max(15, n))));
}

export function Certificate({ name, nice, framed, frameCovered, onFrame, onAppeal, onAgain, note }: CertificateProps) {
  const c = OFFICE_COPY.certificate;
  const shown = [...name].slice(0, NAME_MAX).join('') || c.defaultName;
  return (
    <section className="of-cert" aria-label={c.head} data-framed={framed ? 'true' : undefined}>
      <div className="of-cert__paper">
        <div className="of-cert__border">
          <GuillocheBorder w={640} h={500} />
        </div>
        <div className="of-cert__body">
          <p className="of-cert__head">{c.head}</p>
          <p className="of-cert__agency">{c.agency}</p>
          <p className="of-cert__certifies">{c.certifies}</p>
          <p className="of-cert__name" style={{ fontSize: nameFontSize(shown) }} lang="und">
            {shown}
          </p>
          <p className="of-cert__found" aria-live="polite">
            {c.found(nice)}
          </p>
          <p className="of-cert__verdict">{c.verdict}</p>
          <div className="of-cert__sign">
            <div className="of-cert__sig">
              <span className="of-cert__script">{c.signature}</span>
              <span className="of-cert__role">{c.signatureRole}</span>
            </div>
            <WaxSeal monogram="SC" size={84} seed="cert" className="of-cert__seal" />
            <span className="of-cert__serial">{c.serial}</span>
          </div>
        </div>
      </div>
      <p className="of-cert__note" role="status">
        {note ?? ''}
      </p>
      <div className="of-cert__actions">
        <Control
          trollKey="office:frame"
          kind="cta"
          variant="ticket"
          label={c.frameLabel}
          look={{ variant: 'red', size: 'md' }}
          partners={['office:appeal']}
          action={onFrame}
          disabled={frameCovered}
          attrs={{ 'data-chaos-coverable': 'true' }}
        >
          {c.frame}
        </Control>
        <Control trollKey="office:appeal" kind="secondary" variant="stamp" label={c.appealLabel} look={{ variant: 'outline', tone: 'cocoa' }} partners={['office:frame']} action={onAppeal}>
          {c.appeal}
        </Control>
        {onAgain ? (
          <Control trollKey="office:again" kind="secondary" safe variant="link" label={OFFICE_COPY.form.again} action={onAgain}>
            {OFFICE_COPY.form.again}
          </Control>
        ) : null}
      </div>
    </section>
  );
}

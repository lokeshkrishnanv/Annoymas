import { Fragment, useEffect, useRef, useState, type ReactNode } from 'react';
import { StampBoxX } from './marks';
import type { PopupCue } from './types';

/*
 * One sheet of official North Pole paperwork (spec 7.6 `form`, 7.9): snow, buff or blush stock,
 * a 1.5 px cocoa border, the Ultra form number with the Fell SC agency block, a double rule, the
 * question in Fell 25 px, typed fields, answers as 22 px stamp boxes and an "Office use only" box.
 * Shared by FormNP (one sheet) and FormStack (the S2 triplicate).
 */

export interface FormField {
  /** Franklin 600 12 px uppercase label. */
  label: string;
  /** Typed value on the underline; omit for a blank signature line. */
  value?: string;
}

export interface FormAnswer {
  label: string;
  value: string;
}

export interface FormContent {
  /** Form number, for example "NP-25", "NP-7", "NP-12", "S-1". */
  number?: string;
  /** Agency line. Default "North Pole Administration". */
  agency?: string;
  /** Subject line under the agency, for example "Confirmation of Intent". */
  subject?: string;
  /** Copy line, for example "Copy 2 of 3 (buff)". */
  copy?: string;
  /** The question. Words wrapped in *asterisks* are set in Ultra ("Are you *REALLY* sure?"). */
  question: string;
  fields?: FormField[];
  /** Stamp-box answers; pressing one draws a red X, then reports its value. */
  answers: FormAnswer[];
  /** A stamp box that only toggles ("I solemnly swear"). */
  swear?: string;
  /** Small print under the answers. */
  footnote?: string;
}

export type FormPaper = 'snow' | 'buff' | 'blush';

/** Render "*REALLY*" as Ultra inside Fell. */
export function markQuestion(q: string): ReactNode {
  const parts = q.split(/(\*[^*]+\*)/g);
  return parts.map((p, i) =>
    p.startsWith('*') && p.endsWith('*') && p.length > 2 ? (
      <span key={i} className="pa-form__shout">
        {p.slice(1, -1)}
      </span>
    ) : (
      <Fragment key={i}>{p}</Fragment>
    ),
  );
}

export function FormSheet({
  content,
  paper,
  questionId,
  onAnswer,
  onCue,
  head,
  answerDelayMs = 300,
}: {
  content: FormContent;
  paper: FormPaper;
  questionId?: string;
  onAnswer: (value: string) => void;
  onCue?: (cue: PopupCue) => void;
  /** Extra node in the header (the single form puts its WITHDRAW key here). */
  head?: ReactNode;
  /** Pause between the red X landing and the answer being reported. */
  answerDelayMs?: number;
}) {
  const [chosen, setChosen] = useState<string | null>(null);
  const [sworn, setSworn] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const choose = (value: string) => {
    if (chosen) return;
    setChosen(value);
    onCue?.('stamp');
    timer.current = window.setTimeout(() => onAnswer(value), answerDelayMs);
  };

  return (
    <div className={`pa-form__sheet pa-form__sheet--${paper}`}>
      <div className="pa-form__head">
        <p className="pa-form__number">Form {(content.number ?? 'NP-25').replace(/^form\s+/i, '')}</p>
        <p className="pa-form__agency">
          <span>{content.agency ?? 'North Pole Administration'}</span>
          {content.subject ? <span>{content.subject}</span> : null}
          {content.copy ? <span>{content.copy}</span> : null}
        </p>
        {head}
      </div>
      <div className="pa-form__body">
        <h2 className="pa-form__question" id={questionId}>
          <span className="pa-form__qno" aria-hidden="true">
            (1)
          </span>{' '}
          {markQuestion(content.question)}
        </h2>
        {content.fields?.map((f, i) => (
          <div className="pa-form__field" key={i}>
            <span className="pa-form__label">
              <span className="pa-form__fno">({i + 2})</span> {f.label}
            </span>
            <span className="pa-form__value">{f.value ?? '\u00a0'}</span>
          </div>
        ))}
        {content.swear ? (
          <button type="button" className="pa-box" aria-pressed={sworn} onClick={() => {
              setSworn((s) => !s);
              onCue?.('stamp');
            }}>
            <span className="pa-box__square" aria-hidden="true">
              {sworn ? <StampBoxX className="pa-box__x" /> : null}
            </span>
            <span className="pa-box__label">{content.swear}</span>
          </button>
        ) : null}
        <div className="pa-form__answers">
          {content.answers.map((a, i) => (
            <button
              key={a.value + i}
              type="button"
              className="pa-box"
              aria-pressed={chosen === a.value}
              disabled={chosen !== null && chosen !== a.value}
              data-autofocus={i === 0 ? '' : undefined}
              onClick={() => choose(a.value)}
            >
              <span className="pa-box__square" aria-hidden="true">
                {chosen === a.value ? <StampBoxX className="pa-box__x" /> : null}
              </span>
              <span className="pa-box__label">{a.label}</span>
            </button>
          ))}
        </div>
        <div className="pa-form__foot">
          {content.footnote ? <p className="pa-form__note">{content.footnote}</p> : <span />}
          <span className="pa-form__office" aria-hidden="true">
            Office use only
          </span>
        </div>
      </div>
    </div>
  );
}

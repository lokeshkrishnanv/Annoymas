import type { ReactNode } from 'react';
import { cx } from './cx';
import { OkStamp } from './OkStamp';

/*
 * The shared frame of the underline field and the manicule select (spec 7.9): label with an optional typed
 * field number, the control on its underline, the red-pencil caret shown on focus, an optional OK stamp,
 * a hint, and a red-pencil Shantell validation message wired to aria-describedby.
 */

export type FieldLabelStyle = 'official' | 'storybook' | 'plain';

export interface FieldChromeProps {
  label?: ReactNode;
  /** Typed field number, rendered "(1)" in Special Elite 13 px before the label. */
  number?: string | number;
  /** official: Franklin 600 12 px caps walnut (forms NP-25, NC-1). storybook: Fell SC 15 px. plain: Franklin 600 15 px. Default storybook. */
  labelStyle?: FieldLabelStyle;
  /** Validation message ("Santa needs this."). Sets aria-invalid and joins aria-describedby. */
  error?: ReactNode;
  /** Helper line under the field, joined to aria-describedby. */
  hint?: ReactNode;
  /** Shows the spruce OK stamp at the end of the line. */
  ok?: boolean;
  /** Class on the field wrapper. */
  className?: string;
}

export interface FieldIds {
  id: string;
  hintId: string;
  errorId: string;
}

export function fieldIds(id: string): FieldIds {
  return { id, hintId: `${id}-hint`, errorId: `${id}-error` };
}

export function FieldFrame({
  ids,
  chrome,
  children,
}: {
  ids: FieldIds;
  chrome: FieldChromeProps;
  children: ReactNode;
}) {
  const { label, number, labelStyle = 'storybook', error, hint, ok, className } = chrome;
  const hasError = error !== undefined && error !== null && error !== false && error !== '';
  return (
    <div className={cx('np-field', className)} data-label-style={labelStyle} data-invalid={hasError ? 'true' : undefined}>
      {label != null ? (
        <label className="np-field__label" htmlFor={ids.id}>
          {number != null ? <span className="np-field__num">({number})</span> : null}
          <span>{label}</span>
        </label>
      ) : null}
      <div className="np-field__control">
        {children}
        <svg className="np-field__caret" viewBox="0 0 12 10" aria-hidden="true" focusable="false">
          <path d="M1.6 9 L6 1.8 L10.4 9" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        {ok ? <OkStamp className="np-field__ok" /> : null}
      </div>
      {hint != null ? (
        <p id={ids.hintId} className="np-field__hint">
          {hint}
        </p>
      ) : null}
      <p id={ids.errorId} className="np-field__error" aria-live="polite">
        {hasError ? error : null}
      </p>
    </div>
  );
}

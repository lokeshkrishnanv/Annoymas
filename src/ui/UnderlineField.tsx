import { useId, type ComponentPropsWithRef, type CSSProperties } from 'react';
import { idRefs } from './cx';
import { FieldFrame, fieldIds, type FieldChromeProps } from './FieldFrame';
import { cx } from './cx';

/*
 * UnderlineField: a typed or written line on a form (spec 7.9). 1.5 px cocoa underline, transparent,
 * 44 px tall; on focus the line turns 2.5 px red and a red-pencil caret marks it. multiline renders a
 * ruled textarea (Frost rules every 32 px, text on the rules) for letters. The value is never altered:
 * no text-transform, no filtering; trolls act on labels, placeholders, buttons and timing only.
 */

/** typed: Special Elite 17 px (official forms). hand: Shantell 20 px (letters). sans: Franklin 17 px. */
export type FieldValueFont = 'typed' | 'hand' | 'sans';

interface UnderlineCommon extends FieldChromeProps {
  /** Default typed for official labels, otherwise sans. */
  valueFont?: FieldValueFont;
  /** Class on the input or textarea itself. */
  controlClassName?: string;
}

export type UnderlineInputProps = UnderlineCommon & Omit<ComponentPropsWithRef<'input'>, 'className'> & { multiline?: false };
export type UnderlineTextareaProps = UnderlineCommon & Omit<ComponentPropsWithRef<'textarea'>, 'className'> & { multiline: true };
export type UnderlineFieldProps = UnderlineInputProps | UnderlineTextareaProps;

export function UnderlineField(props: UnderlineFieldProps) {
  const { label, number, labelStyle, error, hint, ok, className, valueFont, controlClassName, id: idProp, ...native } = props;
  const auto = useId();
  const ids = fieldIds(idProp ?? `field${auto.replace(/[^a-zA-Z0-9_-]/g, '')}`);
  const hasError = error !== undefined && error !== null && error !== false && error !== '';
  const font: FieldValueFont = valueFont ?? (labelStyle === 'official' ? 'typed' : 'sans');
  const describedBy = idRefs(native['aria-describedby'], hint != null && ids.hintId, hasError && ids.errorId);
  const invalid = hasError ? true : native['aria-invalid'];

  let control;
  if (native.multiline) {
    const { multiline, rows = 4, style, ...ta } = native;
    void multiline;
    control = (
      <textarea
        {...ta}
        id={ids.id}
        rows={rows}
        className={cx('np-field__input', controlClassName)}
        data-font={font}
        data-multiline="true"
        aria-describedby={describedBy}
        aria-invalid={invalid}
        style={{ '--rows': rows, ...style } as CSSProperties}
      />
    );
  } else {
    const { multiline, ...inp } = native;
    void multiline;
    control = (
      <input
        {...inp}
        id={ids.id}
        className={cx('np-field__input', controlClassName)}
        data-font={font}
        aria-describedby={describedBy}
        aria-invalid={invalid}
      />
    );
  }

  return (
    <FieldFrame ids={ids} chrome={{ label, number, labelStyle, error, hint, ok, className }}>
      {control}
    </FieldFrame>
  );
}

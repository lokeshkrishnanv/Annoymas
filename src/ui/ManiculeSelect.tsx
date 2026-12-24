import { useId, type ComponentPropsWithRef } from 'react';
import { cx, idRefs } from './cx';
import { FieldFrame, fieldIds, type FieldChromeProps } from './FieldFrame';
import { Manicule } from './Manicule';
import type { FieldValueFont } from './UnderlineField';

/*
 * ManiculeSelect: a native <select> on an underline with appearance none and a down-pointing manicule
 * (spec 7.9). No custom listbox, so the keyboard and screen-reader behaviour stay native.
 */

export type ManiculeSelectProps = FieldChromeProps &
  Omit<ComponentPropsWithRef<'select'>, 'className'> & {
    valueFont?: FieldValueFont;
    controlClassName?: string;
  };

export function ManiculeSelect(props: ManiculeSelectProps) {
  const { label, number, labelStyle, error, hint, ok, className, valueFont, controlClassName, id: idProp, children, ...native } = props;
  const auto = useId();
  const ids = fieldIds(idProp ?? `select${auto.replace(/[^a-zA-Z0-9_-]/g, '')}`);
  const hasError = error !== undefined && error !== null && error !== false && error !== '';
  const font: FieldValueFont = valueFont ?? (labelStyle === 'official' ? 'typed' : 'sans');
  return (
    <FieldFrame ids={ids} chrome={{ label, number, labelStyle, error, hint, ok, className }}>
      <select
        {...native}
        id={ids.id}
        className={cx('np-field__input np-select__control', controlClassName)}
        data-font={font}
        aria-describedby={idRefs(native['aria-describedby'], hint != null && ids.hintId, hasError && ids.errorId)}
        aria-invalid={hasError ? true : native['aria-invalid']}
      >
        {children}
      </select>
      <Manicule direction="down" size={28} className="np-select__hand" />
    </FieldFrame>
  );
}

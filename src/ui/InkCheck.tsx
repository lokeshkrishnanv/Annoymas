import type { ComponentPropsWithRef, ReactNode } from 'react';
import { polar } from '../art/geometry';
import { cx } from './cx';

/*
 * InkCheckbox and InkRadio (spec 7.9): 22 px ink boxes drawn in 2 px cocoa around a real, focusable native
 * input. Checked, the box gets a red hand-drawn X with a 120 ms stamp pop; the radio fills with a red
 * spiral scribble (not a dot). Reduced motion: no pop, the scribble appears at once.
 */

export type InkLabelFont = 'typed' | 'sans' | 'hand';

interface InkCommon {
  label: ReactNode;
  /** typed: Special Elite 16 px (forms). sans: Franklin. hand: Shantell 18 px. Default typed. */
  labelFont?: InkLabelFont;
  /** Class on the wrapping label. */
  className?: string;
}

export type InkCheckboxProps = InkCommon & Omit<ComponentPropsWithRef<'input'>, 'type' | 'className'>;
export type InkRadioProps = InkCommon & Omit<ComponentPropsWithRef<'input'>, 'type' | 'className'>;

function spiral(): string {
  const turns = 2.4;
  const n = 46;
  let d = '';
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const r = 0.9 + t * 6.3 + Math.sin(i * 1.7) * 0.25;
    const p = polar(14, 14, r, t * turns * 360 + 20);
    d += `${i === 0 ? 'M' : ' L'}${p.x.toFixed(2)} ${p.y.toFixed(2)}`;
  }
  return d;
}

const SPIRAL = spiral();

export function InkCheckbox({ label, labelFont = 'typed', className, ...rest }: InkCheckboxProps) {
  return (
    <label className={cx('np-check', className)} data-kind="checkbox" data-font={labelFont}>
      <input {...rest} type="checkbox" className="np-check__input" />
      <span className="np-check__box" aria-hidden="true">
        <svg className="np-check__mark" viewBox="0 0 28 28" focusable="false">
          <path d="M3.2 4 C 9.6 10.2 15.8 16.6 24.6 24.4" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
          <path d="M24 3.6 C 17.4 9.8 11.2 16.4 3.8 24.6" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
        </svg>
      </span>
      <span className="np-check__label">{label}</span>
    </label>
  );
}

export function InkRadio({ label, labelFont = 'typed', className, ...rest }: InkRadioProps) {
  return (
    <label className={cx('np-check', className)} data-kind="radio" data-font={labelFont}>
      <input {...rest} type="radio" className="np-check__input" />
      <span className="np-check__box" aria-hidden="true">
        <svg className="np-check__mark" viewBox="0 0 28 28" focusable="false">
          <path d={SPIRAL} pathLength={1} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      <span className="np-check__label">{label}</span>
    </label>
  );
}

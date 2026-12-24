import { Control } from '../kit';
import { WISHES_COPY } from '../../data/copy/wishes';
import { PneumaticTubeArt } from '../../art/scenes/letters/LettersArt';
import { useReducedMotionPref } from '../../core/motion';
import { InkStrip, StopwatchChip, TypedLine } from './bits';
import type { InlineLoaderView } from './loader';

/*
 * Loader variant 7, the pneumatic tube (spec 7.10, L05 in 10.12): the envelope wedged in a tube bend,
 * wiggling, over an inline press strip, a typed status line, the stopwatch chip during the hang and a
 * Cancel key that keeps the letter (spec 10.12 escape hatches). Driven entirely by `view`.
 * Owner: room-wishes-office.
 */

export interface TubeLoaderProps {
  view: InlineLoaderView;
  onCancel: () => void;
  title?: string;
}

export function TubeLoader({ view, onCancel, title = WISHES_COPY.loader.title }: TubeLoaderProps) {
  const reduced = useReducedMotionPref();
  const c = WISHES_COPY.loader;
  const blowing = view.phase === 'hang' && view.line === c.hangLines[1];
  return (
    <div className="wl-tube" role="group" aria-label={title} aria-busy={view.phase !== 'complete'} data-phase={view.phase}>
      <p className="wl-tube__kicker">{c.tubePlate}</p>
      <h3 className="wl-tube__title">{title}</h3>
      <div className="wl-tube__art">
        <PneumaticTubeArt wiggle={!reduced && view.phase !== 'complete'} puffing={blowing && !reduced} />
      </div>
      <InkStrip view={view} label="TO THE NORTH POLE" className="wl-tube__strip" />
      <div className="wl-tube__status">
        <TypedLine text={view.line} className="wl-tube__line" />
        {view.phase === 'hang' ? <StopwatchChip ms={view.hangElapsedMs} format={c.stopwatch} /> : null}
      </div>
      <span className="sr-only" role="status">
        {view.phase === 'hang' ? `99 percent. ${view.line}` : view.line}
      </span>
      <div className="wl-tube__cancel">
        <Control trollKey="wishes:tube-cancel" kind="secondary" variant="key" label={c.cancelLabel} safe action={onCancel} look={{ size: 'sm' }}>
          {c.cancel}
        </Control>
      </div>
    </div>
  );
}

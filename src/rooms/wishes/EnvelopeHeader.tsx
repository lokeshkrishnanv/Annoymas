import type { ReactNode } from 'react';
import { WISHES_COPY } from '../../data/copy/wishes';
import { AirmailBorder } from '../../art/scenes/letters/LettersArt';
import { HeaderPostage } from '../../art/scenes/letters/Postage';
import { PencilArrow, PencilNote } from './bits';

/*
 * The giant envelope front that heads Chapter II (spec 3.4, 8.2): snow stock with grain, the 10 px
 * airmail border, a perforated Rudolph stamp with its circular postmark, the address in Pinyon and
 * Tinsel's red-pencil margin note. The address is the page heading.
 * Owner: room-wishes-office.
 */

export interface EnvelopeHeaderProps {
  /** Extra content laid over the envelope (e.g. a proof mark). */
  children?: ReactNode;
  className?: string;
}

export function EnvelopeHeader({ children, className }: EnvelopeHeaderProps) {
  const c = WISHES_COPY;
  return (
    <header className={`wl-envelope${className ? ` ${className}` : ''}`} data-elf-perch="wishes-envelope">
      <AirmailBorder />
      <div className="wl-envelope__return" data-proof-slot="1">
        <span className="wl-envelope__chapter">{c.chapter}</span>
        <span className="wl-envelope__from">{c.returnAddress.line3}</span>
      </div>
      <span className="wl-envelope__paravion" aria-hidden="true">
        {c.airmail}
      </span>
      <div className="wl-envelope__addressblock" data-proof-slot="2">
        <h1 className="wl-envelope__address">
          <span className="sr-only">{c.pageTitle}. </span>
          <span className="wl-envelope__line1">{c.address.line1}</span>{' '}
          <span className="wl-envelope__line2">{c.address.line2}</span>
        </h1>
        <span className="wl-envelope__note">
          <PencilArrow className="wl-envelope__arrow" width={46} height={34} d="M42 30 C34 28 22 22 10 8 M10 8 L11 18 M10 8 L19 10" />
          <PencilNote rotate={-4} size={20} write={false}>
            {c.addressNote}
          </PencilNote>
        </span>
      </div>
      <div className="wl-envelope__postage" data-chaos-coverable="">
        <HeaderPostage />
      </div>
      {children}
    </header>
  );
}

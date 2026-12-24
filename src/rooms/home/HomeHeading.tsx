import { HOME_HEADING } from '../../data/copy/home';

/*
 * Home heading (spec 3.4): lettering painted on the backdrop. display-xl Fell italic, snow on pine, with a
 * red-plate misregistration shadow. Tinsel's annotation "probably." in Shantell 700 Pencil, rotated -7deg,
 * with a hand-drawn arrow up to the comma. The whole line is one accessible heading.
 */
export function HomeHeading({ id = 'hm-title', className }: { id?: string; className?: string }) {
  return (
    <h1 id={id} className={className ? `hm-heading ${className}` : 'hm-heading'} data-proof-slot="1">
      <span className="hm-heading__line">{HOME_HEADING.lines[0]} </span>
      <span className="hm-heading__line">{HOME_HEADING.lines[1]} </span>
      <span className="hm-heading__anno">
        <svg className="hm-heading__arrow" viewBox="0 0 40 34" aria-hidden="true" focusable="false">
          <path d="M36 30 C27 26 17 18 11 5 M11 5 L4 14 M11 5 L19 10" fill="none" stroke="#E07A68" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        {HOME_HEADING.annotation}
      </span>
    </h1>
  );
}

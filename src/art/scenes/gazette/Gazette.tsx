import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Control } from '../../../rooms/kit';
import { BARE_CONTROL } from '../stage/bare';
import { ProofCorrection } from '../../../ui/ProofCorrection';
import { GAZETTE_COPY, type BriefId } from '../../../data/copy/home';
import { Countdown, type CountdownMode } from './Countdown';
import { Woodcut } from './Woodcut';

/*
 * The North Pole Gazette (spec 8.1): an ivory front page. Masthead between thick-thin rules, dateline,
 * three justified columns on desktop (hyphens auto) and one on mobile, the lead story with its woodcut,
 * five briefs that are decor Controls (a click earns a sarcastic tape, the engine's job) and the boxed
 * countdown advert. Troll states arrive as props; everything is finite and reversible.
 */

export interface GazetteProps {
  countdownMode?: CountdownMode;
  countdownNow?: () => Date;
  /** Added to the cookies counter (pass -3 for the once-per-visit backwards count). */
  cookiesOffset?: number;
  visitorClicks?: number;
  /** The lead headline is red-pencil corrected (ELVES ON STRIKE, "STRIKE" struck, A TEA BREAK). */
  correction?: boolean;
  reduced?: boolean;
  onBriefClick?: (id: BriefId) => void;
  onCountdownHover?: () => void;
}

const fmt = (n: number) => n.toLocaleString('en-GB');

/** Rolls to a new value one unit per 140 ms (so -3 is seen going backwards). */
function useRolling(target: number, reduced: boolean) {
  const [v, setV] = useState(target);
  const cur = useRef(target);
  useEffect(() => {
    if (reduced) {
      cur.current = target;
      setV(target);
      return;
    }
    const id = window.setInterval(() => {
      if (cur.current === target) {
        window.clearInterval(id);
        return;
      }
      cur.current += cur.current < target ? 1 : -1;
      setV(cur.current);
    }, 220);
    return () => window.clearInterval(id);
  }, [target, reduced]);
  return v;
}

function Brief({ id, text, onClick, children }: { id: BriefId; text: string; onClick?: (id: BriefId) => void; children: ReactNode }) {
  return (
    <div className="hm-brief" data-chaos-coverable="">
      <Control
        trollKey={`home:brief:${id}`}
        kind="decor"
        variant="link"
        label={GAZETTE_COPY.briefLabel(text)}
        look={{ bare: true }}
        className="hm-brief__btn"
        style={BARE_CONTROL}
        action={() => onClick?.(id)}
      >
        {children}
      </Control>
    </div>
  );
}

export function Gazette({
  countdownMode = 'live',
  countdownNow,
  cookiesOffset = 0,
  visitorClicks = 41,
  correction = false,
  reduced = false,
  onBriefClick,
  onCountdownHover,
}: GazetteProps) {
  const G = GAZETTE_COPY;
  const baked = useRolling(G.cookiesBaked + cookiesOffset, reduced);
  const [lead, setLead] = useState(correction);
  useEffect(() => setLead(correction), [correction]);

  return (
    <section className="hm-gazette" aria-labelledby="hm-gazette-title">
      <div className="hm-paper">
        <header className="hm-mast">
          <div className="hm-mast__ears" aria-hidden="true">
            <span>{G.ears[0]}</span>
            <span className="hm-mast__star">&#10022;</span>
            <span>{G.ears[1]}</span>
          </div>
          <h2 id="hm-gazette-title" className="hm-mast__title" data-proof-slot="7">
            {G.masthead}
          </h2>
          <p className="hm-mast__dateline">
            <span>{G.dateline[0]}</span>
            <span aria-hidden="true">&#183;</span>
            <span>{G.dateline[1]}</span>
            <span aria-hidden="true">&#183;</span>
            <span>{G.dateline[2]}</span>
          </p>
        </header>

        <div className="hm-cols">
          <article className="hm-lead">
            <h3 className="hm-lead__head">
              <span className="hm-lead__words">
                {G.lead.headline}
                <ProofCorrection from={G.lead.correction.struck} to={G.lead.correction.written} show={lead} tone="light" size={17} />
              </span>
            </h3>
            <p className="hm-lead__deck">{G.lead.deck}</p>
            <figure className="hm-lead__fig">
              <Woodcut className="hm-lead__cut" />
              <figcaption>{G.lead.caption}</figcaption>
            </figure>
            {G.lead.body.map((p, i) => (
              <p key={i} className={`hm-lead__p${i === 0 ? ' hm-lead__p--first' : ''}`}>
                {p}
              </p>
            ))}
          </article>

          <aside className="hm-briefs" aria-label="News in brief">
            <Brief id="reindeer" text={`${G.briefs.reindeer.head} ${G.briefs.reindeer.body}`} onClick={onBriefClick}>
              <b>{G.briefs.reindeer.head}</b> <span>{G.briefs.reindeer.body}</span>
            </Brief>
            <Brief id="cookies" text={`${G.briefs.cookies.head} ${fmt(baked)}. ${G.briefs.cookies.body} ${fmt(G.cookiesBaked)}.`} onClick={onBriefClick}>
              <b>
                {G.briefs.cookies.head} <span className="hm-brief__num">{fmt(baked)}.</span>
              </b>{' '}
              <span>
                {G.briefs.cookies.body} {fmt(G.cookiesBaked)}.
              </span>
            </Brief>
            <Brief id="presents" text={`${G.briefs.presents.head} ${G.briefs.presents.body}`} onClick={onBriefClick}>
              <b>{G.briefs.presents.head}</b> <span>{G.briefs.presents.body}</span>
            </Brief>
            <Brief id="weather" text={`${G.briefs.weather.head} ${G.briefs.weather.body}`} onClick={onBriefClick}>
              <b>{G.briefs.weather.head}</b> <span>{G.briefs.weather.body}</span>
            </Brief>
            <Brief id="visitor" text={`${G.briefs.visitor.head.replace('{n}', fmt(visitorClicks))} ${G.briefs.visitor.body}`} onClick={onBriefClick}>
              <b>{G.briefs.visitor.head.replace('{n}', fmt(visitorClicks))}</b> <span>{G.briefs.visitor.body}</span>
            </Brief>
          </aside>

          <div className="hm-advert">
            <Countdown mode={countdownMode} now={countdownNow} reduced={reduced} onHover={onCountdownHover} />
          </div>
        </div>
      </div>
    </section>
  );
}

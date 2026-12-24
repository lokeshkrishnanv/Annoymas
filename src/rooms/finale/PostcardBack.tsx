import { PostageStamp, Postmark } from '../../art/props/Seals';
import { FINALE_COPY, postmarkDate } from '../../data/copy/finale';

/*
 * The message side of the postcard (spec 8.9, critic #45).
 * Wide: message left, a vertical rule, stamp + postmark + ruled address right.
 * Narrow (portrait, about 2:3): stamp and postmark top right, then the message, then the address.
 * The nickname is always set in Pinyon (Santa's pen), never inside Fell, so accented names render.
 */

export interface FinaleStats {
  /** Popups survived (shown and dismissed) this session. */
  popups: number;
  /** Peak rage this session, 0 to 100. */
  peakRage: number;
  gamesWon: number;
  gamesTotal: number;
}

export interface PostcardBackProps {
  nickname: string;
  stats: FinaleStats;
  date: Date;
  layout: 'wide' | 'narrow';
}

export function PostcardBack({ nickname, stats, date, layout }: PostcardBackProps) {
  const c = FINALE_COPY.back;
  const name = nickname.trim().slice(0, 24) || 'Survivor';
  const when = postmarkDate(date);
  const stamp = (
    <div className="rcf-back__post" aria-hidden="true">
      <span className="rcf-back__place">Place stamp here</span>
      <span className="rcf-back__stamp">
        <PostageStamp portrait="rudolph" value={c.stampValue} label={c.stampCountry} colour="red" size="100%" />
      </span>
      <span className="rcf-back__pm">
        <Postmark text={`${c.postmarkTown} · ${when} ·`} centre={/^\d/.test(when) ? `${when.slice(0, 6)}\n${when.slice(7)}` : when} waves={5} rotate={-6} size="100%" />
      </span>
    </div>
  );
  return (
    <div className="rcf-back" data-layout={layout}>
      <header className="rcf-back__head">
        <span className="rcf-back__kind">Post Card</span>
        <span className="rcf-back__press">The North Pole Press · Correspondence on this side</span>
      </header>
      <div className="rcf-back__body">
        {layout === 'narrow' ? stamp : null}
        <div className="rcf-back__msg">
          <p className="rcf-back__dear">
            <span className="rcf-back__fell">{c.salutation}</span> <span className="rcf-back__nick">{name}</span>
            <span className="rcf-back__fell">,</span>
          </p>
          {c.message.map((p) => (
            <p key={p} className="rcf-back__p">
              {p}
            </p>
          ))}
          <p className="rcf-back__sig">{c.signature}</p>
          <p className="rcf-back__cosign hand">{c.cosign}</p>
          <p className="rcf-back__ps hand">{c.ps(stats.popups, Math.round(stats.peakRage), stats.gamesWon, stats.gamesTotal)}</p>
        </div>
        <div className="rcf-back__rule" aria-hidden="true" />
        <div className="rcf-back__addr">
          {layout === 'wide' ? stamp : null}
          <ul className="rcf-back__lines" aria-label="Address">
            <li>
              <span className="rcf-back__to">{c.addressTo}</span> <span className="rcf-back__nick">{name}</span>
            </li>
            {c.address.map((l) => (
              <li key={l}>{l}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

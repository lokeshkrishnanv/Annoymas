import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { Control } from '../kit';
import { NAME_MAX, OFFICE_COPY, type NiceAnswer } from '../../data/copy/office';
import { SantaPortrait, type SantaLook } from '../../art/characters/Santa';
import { BrassScrew } from '../../art/props/Hardware';
import { BankerLamp, IntercomArt, LedgerArt, MantelClock, StampCarouselArt, TrayArt } from '../../art/scenes/study/StudyArt';
import { UnderlineField, InkRadio, ProofCorrection } from '../../ui';
import { isReducedMotion } from '../../core/motion';
import { Impression, PencilNote } from '../wishes/bits';
import type { InlineLoaderPlan, InlineLoaderView } from '../wishes/loader';
import { Certificate, ReadingLoader, ReindeerTest } from './OfficeParts';
import type { OfficeServices } from './services';

/*
 * Chapter V · Santa's Office (spec 8.5). A standalone view: every engine effect goes through `services`,
 * every troll visual the engine drives arrives as a prop, and the flow (form, Santa reading, reindeer
 * test, certificate) is a local step machine. The visitor's text is never altered.
 * Owner: room-wishes-office.
 */

export type OfficeStage = 'form' | 'reading' | 'captcha' | 'certificate';

export interface OfficeViewProps {
  services: OfficeServices;
  /** Prefill for field 1: the nickname (CRITIC #16). */
  defaultName?: string;

  /* Troll states, engine-driven and level-triggered: true shows the state, false restores it. */
  /** The door plate is proof-corrected to "S. CLAUSE (terms apply)" (entry script +3.0 s, for 2 s). */
  plateFixed?: boolean;
  /** The banker's lamp flickers 3 times (entry script +6.0 s). Reduced motion: one dim. */
  lampFlicker?: boolean;
  /** The stamp carousel stamps VOID across the form; when this turns false the red pencil "Just kidding." follows once. */
  stampVoid?: boolean;
  /** The picky validation message is showing on the cookies field (OF2); the view also runs this itself on the first submit. */
  pickyShown?: boolean;
  /** The FRAME IT button is covered (P12). The button is always marked data-chaos-coverable. */
  frameCovered?: boolean;

  /* Gallery and QA hooks. */
  /** Starts at this stage without running the flow. */
  initialStage?: OfficeStage;
  /** Paints this Santa-reading frame (no flow runs). */
  loaderPreview?: InlineLoaderView | null;
  /** Percentage the certificate starts at. */
  startNice?: number;
  /** Fires when the local step machine changes stage. */
  onStageChange?: (stage: OfficeStage) => void;
}

const PLAN: InlineLoaderPlan = {
  id: 'L03',
  surface: 'inline',
  title: OFFICE_COPY.loader.title,
  climbLines: OFFICE_COPY.loader.climbLines,
  hangLines: OFFICE_COPY.loader.hangLines,
  resultLine: OFFICE_COPY.loader.resultLine,
};

interface Errors {
  name?: string;
  cookies?: string;
  nice?: string;
}

export function OfficeView({
  services,
  defaultName = '',
  plateFixed,
  lampFlicker,
  stampVoid,
  pickyShown,
  frameCovered,
  initialStage = 'form',
  loaderPreview,
  startNice = OFFICE_COPY.certificate.startNice,
  onStageChange,
}: OfficeViewProps) {
  const c = OFFICE_COPY;
  const f = c.form.fields;
  const uid = useId();
  const alive = useRef(true);
  const timers = useRef(new Set<number>());
  const portraitRef = useRef<HTMLDivElement | null>(null);

  const [stage, setStageRaw] = useState<OfficeStage>(initialStage);
  const [name, setName] = useState(defaultName);
  const [cookies, setCookies] = useState('');
  const [late, setLate] = useState('');
  const [nice, setNice] = useState<NiceAnswer | ''>('');
  const [errors, setErrors] = useState<Errors>({});
  const [pickyDone, setPickyDone] = useState(false);
  const [picky, setPicky] = useState(false);
  const [focused, setFocused] = useState<string | null>(null);
  const [lateOff, setLateOff] = useState(false);
  const [telegramSent, setTelegramSent] = useState(false);
  const [view, setView] = useState<InlineLoaderView | null>(null);
  const [look, setLook] = useState<SantaLook>({ x: 0, y: 0 });
  const [niceNow, setNiceNow] = useState(startNice);
  const [framed, setFramed] = useState(false);
  const [certNote, setCertNote] = useState<string | null>(null);
  const [voidShown, setVoidShown] = useState(false);
  const [kidding, setKidding] = useState(false);
  const [dim, setDim] = useState(false);
  const [carouselRan, setCarouselRan] = useState(false);

  const setStage = useCallback(
    (s: OfficeStage) => {
      setStageRaw(s);
      onStageChange?.(s);
    },
    [onStageChange],
  );
  const later = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timers.current.delete(id);
      if (alive.current) fn();
    }, ms);
    timers.current.add(id);
  }, []);
  useEffect(() => {
    alive.current = true;
    const t = timers.current;
    return () => {
      alive.current = false;
      t.forEach((id) => window.clearTimeout(id));
      t.clear();
    };
  }, []);

  /* The portrait's pupils follow the cursor (spec 8.5). */
  useEffect(() => {
    if (isReducedMotion()) return;
    let raf = 0;
    const onMove = (e: PointerEvent) => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const el = portraitRef.current;
        if (!el) return;
        const r = el.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) / Math.max(240, window.innerWidth / 2);
        const dy = (e.clientY - (r.top + r.height * 0.38)) / Math.max(240, window.innerHeight / 2);
        setLook({ x: Math.max(-1, Math.min(1, dx)), y: Math.max(-1, Math.min(1, dy)) });
      });
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  /* Lamp flicker: three dips, or one dim in reduced motion. */
  useEffect(() => {
    if (!lampFlicker) {
      setDim(false);
      return;
    }
    if (isReducedMotion()) {
      setDim(true);
      return;
    }
    const ids = [0, 1, 2].flatMap((i) => [window.setTimeout(() => setDim(true), i * 420), window.setTimeout(() => setDim(false), i * 420 + 170)]);
    return () => ids.forEach((id) => window.clearTimeout(id));
  }, [lampFlicker]);

  /* The stamp carousel: VOID while the prop is true, then the red pencil "Just kidding." once. */
  const wasVoid = useRef(false);
  useEffect(() => {
    if (stampVoid) {
      wasVoid.current = true;
      setVoidShown(true);
      setKidding(false);
      return;
    }
    setVoidShown(false);
    if (wasVoid.current) {
      wasVoid.current = false;
      setKidding(true);
      const id = window.setTimeout(() => setKidding(false), 4200);
      return () => window.clearTimeout(id);
    }
  }, [stampVoid]);
  const runCarousel = () => {
    if (carouselRan || stampVoid) return;
    setCarouselRan(true);
    services.sound('clack');
    setVoidShown(true);
    later(() => {
      setVoidShown(false);
      setKidding(true);
      later(() => setKidding(false), 4200);
    }, 1200);
  };

  const onFormFocus = (key: string) => {
    setFocused(key);
    if (!telegramSent) {
      setTelegramSent(true);
      services.telegram(c.intercomTelegram);
    }
    if (key === 'late' && !lateOff && !late) {
      setLateOff(true);
      services.sound('tick');
      later(() => setLateOff(false), 3000);
    }
  };

  const submit = async () => {
    const e: Errors = {};
    if (!name.trim()) e.name = c.form.required;
    if (!cookies.trim()) e.cookies = c.form.required;
    else if (!/^\d+$/.test(cookies.trim())) e.cookies = c.form.notANumber;
    if (!nice) e.nice = c.form.required;
    setErrors(e);
    if (Object.keys(e).length) {
      services.sound('scratch');
      return;
    }
    if (!pickyDone) {
      setPickyDone(true);
      setPicky(true);
      setCookies('');
      services.mark('OF2');
      services.rage(1, 'Santa doesn’t believe you');
      services.elf('He is right to doubt you.', 'smug');
      return;
    }
    setPicky(false);
    services.mark('OF3');
    setStage('reading');
    setView({ value: 0, phase: 'climb', line: '', hangElapsedMs: 0, twitch: false });
    const outcome = await services.runLoader(PLAN, (v) => {
      if (alive.current) setView(v);
    });
    if (!alive.current) return;
    if (outcome === 'cancelled') {
      setView(null);
      setStage('form');
      return;
    }
    setView(null);
    setStage('captcha');
    services.mark('OF-captcha');
  };

  const cancelReading = () => {
    services.cancelLoader();
  };

  const issue = () => {
    const shown = [...name.trim()].slice(0, NAME_MAX).join('') || c.certificate.defaultName;
    setStage('certificate');
    services.mark('OF5');
    services.sound('thunk');
    services.unlock('certified-nice-ish');
    services.saveCertificate({ name: shown, nice: niceNow, at: Date.now() });
    services.justFinished({ body: c.afterLetter.body, actions: c.afterLetter.actions });
  };

  const appeal = () => {
    setNiceNow((n) => {
      if (n >= 99) {
        setCertNote(c.certificate.appealMax);
        return 99;
      }
      setCertNote(c.certificate.appealUp(n + 1));
      return n + 1;
    });
    services.sound('clunk');
  };

  const showPicky = picky || pickyShown;
  const placeholderFor = (key: 'name' | 'late') => (focused === key ? f[key === 'late' ? 'procrastinated' : 'name'].focusPlaceholder : f[key === 'late' ? 'procrastinated' : 'name'].placeholder);
  const lateLabelId = `${uid}-late`;

  const preview = loaderPreview ?? null;

  return (
    <div className="of-root" data-stage={stage} data-lamp={dim ? 'dim' : 'lit'}>
      <div className="of-wall">
        <header className="of-header">
          <div className="of-plate" data-fixed={plateFixed ? 'true' : undefined} data-elf-perch="office-plate">
            <span className="of-plate__screw of-plate__screw--tl"><BrassScrew size={14} seed="p1" /></span>
            <span className="of-plate__screw of-plate__screw--tr"><BrassScrew size={14} seed="p2" /></span>
            <span className="of-plate__screw of-plate__screw--bl"><BrassScrew size={14} seed="p3" /></span>
            <span className="of-plate__screw of-plate__screw--br"><BrassScrew size={14} seed="p4" /></span>
            <p className="of-plate__name">
              <ProofCorrection from={c.plate.name.toUpperCase()} to={`${c.plateFix.name} ${c.plateFix.note}`} show={!!plateFixed} tone="light" inline size={17} align="centre" />
              <span className="sr-only">{c.plate.name}</span>
            </p>
            <p className="of-plate__role">{c.plate.role}</p>
            <p className="of-plate__knock">{c.plate.knock}</p>
          </div>
          <h2 className="of-title">{c.title}</h2>
          <p className="of-subtitle">{c.subtitle}</p>
        </header>

        <div className="of-wallart">
          <div className="of-portrait" ref={portraitRef}>
            <SantaPortrait size={250} look={look} expression="weary" title={c.portraitLabel} />
          </div>
          <div className="of-window" role="img" aria-label={c.windowLabel}>
            <div className="of-window__pane">
              {Array.from({ length: 16 }, (_, i) => (
                <span key={i} className="of-flake" style={{ left: `${(i * 37) % 92}%`, animationDelay: `${-(i * 0.9) % 9}s`, animationDuration: `${7 + (i % 5)}s`, ['--w' as string]: `${5 + (i % 3) * 2}px` }} />
              ))}
              <span className="of-window__bar of-window__bar--v" />
              <span className="of-window__bar of-window__bar--h" />
              <span className="of-window__sill" />
            </div>
          </div>
          <div className="of-clock">
            <MantelClock size={104} title={c.clockLabel} />
          </div>
          <div className="of-hours" role="note" tabIndex={0} aria-label={`${c.hours.head}: ${c.hours.open}. ${c.hours.openLine}`}>
            <span className="of-hours__chain" aria-hidden="true" />
            <span className="of-hours__card">
              <span className="of-hours__head">{c.hours.head}</span>
              <span className="of-hours__flip" aria-hidden="true">
                <span className="of-hours__face of-hours__face--open">{c.hours.open}</span>
                <span className="of-hours__face of-hours__face--closed">{c.hours.closed}</span>
              </span>
              <span className="of-hours__sub of-hours__sub--open">{c.hours.openLine}</span>
              <span className="of-hours__sub of-hours__sub--closed">{c.hours.closedLine}</span>
            </span>
          </div>
        </div>
      </div>

      <div className="of-desk">
        <div className="of-lamp" aria-hidden="true">
          <BankerLamp lit={!dim} size={150} />
          <span className="of-lamp__cone" />
        </div>
        <div className="of-carousel" onClick={runCarousel} aria-hidden="true" data-proof-slot="5">
          <StampCarouselArt size={140} spinning={voidShown} />
        </div>

        <div className="of-main">
          {stage === 'form' ? (
            <form
              className="of-form"
              noValidate
              onSubmit={(ev) => ev.preventDefault()}
              aria-labelledby={`${uid}-ft`}
              data-void={voidShown ? 'true' : undefined}
              data-proof-slot="3"
            >
              <header className="of-form__head">
                <span className="of-form__no">{c.form.number}</span>
                <span className="of-form__agency">{c.form.agency}</span>
              </header>
              <h3 className="of-form__title" id={`${uid}-ft`}>{c.form.title}</h3>

              <div className="of-santanote">
                <span className="of-santanote__letterhead">{c.santaNote.letterhead}</span>
                <p>{c.santaNote.body}</p>
                <span className="of-santanote__sig">{c.santaNote.signature}</span>
              </div>

              <div className="of-fields">
                <UnderlineField
                  label={f.name.label}
                  number={f.name.no}
                  labelStyle="official"
                  value={name}
                  maxLength={NAME_MAX}
                  autoComplete="off"
                  placeholder={placeholderFor('name')}
                  error={errors.name}
                  onChange={(e) => setName(e.target.value)}
                  onFocus={() => onFormFocus('name')}
                  onBlur={() => setFocused(null)}
                />
                <UnderlineField
                  label={f.cookies.label}
                  number={f.cookies.no}
                  labelStyle="official"
                  inputMode="numeric"
                  value={cookies}
                  placeholder={f.cookies.placeholder}
                  autoComplete="off"
                  error={errors.cookies ?? (showPicky ? c.form.picky : undefined)}
                  onChange={(e) => {
                    setCookies(e.target.value);
                    setPicky(false);
                  }}
                  onFocus={() => onFormFocus('cookies')}
                />
                <div className="of-late" id={lateLabelId} data-off={lateOff ? 'true' : undefined}>
                  <UnderlineField
                    label={f.procrastinated.label}
                    number={f.procrastinated.no}
                    labelStyle="official"
                    inputMode="numeric"
                    value={lateOff ? '' : late}
                    readOnly={lateOff}
                    aria-disabled={lateOff || undefined}
                    autoComplete="off"
                    placeholder={lateOff ? f.procrastinated.later : placeholderFor('late')}
                    onChange={(e) => setLate(e.target.value)}
                    onFocus={() => onFormFocus('late')}
                    onBlur={() => setFocused(null)}
                  />
                </div>
                <fieldset className="of-nice" aria-describedby={errors.nice ? `${uid}-nerr` : undefined}>
                  <legend className="of-nice__legend">
                    <span className="of-nice__no">({f.nice.no})</span> {f.nice.label}
                  </legend>
                  <div className="of-nice__options">
                    {f.nice.options.map((o) => (
                      <InkRadio
                        key={o.value}
                        name={`${uid}-nice`}
                        value={o.value}
                        label={o.label}
                        checked={nice === o.value}
                        onChange={() => {
                          setNice(o.value);
                          setErrors((x) => ({ ...x, nice: undefined }));
                        }}
                        onFocus={() => onFormFocus('nice')}
                      />
                    ))}
                  </div>
                  {errors.nice ? (
                    <p className="of-nice__err" id={`${uid}-nerr`} role="alert">
                      {errors.nice}
                    </p>
                  ) : null}
                </fieldset>
              </div>

              <div className="of-officeuse" aria-hidden="true">
                <span>{c.form.officeUse}</span>
                <span className="of-officeuse__box">{c.form.officeUseNote}</span>
              </div>

              <div className="of-safety" data-chaos-slot="safety" data-dodge-bounds>
                <Control
                  trollKey="office:submit"
                  kind="submit"
                  essential
                  variant="ticket"
                  label={c.form.submitLabel}
                  look={{ variant: 'red', size: 'lg' }}
                  action={submit}
                  attrs={{ 'data-proof-slot': 4 }}
                >
                  {c.form.submit}
                </Control>
                {Object.keys(errors).length ? (
                  <p className="of-form__missing" role="alert">
                    {c.form.missingLead}{' '}
                    {(['name', 'cookies', 'nice'] as const)
                      .filter((k) => errors[k])
                      .map((k) => c.form.missingNames[k])
                      .join(', ')}
                    .
                  </p>
                ) : null}
              </div>

              {voidShown ? (
                <div className="of-form__void" aria-hidden="true">
                  <Impression lines={[c.voidStamp]} ink="red" rotate={-14} size={120} slam />
                </div>
              ) : null}
              {kidding ? (
                <div className="of-form__kidding" aria-hidden="true">
                  <PencilNote rotate={-6} size={26}>{c.justKidding}</PencilNote>
                </div>
              ) : null}
            </form>
          ) : null}

          {stage === 'reading' ? <ReadingLoader view={preview ?? view ?? { value: 0, phase: 'climb', line: '', hangElapsedMs: 0, twitch: false }} onCancel={cancelReading} /> : null}
          {stage === 'captcha' ? <ReindeerTest onPass={issue} /> : null}
          {stage === 'certificate' ? (
            <Certificate
              name={name.trim()}
              nice={niceNow}
              framed={framed}
              frameCovered={frameCovered}
              note={framed ? c.certificate.framed : certNote}
              onFrame={() => {
                setFramed(true);
                services.sound('thunk');
              }}
              onAppeal={appeal}
              onAgain={() => {
                setFramed(false);
                setCertNote(null);
                setNiceNow(startNice);
                setPickyDone(false);
                setStage('form');
              }}
            />
          ) : null}
        </div>

        <aside className="of-side" aria-label="The desk">
          <div className="of-tray of-tray--in"><TrayArt kind="in" size={190} /></div>
          <div className="of-tray of-tray--out"><TrayArt kind="out" size={190} /></div>
          <div className="of-ledger"><LedgerArt size={190} /></div>
          <div className="of-intercom" data-ringing={telegramSent ? 'true' : undefined}>
            <IntercomArt size={96} ringing={telegramSent} />
            <span className="of-intercom__label">{c.intercomLabel}</span>
          </div>
        </aside>
      </div>
    </div>
  );
}

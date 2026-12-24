import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { Die, EngraverLever, NotaryStampArt } from '../../art/scenes/records/RecordsArt';
import { useReducedMotionPref } from '../../core/motion';
import { formatScore, RECORDS_COPY } from '../../data/copy/records';
import { MuseumLabel, Odometer, ProofCorrection, UnderlineField } from '../../ui';
import { Control } from '../kit';
import type { RecordsServices, RunStats } from './services';

/*
 * The nameplate engraver (spec 8.7): a brass machine with an order slip (nickname field + dice),
 * a side lever (ENGRAVE), a lacquered display plate, six brass odometers, the formula line, and
 * SAVE MY RUN (Control 'leaderboard:save', primary essential) followed by the notary stamp
 * (press and hold 1 s, keyboard: hold Space or Enter).
 * The plate always engraves a transposition typo first and Tinsel corrects it with a proof mark.
 * The nickname input is never altered by any of this.
 */

export const NICK_MAX = 24;

export type SaveStage = 'idle' | 'notary' | 'stamping' | 'saving' | 'saved';
type PlatePhase = 'blank' | 'engraving' | 'typo' | 'corrected';

/** Swap two adjacent letters in the longest word ("THE LAST CLICKER" becomes "THE LAST CLIKCER"). */
export function engraveTypo(name: string): { typo: string; word: number } {
  const words = name.toUpperCase().split(' ');
  let best = -1;
  words.forEach((w, i) => {
    if (/^\p{L}{4,}$/u.test(w) && (best < 0 || w.length > words[best].length)) best = i;
  });
  if (best < 0) {
    const i = words.findIndex((w) => w.length > 0);
    if (i < 0) return { typo: '', word: -1 };
    const w = words[i];
    const t = [...words];
    t[i] = w + w.slice(-1);
    return { typo: t.join(' '), word: i };
  }
  const w = [...words[best]];
  const at = w.length >= 5 && w[3] !== w[4] ? 3 : w[1] !== w[2] ? 1 : 2;
  [w[at], w[at + 1]] = [w[at + 1], w[at]];
  const t = [...words];
  t[best] = w.join('');
  return { typo: t.join(' '), word: best };
}

const HOLD_MS = 1000;

export interface NameplateEngraverProps {
  nickname: string;
  run: RunStats;
  score: number;
  services: RecordsServices;
  /** Force the "The dice is tired." chip (engine or gallery). */
  diceTired: boolean;
  /** Entry script +6 s: a museum label on the formula line. null hides it. */
  formulaLabel?: string | null;
  /** Rank the run would take if saved now (1-based), for runSaved(). */
  rankIfSaved: number;
  onSaved: (entryId: string) => void;
}

export function NameplateEngraver({ nickname, run, score, services, diceTired, formulaLabel, rankIfSaved, onSaved }: NameplateEngraverProps) {
  const c = RECORDS_COPY.engraver;
  const reduced = useReducedMotionPref();
  const [draft, setDraft] = useState(nickname.slice(0, NICK_MAX));
  const lastProp = useRef(nickname);
  useEffect(() => {
    if (nickname !== lastProp.current) {
      lastProp.current = nickname;
      setDraft(nickname.slice(0, NICK_MAX));
    }
  }, [nickname]);

  /* ---------------- dice */
  const [tiredChip, setTiredChip] = useState(false);
  const [rolling, setRolling] = useState(0);
  useEffect(() => {
    if (!tiredChip) return;
    const t = window.setTimeout(() => setTiredChip(false), 2200);
    return () => window.clearTimeout(t);
  }, [tiredChip]);
  const roll = () => {
    const res = services.rollNickname(draft);
    services.sfx('dice');
    setRolling((n) => n + 1);
    const name = res.name.slice(0, NICK_MAX);
    setDraft(name);
    services.setNickname(name);
    if (res.tired) setTiredChip(true);
  };

  /* ---------------- engraving */
  const [plate, setPlate] = useState<{ text: string; phase: PlatePhase }>({ text: '', phase: 'blank' });
  const timers = useRef<number[]>([]);
  const clearTimers = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  };
  useEffect(() => clearTimers, []);
  const engrave = () => {
    const text = draft.trim();
    clearTimers();
    services.sfx('lever');
    if (!text) {
      setPlate({ text: '', phase: 'blank' });
      return;
    }
    setPlate({ text, phase: 'engraving' });
    timers.current.push(
      window.setTimeout(() => {
        services.sfx('engrave');
        setPlate({ text, phase: 'typo' });
      }, reduced ? 0 : 650),
      window.setTimeout(() => {
        services.sfx('pencil');
        setPlate({ text, phase: 'corrected' });
      }, reduced ? 1200 : 2050),
    );
  };

  /* ---------------- save + notary */
  const [stage, setStage] = useState<SaveStage>('idle');
  const [holding, setHolding] = useState(false);
  const holdTimer = useRef(0);
  const notaryRef = useRef<HTMLButtonElement>(null);
  const stageRef = useRef(stage);
  useEffect(() => {
    stageRef.current = stage;
  });
  useEffect(() => {
    if (stage === 'notary') notaryRef.current?.focus({ preventScroll: true });
  }, [stage]);
  useEffect(() => () => window.clearTimeout(holdTimer.current), []);

  const notarised = () => {
    setHolding(false);
    setStage('stamping');
    services.sfx('stamp');
    const draftRun = { ...run, nickname: draft.trim().slice(0, NICK_MAX) || 'Anonymous Elf Fan', score };
    timers.current.push(
      window.setTimeout(() => {
        setStage('saving');
        void services.saveRun(draftRun).then((id) => {
          if (stageRef.current !== 'saving') return;
          setStage('saved');
          onSaved(id);
          services.runSaved(id, rankIfSaved);
        });
      }, reduced ? 0 : 420),
    );
  };
  const startHold = () => {
    if (stageRef.current !== 'notary' || holdTimer.current) return;
    setHolding(true);
    services.sfx('hold');
    holdTimer.current = window.setTimeout(() => {
      holdTimer.current = 0;
      notarised();
    }, HOLD_MS);
  };
  const stopHold = () => {
    if (!holdTimer.current) return;
    window.clearTimeout(holdTimer.current);
    holdTimer.current = 0;
    setHolding(false);
  };
  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      if (!e.repeat) startHold();
    }
  };
  const onKeyUp = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      stopHold();
    }
  };
  const onPointerDown = (e: PointerEvent<HTMLButtonElement>) => {
    e.currentTarget.setPointerCapture?.(e.pointerId);
    startHold();
  };

  const formulaRef = useRef<HTMLParagraphElement>(null);
  const { typo, word } = engraveTypo(plate.text);
  const correct = plate.text.toUpperCase().split(' ');
  const typoWords = typo.split(' ');

  const showChip = tiredChip || diceTired;
  const odos: Array<[keyof typeof c.odometers, number, number]> = [
    ['rage', run.rage, 3],
    ['games', run.games, 2],
    ['achievements', run.achievements, 2],
    ['popups', run.popups, 3],
    ['challenges', run.challenges, 2],
  ];

  return (
    <section className="rcf-engraver" aria-labelledby="rcf-engraver-title">
      <header className="rcf-engraver__maker brass screws">
        <h3 id="rcf-engraver-title" className="rcf-engraver__title brass-engraved">
          {c.title}
        </h3>
        <p className="rcf-engraver__by brass-engraved">{c.maker}</p>
      </header>

      <div className="rcf-engraver__top">
        <div className="rcf-slip paper-aged" data-stamped={stage === 'stamping' || stage === 'saving' || stage === 'saved' ? '' : undefined}>
          <p className="rcf-slip__head">Engraving order No. 0247</p>
          <div className="rcf-slip__field">
            <UnderlineField
              label={c.fieldLabel}
              hint={c.fieldHint}
              labelStyle="storybook"
              valueFont="sans"
              value={draft}
              maxLength={NICK_MAX}
              placeholder={c.placeholder}
              autoComplete="off"
              spellCheck={false}
              onChange={(e) => {
                const v = e.target.value.slice(0, NICK_MAX);
                setDraft(v);
                services.setNickname(v.trim());
              }}
            />
            <div className="rcf-dice" data-rolling={rolling % 2 ? 'a' : 'b'}>
              <Control trollKey="leaderboard:dice" kind="secondary" variant="key" look={{ tone: 'ivory' }} label={c.dice} action={roll}>
                <span className="rcf-dice__face" key={rolling}>
                  <Die size={30} asleep={showChip} />
                </span>
              </Control>
              {showChip ? (
                <span className="rcf-dice__chip hand" role="status">
                  {c.diceTired}
                </span>
              ) : null}
            </div>
          </div>
          {stage === 'stamping' || stage === 'saving' || stage === 'saved' ? (
            <span className="rcf-slip__stamp" aria-hidden="true">
              {c.notarised}
            </span>
          ) : null}
        </div>
        <div className="rcf-lever">
          <EngraverLever className="rcf-lever__art" pulled={plate.phase === 'engraving'} />
          <Control trollKey="leaderboard:engrave" kind="secondary" variant="plate" label={c.engraveLabel} action={engrave}>
            {c.engrave}
          </Control>
        </div>
      </div>

      <div className="rcf-plate brass" data-phase={plate.phase} aria-live="polite">
        <div className="rcf-plate__face">
          {plate.phase === 'blank' ? (
            <span className="rcf-plate__blank">{c.plateBlank}</span>
          ) : plate.phase === 'engraving' ? (
            <span className="rcf-plate__name rcf-plate__name--cutting" aria-label={`Engraving ${plate.text}`}>
              {typo}
            </span>
          ) : (
            <span className="rcf-plate__name" aria-label={`Engraved: ${plate.text}`}>
              {typoWords.map((w, i) => (
                <span key={i} className="rcf-plate__word" aria-hidden="true">
                  {i === word ? <ProofCorrection inline from={w} to={correct[i]} show={plate.phase === 'corrected'} tone="dark" size={18} align="centre" /> : w}
                </span>
              ))}
            </span>
          )}
        </div>
        {plate.phase === 'corrected' ? (
          <span className="rcf-plate__tr hand" aria-hidden="true">
            {c.proofMark}
          </span>
        ) : null}
      </div>

      <div className="rcf-odos" role="group" aria-label="Your run">
        {odos.map(([k, v, d]) => (
          <div key={k} className="rcf-odo">
            <Odometer value={v} digits={d} size={26} frame="brass" label={`${c.odometers[k]}: ${v}`} />
            <span className="rcf-odo__label">{c.odometers[k]}</span>
          </div>
        ))}
        <div className="rcf-odo rcf-odo--score">
          <Odometer value={score} digits={5} size={30} frame="brass" label={`${c.odometers.score}: ${formatScore(score)}`} />
          <span className="rcf-odo__label">{c.odometers.score}</span>
        </div>
      </div>

      <p ref={formulaRef} className="rcf-formula" data-proof-slot="5">
        {c.formula}
      </p>
      <MuseumLabel open={!!formulaLabel} anchor={formulaRef} placement="top" width={220}>
        {formulaLabel}
      </MuseumLabel>

      <div className="rcf-save" data-dodge-bounds="">
        <div className="rcf-save__ticket">
          <Control
            trollKey="leaderboard:save"
            kind="submit"
            essential
            variant="ticket"
            look={{ variant: 'red', size: 'lg' }}
            label={c.saveLabel}
            disabled={stage === 'stamping' || stage === 'saving'}
            action={() => {
              if (stageRef.current === 'idle' || stageRef.current === 'saved') setStage('notary');
            }}
          >
            {c.save}
          </Control>
        </div>
        {stage === 'notary' || stage === 'stamping' || stage === 'saving' ? (
          <div className="rcf-notary" data-stage={stage}>
            <button
              ref={notaryRef}
              type="button"
              className="rcf-notary__btn"
              data-holding={holding ? '' : undefined}
              data-chaos-safe=""
              aria-describedby="rcf-notary-hint"
              disabled={stage !== 'notary'}
              onPointerDown={onPointerDown}
              onPointerUp={stopHold}
              onPointerCancel={stopHold}
              onLostPointerCapture={stopHold}
              onKeyDown={onKeyDown}
              onKeyUp={onKeyUp}
              onBlur={stopHold}
              onContextMenu={(e) => e.preventDefault()}
            >
              <svg className="rcf-notary__ring" viewBox="0 0 100 100" aria-hidden="true" focusable="false">
                <circle cx="50" cy="50" r="44" fill="none" stroke="#E6D6B5" strokeWidth="6" />
                <circle cx="50" cy="50" r="44" fill="none" stroke="#B23A30" strokeWidth="6" pathLength={1} strokeDasharray="1" className="rcf-notary__fuse" />
              </svg>
              <NotaryStampArt className="rcf-notary__art" />
              <span className="rcf-sr">{c.notaryButton}</span>
            </button>
            <div className="rcf-notary__text">
              <p className="rcf-notary__label">{c.notaryButton}</p>
              <p id="rcf-notary-hint" className="rcf-notary__hint">
                {c.notaryHint} <span className="rcf-notary__keys">{c.notaryKeyHint}</span>
              </p>
              {stage === 'notary' ? (
                <button type="button" className="rcf-notary__cancel" data-chaos-safe="" onClick={() => setStage('idle')}>
                  Not now
                </button>
              ) : null}
            </div>
          </div>
        ) : stage === 'saved' ? (
          <p className="rcf-save__done" role="status">
            {c.savedLine}
          </p>
        ) : null}
      </div>
    </section>
  );
}

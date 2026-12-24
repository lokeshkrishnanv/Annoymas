import { animate } from 'animejs';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { PostcardFrontArt } from '../../art/scenes/postcard/PostcardFront';
import { FountainPen, LampPool, TableEnvelope } from '../../art/scenes/postcard/TableArt';
import { useMediaQuery, useReducedMotionPref } from '../../core/motion';
import { FINALE_COPY } from '../../data/copy/finale';
import { Control } from '../kit';
import { GreetingLoader, type GreetingLoaderState } from './GreetingLoader';
import { PostcardBack, type FinaleStats } from './PostcardBack';
import type { FinaleServices } from './services';
import { TableTree } from './TableTree';

/*
 * Epilogue · The Postcard (spec 8.9). A controlled view:
 *   phase 'front'   the picture side and the gold CLAIM ticket (Control 'finale:claim')
 *   phase 'loading' the inline greeting loader (L09) where the ticket was
 *   phase 'back'    the card turns over (rotateY in two halves, 900 ms, a flat shade band sweeping)
 *                   and the Reward Zone controls appear (all safe).
 * Troll states (engine decides when): treeDancing (+3 s), claimJealous (+5 s, V12).
 */

export type FinalePhase = 'front' | 'loading' | 'back';
export type CardFace = 'front' | 'back';

export interface FinaleViewProps {
  phase: FinalePhase;
  /** Required while phase is 'loading'. */
  loader?: GreetingLoaderState | null;
  /** Rendered in Pinyon on the back. Trimmed to 24 characters. */
  nickname: string;
  /** Live stats for the P.S. line. */
  stats: FinaleStats;
  /** Postmark date. Defaults to now. */
  date?: Date;
  services: FinaleServices;
  /** Entry script +3 s: the potted tree dances (spec 5.7; reduced motion: its lights blink). */
  treeDancing?: boolean;
  /** Entry script +5 s, V12 jealous CTA: the claim ticket wiggles and reads PLEASE for 0.8 s. */
  claimJealous?: boolean;
  className?: string;
}

const NARROW_Q = '(max-width: 639.98px)';

function useCardFlip(target: CardFace, onDone: (face: CardFace) => void) {
  const [shown, setShown] = useState<CardFace>(target);
  const [turning, setTurning] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const shadeRef = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotionPref();
  const shownRef = useRef(shown);
  const doneRef = useRef(onDone);
  useEffect(() => {
    doneRef.current = onDone;
  });
  useEffect(() => {
    if (target === shownRef.current) return;
    const card = cardRef.current;
    const shade = shadeRef.current;
    const swap = () => {
      shownRef.current = target;
      setShown(target);
    };
    if (!card) {
      swap();
      doneRef.current(target);
      return;
    }
    let cancelled = false;
    const anims: Array<{ cancel: () => unknown }> = [];
    setTurning(true);
    const finish = () => {
      if (cancelled) return;
      card.style.transform = '';
      card.style.opacity = '';
      if (shade) shade.style.opacity = '0';
      setTurning(false);
      doneRef.current(target);
    };
    if (reduced) {
      anims.push(
        animate(card, {
          opacity: [1, 0],
          duration: 75,
          ease: 'linear',
          onComplete: () => {
            if (cancelled) return;
            swap();
            anims.push(animate(card, { opacity: [0, 1], duration: 75, ease: 'linear', onComplete: finish }));
          },
        }),
      );
    } else {
      if (shade) {
        anims.push(animate(shade, { opacity: [0, 0.18], translateX: ['-120%', '40%'], duration: 450, ease: 'inQuad' }));
      }
      anims.push(
        animate(card, {
          rotateY: [0, 90],
          duration: 450,
          ease: 'inQuad',
          onComplete: () => {
            if (cancelled) return;
            swap();
            if (shade) anims.push(animate(shade, { opacity: [0.18, 0], translateX: ['40%', '220%'], duration: 450, ease: 'outCubic' }));
            anims.push(animate(card, { rotateY: [-90, 0], duration: 450, ease: 'outCubic', onComplete: finish }));
          },
        }),
      );
    }
    return () => {
      cancelled = true;
      anims.forEach((a) => a.cancel());
      card.style.transform = '';
      card.style.opacity = '';
      if (shade) shade.style.opacity = '0';
      if (shownRef.current !== target) {
        shownRef.current = target;
        setShown(target);
      }
      setTurning(false);
    };
  }, [target, reduced]);
  return { shown, turning, cardRef, shadeRef };
}

export function FinaleView({ phase, loader, nickname, stats, date, services, treeDancing = false, claimJealous = false, className }: FinaleViewProps) {
  const narrow = useMediaQuery(NARROW_Q);
  const layout = narrow ? 'narrow' : 'wide';
  const [showFrontAgain, setShowFrontAgain] = useState(false);
  const [revealedOnce, setRevealedOnce] = useState(false);
  const revealedRef = useRef(false);
  const target: CardFace = phase === 'back' && !showFrontAgain ? 'back' : 'front';
  const { shown, turning, cardRef, shadeRef } = useCardFlip(target, (face) => {
    if (face === 'back' && !revealedRef.current) {
      revealedRef.current = true;
      setRevealedOnce(true);
      services.revealed();
    }
  });
  useEffect(() => {
    if (phase !== 'back') {
      setShowFrontAgain(false);
      revealedRef.current = false;
      setRevealedOnce(false);
    }
  }, [phase]);

  const c = FINALE_COPY;
  let actions: ReactNode;
  if (phase === 'loading' && loader) {
    actions = <GreetingLoader state={loader} onCancel={() => services.cancelGreeting()} onPainted99={() => services.loaderPainted99()} />;
  } else if (phase === 'back') {
    actions =
      revealedOnce || !turning ? (
        <div className="rcf-reward" role="group" aria-label="After the greeting">
          <Control
            trollKey="finale:flip"
            kind="secondary"
            variant="tag"
            safe
            label={c.reward.flip}
            action={() => {
              services.sfx('card');
              setShowFrontAgain((v) => !v);
            }}
          />
          <Control trollKey="finale:stage" kind="nav" variant="ticket" look={{ variant: 'forest' }} safe label={c.reward.stageLabel} action={() => services.backToStage()}>
            {c.reward.stage}
          </Control>
          <Control
            trollKey="finale:start-over"
            kind="secondary"
            variant="enamel"
            look={{ colour: 'red', slip: c.reward.startOver }}
            safe
            label={c.reward.startOverLabel}
            action={() => services.startOver()}
          >
            {c.reward.startOver}
          </Control>
        </div>
      ) : null;
  } else {
    actions = (
      <div className={`rcf-claim${claimJealous ? ' is-jealous' : ''}`} data-dodge-bounds="">
        <div className="rcf-claim__ticket">
          <Control
            trollKey="finale:claim"
            kind="cta"
            essential
            variant="ticket"
            look={{ variant: 'gold', size: 'lg' }}
            label={c.claim.label}
            action={() => services.claim()}
          >
            {claimJealous ? c.claim.jealous : c.claim.visible}
          </Control>
        </div>
        <p className="rcf-claim__note" data-proof-slot="6">
          {c.claim.note}
        </p>
      </div>
    );
  }

  return (
    <section className={`rcf-finale${className ? ` ${className}` : ''}`} data-layout={layout} aria-labelledby="rcf-finale-title">
      <header className="rcf-finale__head">
        <p className="rcf-finale__chapter" data-proof-slot="1">
          {c.chapter}
        </p>
        <h1 id="rcf-finale-title" className="rcf-finale__title" data-proof-slot="2">
          {c.title}
        </h1>
        <p className="rcf-finale__sub" data-proof-slot="3">
          {c.subtitle}
        </p>
      </header>

      <div className="rcf-table">
        <LampPool className="rcf-table__pool" />
        <TableEnvelope className="rcf-table__envelope" />
        <FountainPen className="rcf-table__pen" />
        <div className="rcf-table__tree" data-elf-perch="finale-tree">
          <TableTree dancing={treeDancing} />
        </div>
        <div className="rcf-card-stage">
          <div
            ref={cardRef}
            className="rcf-card"
            data-face={shown}
            data-turning={turning ? '' : undefined}
            data-chaos-safe=""
          >
            {shown === 'front' ? (
              <PostcardFrontArt layout={layout} />
            ) : (
              <PostcardBack nickname={nickname} stats={stats} date={date ?? new Date()} layout={layout} />
            )}
            <span ref={shadeRef} className="rcf-card__shade" aria-hidden="true" />
          </div>
        </div>
        <p className="rcf-sr" aria-live="polite">
          {shown === 'back' ? 'The postcard has turned over. A message from Santa is on the back.' : ''}
        </p>
      </div>

      <div className="rcf-finale__actions">{actions}</div>
    </section>
  );
}

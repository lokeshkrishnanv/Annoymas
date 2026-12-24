import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, type Variants } from 'framer-motion';
import { Tinsel, tinselAspect, type TinselMood, type TinselPose } from '../art/characters';
import { useReducedMotionPref } from '../core/motion';
import type { ElfEntrance, ElfExit, ElfView } from '../core/engine/types';
import { chaos, useChaosSelector } from '../ui/chaosLink';
import { cx } from '../ui/cx';
import { Peek } from './Peek';
import { SpeechBalloon } from './SpeechBalloon';

/*
 * Tinsel's dock (spec 5.3 placement, 7.8): a bottom-right perch (never bottom-left, that is the dock's),
 * retreating to a small perch outside the play area while a game is active. Entrances A to D, exits
 * duck, yank and poof, idle, rage faces and the poke ladder are all driven by the engine's ElfView;
 * this component only draws them.
 */

const BUST = 130;
const COMPACT = 56;

function poseFor(mood: TinselMood, telephone: boolean): TinselPose {
  if (telephone) return 'phone';
  switch (mood) {
    case 'wave':
      return 'wave';
    case 'dance':
      return 'body';
    case 'celebrate':
      return 'up';
    case 'point':
      return 'point';
    default:
      return 'bust';
  }
}

const entrance: Record<ElfEntrance, Variants> = {
  A: {
    hidden: { y: '100%', scaleY: 0.92 },
    show: { y: ['100%', '-6%', '0%'], scaleY: [0.92, 1.06, 1], transition: { duration: 0.42, delay: 0.4, times: [0, 0.7, 1] } },
  },
  B: {
    hidden: { y: '-120vh' },
    show: { y: 0, rotate: [0, 6, -4, 2, 0], transition: { y: { type: 'spring', stiffness: 120, damping: 9 }, rotate: { duration: 1.6, delay: 0.5 } } },
  },
  C: {
    hidden: { scaleY: 0 },
    show: { scaleY: [0, 1.2, 1], transition: { duration: 0.4, times: [0, 0.65, 1] } },
  },
  D: {
    hidden: { x: '60%', opacity: 0 },
    show: { x: 0, opacity: 1, transition: { duration: 0.32 } },
  },
};

const exits: Record<ElfExit, { y?: string | number | (string | number)[]; x?: string; rotate?: number; opacity?: number; scale?: number; transition: object }> = {
  duck: { y: [-4, '110%'], transition: { duration: 0.28, times: [0.28, 1], ease: 'easeIn' } },
  yank: { x: '140%', rotate: 14, transition: { duration: 0.24, delay: 0.15, ease: 'easeIn' } },
  poof: { opacity: 0, scale: 0.6, transition: { duration: 0.22 } },
};

function Poof() {
  return (
    <span className="np-poof" aria-hidden="true">
      {Array.from({ length: 6 }, (_, i) => (
        <span key={i} className="np-poof__bit" style={{ '--a': `${i * 60 + 20}deg` } as React.CSSProperties} />
      ))}
    </span>
  );
}

interface DockProps {
  elf: ElfView;
  rageLevel: number;
  scrim: boolean;
}

function TinselDock({ elf, rageLevel, scrim }: DockProps) {
  const reduced = useReducedMotionPref();
  const [pokes, setPokes] = useState(0);
  const swing = useRef(0);
  const lastEntrance = useRef<ElfEntrance>(elf.entrance);
  lastEntrance.current = elf.entrance;
  const mood = elf.mood as TinselMood;
  const pose = poseFor(mood, elf.telephone);
  const size = elf.compact ? COMPACT : BUST;
  const bodyScale = pose === 'body' || pose === 'wave' || pose === 'up' ? 1.15 : 1;
  const talking = elf.line !== '';
  const [exitKind, setExitKind] = useState<ElfExit>(elf.exit);
  if (exitKind !== elf.exit) setExitKind(elf.exit);
  const [showPoof, setShowPoof] = useState(false);

  useEffect(() => {
    swing.current += 1;
  }, [elf.entrance]);

  const poke = () => {
    setPokes((n) => n + 1);
    chaos.pokeElf();
  };

  const shown = elf.visible;
  const box = size * tinselAspect(pose, 'none') * bodyScale;
  const exit = reduced ? { opacity: 0, transition: { duration: 0.15 } } : exits[exitKind];

  useEffect(() => {
    if (!shown && exitKind === 'poof' && !reduced) {
      setShowPoof(true);
      const id = window.setTimeout(() => setShowPoof(false), 420);
      return () => window.clearTimeout(id);
    }
  }, [shown, exitKind, reduced]);

  return (
    <div className={cx('np-elf', elf.compact && 'is-compact')} data-elf="" data-compact={elf.compact ? '' : undefined} data-scrim={scrim && elf.line ? '' : undefined} data-rage={rageLevel}>
      <AnimatePresence>
        {shown ? (
          <motion.div
            key="tinsel"
            className="np-elf__stage"
            variants={reduced ? { hidden: { opacity: 0 }, show: { opacity: 1, transition: { duration: 0.15 } } } : entrance[elf.entrance]}
            initial="hidden"
            animate="show"
            exit={exit}
            style={{ width: box, height: size * bodyScale, transformOrigin: '50% 100%' }}
          >
            {elf.entrance === 'B' && !reduced ? <span className="np-elf__rope" aria-hidden="true" /> : null}
            {elf.entrance === 'C' && !reduced ? <span className="np-elf__box" aria-hidden="true" /> : null}
            <button
              type="button"
              className="np-elf__body"
              onClick={poke}
              aria-label="Tinsel, the proofreading elf. Press to poke him."
              data-chaos-safe=""
              data-pokes={pokes}
            >
              <Tinsel
                mood={mood}
                pose={pose}
                size={size * bodyScale}
                talking={talking}
                idle={!reduced}
                hatSwing={reduced ? 0 : swing.current}
                boil={rageLevel >= 4 && !reduced}
              />
            </button>
          </motion.div>
        ) : null}
      </AnimatePresence>
      {showPoof ? <Poof /> : null}
      {shown && elf.line ? (
        <SpeechBalloon
          line={elf.line}
          bubbleId={elf.bubbleId}
          rageLevel={rageLevel}
          telephone={elf.telephone}
          compact={elf.compact}
          onClose={() => chaos.closeElfBubble()}
        />
      ) : null}
    </div>
  );
}

export function ElfLayer() {
  const elf = useChaosSelector((s) => s.elf);
  const rageLevel = useChaosSelector((s) => s.rageLevel);
  const scrim = useChaosSelector((s) => s.scrim);
  const heckle = useChaosSelector((s) => s.game.heckle);
  const [heckleOn, setHeckleOn] = useState<typeof heckle>(null);

  useEffect(() => {
    if (!heckle) return;
    setHeckleOn(heckle);
    const id = window.setTimeout(() => setHeckleOn(null), 4200);
    return () => window.clearTimeout(id);
  }, [heckle]);

  const gameActive = useChaosSelector((s) => s.game.active);
  const heckleRef = useRef<HTMLDivElement>(null);
  // Phones: keep the heckle out of the play area (above or below the game window, never over it).
  useLayoutEffect(() => {
    const el = heckleRef.current;
    if (!el) return;
    const reset = () => { el.style.top = ''; el.style.bottom = ''; el.style.maxWidth = ''; el.style.left = ''; };
    reset();
    if (!gameActive || window.innerWidth >= 640) return;
    const game = document.querySelector('[data-chaos-game], .arc-play[data-active]');
    if (!game) return;
    const r = game.getBoundingClientRect();
    const h = el.offsetHeight + 6;
    const vh = window.innerHeight;
    el.style.left = '8px'; el.style.right = 'auto'; el.style.maxWidth = 'min(200px, 60vw)';
    if (r.top >= h + 8) { el.style.bottom = 'auto'; el.style.top = `${r.top - h}px`; }
    else if (vh - r.bottom >= h + 150) { el.style.bottom = 'auto'; el.style.top = `${r.bottom + 6}px`; }
    else { el.style.bottom = 'auto'; el.style.top = '4px'; }
  }, [gameActive, heckleOn]);

  return (
    <>
      <TinselDock elf={elf} rageLevel={rageLevel} scrim={scrim} />
      {elf.peek ? <Peek key={elf.peek.n} peek={elf.peek} /> : null}
      {heckleOn && heckleOn.line !== elf.line ? (
        <div ref={heckleRef} className="np-heckle" data-compact="" role="status">
          <span className="np-heckle__who">{heckleOn.who === 'santa' ? 'Santa' : 'Tinsel, Q.A.'}</span>
          <span className="np-heckle__line hand">{heckleOn.line}</span>
        </div>
      ) : null}
    </>
  );
}

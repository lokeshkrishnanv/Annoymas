import { useEffect, useId, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useIsMobile, useReducedMotionPref } from '../../core/motion';
import { MushroomStop, Screw } from '../art';
import { CloseX } from '../../ui/CloseX';
import { StampButton } from '../../ui/StampButton';
import { TextLink } from '../../ui/TextLink';
import { CABINET_COPY, type ChaosLevel, type MotionPref } from '../copy';
import { useSheet } from '../useSheet';
import { BurnPlate } from './BurnPlate';
import { ChaosKnob } from './Knob';
import { LeverSwitch, MotionSlide } from './Switches';

/*
 * The Control Cabinet (spec 7.13; CRITIC 2, 9, 19). Never trolled.
 * Desktop: a 420 px slide-over from the right; a walnut door opens on its hinge (rotateY about the right
 * edge, 500 ms) onto a brass panel. Mobile: a bottom sheet that ends above the dock rail.
 * Close: the brass X, Escape or the scrim. Tab cycles cabinet, dock, cabinet.
 */

export interface CabinetSettings {
  chaosLevel: ChaosLevel;
  sound: boolean;
  music: boolean;
  muted: boolean;
  motion: MotionPref;
}

export interface ControlCabinetProps {
  open: boolean;
  onClose: () => void;
  settings: CabinetSettings;
  onChange: (patch: Partial<CabinetSettings>) => void;
  /** RESET CHAOS (spec 10.16). */
  onReset: () => void;
  /** Called once the honest confirmation is accepted. Erase every merrychaos: key, then resolve. */
  onBurnRecords: () => void | Promise<void>;
  onOpenStorage: () => void;
  onOpenRules: () => void;
  /** Gallery only: force the layout. */
  layout?: 'auto' | 'slide' | 'sheet';
}

type BurnStage = 'idle' | 'confirm' | 'burning' | 'done';

export function ControlCabinet({ open, onClose, settings, onChange, onReset, onBurnRecords, onOpenStorage, onOpenRules, layout = 'auto' }: ControlCabinetProps) {
  const reduced = useReducedMotionPref();
  const mobile = useIsMobile();
  const mode = layout === 'auto' ? (mobile ? 'sheet' : 'slide') : layout;
  const frameRef = useRef<HTMLElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const keepRef = useRef<HTMLButtonElement>(null);
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const ids = { title: `cab-t-${uid}`, chaos: `cab-c-${uid}`, motion: `cab-m-${uid}`, sound: `cab-s-${uid}` };
  const [burn, setBurn] = useState<BurnStage>('idle');

  useSheet(open, frameRef, { onClose, initialFocus: closeRef });
  useEffect(() => {
    if (!open) setBurn('idle');
  }, [open]);
  useEffect(() => {
    if (burn === 'confirm') requestAnimationFrame(() => keepRef.current?.focus());
  }, [burn]);

  const level = CABINET_COPY.levels.find((l) => l.id === settings.chaosLevel) ?? CABINET_COPY.levels[1];
  const slide = mode === 'slide';

  const frameMotion = reduced
    ? { initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0 }, transition: { duration: 0.15 } }
    : slide
      ? { initial: { x: '105%' }, animate: { x: 0 }, exit: { x: '105%' }, transition: { duration: 0.3, ease: [0.2, 0.8, 0.2, 1] as const } }
      : { initial: { y: '108%' }, animate: { y: 0 }, exit: { y: '108%' }, transition: { duration: 0.32, ease: [0.2, 0.8, 0.2, 1] as const } };

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          key="cabinet"
          className="cab"
          data-mode={mode}
          data-chaos-safe
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.2, delay: 0.1 } }}
          transition={{ duration: 0.2 }}
        >
          <div className="cab__scrim" aria-hidden="true" onClick={onClose} />
          <motion.section
            ref={frameRef}
            className="cab__frame"
            role="dialog"
            aria-modal="false"
            aria-labelledby={ids.title}
            {...frameMotion}
          >
            <div className="cab__panel">
              <Screw id="cab-1" className="cab__screw cab__screw--tl" />
              <Screw id="cab-2" className="cab__screw cab__screw--tr" />
              <Screw id="cab-3" className="cab__screw cab__screw--bl" />
              <Screw id="cab-4" className="cab__screw cab__screw--br" />
              <div className="cab__scroll">
                <header className="cab__head">
                  <div className="cab__nameplate">
                    <h2 id={ids.title} className="cab__title">
                      {CABINET_COPY.title}
                    </h2>
                    <p className="cab__plate-sub">{CABINET_COPY.plate}</p>
                  </div>
                  <CloseX ref={closeRef} variant="brass" label={CABINET_COPY.close} onClick={onClose} className="cab__x" />
                </header>

                <section className="cab__sec cab__sec--chaos">
                  <h3 id={ids.chaos} className="cab__eng">
                    {CABINET_COPY.chaos}
                  </h3>
                  <ChaosKnob value={settings.chaosLevel} onChange={(v) => onChange({ chaosLevel: v })} labelId={ids.chaos} />
                  <div className="cab__slip" aria-live="polite">
                    <p className="cab__slip-name">{level.name}</p>
                    <p className="cab__slip-note">{level.note}</p>
                    <p className="cab__slip-limits">{CABINET_COPY.limits}</p>
                  </div>
                </section>

                <section className="cab__sec cab__sec--sound" aria-labelledby={ids.sound}>
                  <h3 id={ids.sound} className="cab__eng">
                    Sound
                  </h3>
                  <div className="cab__levers">
                    <LeverSwitch label={CABINET_COPY.sound} on={settings.sound} dim={settings.muted} onChange={(on) => onChange({ sound: on })} />
                    <LeverSwitch label={CABINET_COPY.music} on={settings.music} dim={settings.muted} onChange={(on) => onChange({ music: on })} />
                    <LeverSwitch label={CABINET_COPY.mute} on={settings.muted} onChange={(on) => onChange({ muted: on })} />
                  </div>
                </section>

                <section className="cab__sec cab__sec--motion">
                  <h3 id={ids.motion} className="cab__eng">
                    {CABINET_COPY.motion}
                  </h3>
                  <MotionSlide value={settings.motion} onChange={(v) => onChange({ motion: v })} labelId={ids.motion} />
                  <p className="cab__fine">{CABINET_COPY.motionNote}</p>
                </section>

                <section className="cab__sec cab__sec--danger">
                  <div className="cab__reset">
                    <button type="button" className="cab__estop" data-chaos-safe onClick={onReset}>
                      <MushroomStop size={56} />
                      <span className="cab__estop-label">{CABINET_COPY.reset}</span>
                    </button>
                    <p className="cab__fine">{CABINET_COPY.resetNote}</p>
                  </div>
                  <div className="cab__burn">
                    {burn === 'idle' ? <BurnPlate onArmed={() => setBurn('confirm')} /> : null}
                    {burn === 'confirm' || burn === 'burning' ? (
                      <div className="cab__confirm" role="group" aria-labelledby={`${ids.title}-burn`}>
                        <p id={`${ids.title}-burn`} className="cab__confirm-title">
                          {CABINET_COPY.burnConfirmTitle}
                        </p>
                        <p className="cab__confirm-body">{CABINET_COPY.burnConfirmBody}</p>
                        <div className="cab__confirm-row">
                          <StampButton
                            variant="solid"
                            tone="red"
                            data-chaos-safe
                            disabled={burn === 'burning'}
                            onClick={async () => {
                              setBurn('burning');
                              try {
                                await onBurnRecords();
                              } finally {
                                setBurn('done');
                              }
                            }}
                          >
                            {CABINET_COPY.burnYes}
                          </StampButton>
                          <StampButton ref={keepRef} variant="outline" tone="cocoa" data-chaos-safe onClick={() => setBurn('idle')}>
                            {CABINET_COPY.burnNo}
                          </StampButton>
                        </div>
                      </div>
                    ) : null}
                    {burn === 'done' ? (
                      <p className="cab__ash" role="status">
                        {CABINET_COPY.burnt}
                      </p>
                    ) : null}
                  </div>
                </section>

                <footer className="cab__note">
                  <p>{CABINET_COPY.note}</p>
                  <p className="cab__note-links">
                    <TextLink standalone data-chaos-safe onClick={onOpenStorage}>
                      {CABINET_COPY.storage}
                    </TextLink>
                    <span aria-hidden="true"> · </span>
                    <TextLink standalone data-chaos-safe onClick={onOpenRules}>
                      {CABINET_COPY.rules}
                    </TextLink>
                  </p>
                </footer>
              </div>
            </div>

            {slide && !reduced ? (
              <motion.div
                className="cab__door"
                aria-hidden="true"
                initial={{ rotateY: 0 }}
                animate={{ rotateY: 112 }}
                transition={{ duration: 0.5, delay: 0.24, ease: [0.7, 0, 0.3, 1] }}
              >
                <span className="cab__door-panel" />
                <span className="cab__door-sign">{CABINET_COPY.title}</span>
                <span className="cab__door-knob" />
              </motion.div>
            ) : null}
          </motion.section>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

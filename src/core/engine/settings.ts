import { REACTIONS } from '../../data/copy/elf';
import { SoundManager } from '../SoundManager';
import type { Engine } from './engine';
import type { ChaosLevel, MotionPref, UIOpenState } from './types';

/*
 * Settings setters, reduced-motion resolution (System / Reduced / Full writes html.reduce-motion),
 * the sheet open states (Control Cabinet, Contents, privacy sheet) and MUTE.
 */
export class SettingsSys {
  private systemReduced = false;

  constructor(private e: Engine) {
    try {
      this.systemReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch {
      this.systemReduced = false;
    }
  }

  audioFlags() {
    const s = this.e.state.settings;
    return { muted: s.muted, sfx: s.sfx, music: s.music };
  }

  private resolveReduced(motion: MotionPref): boolean {
    return motion === 'reduced' || (motion === 'system' && this.systemReduced);
  }

  /** Write html.reduce-motion (and keep state.reducedMotion in sync). */
  applyHtml(): void {
    const reduced = this.resolveReduced(this.e.state.settings.motion);
    if (reduced !== this.e.state.reducedMotion) this.e.set({ reducedMotion: reduced });
    if (typeof document !== 'undefined') document.documentElement.classList.toggle('reduce-motion', reduced);
  }

  onSystemMotion(reduced: boolean): void {
    this.systemReduced = reduced;
    this.applyHtml();
  }

  setMotion(motion: MotionPref): void {
    if (motion !== 'system' && motion !== 'reduced' && motion !== 'full') return;
    this.e.set({ settings: { ...this.e.state.settings, motion } });
    this.e.persist('settings');
    this.applyHtml();
  }

  setChaos(level: ChaosLevel): void {
    if (level !== 'mild' && level !== 'medium' && level !== 'maximum') return;
    if (level === this.e.state.settings.chaos) return;
    this.e.set({ settings: { ...this.e.state.settings, chaos: level } });
    this.e.persist('settings');
    this.e.ambient.reschedule();
    const line = level === 'maximum' ? REACTIONS.chaosMax : level === 'mild' ? REACTIONS.chaosMild : REACTIONS.chaosMedium;
    this.e.elf.say(line, { force: true, mood: level === 'maximum' ? 'gleeful' : 'judge' });
  }

  setMuted(muted: boolean): void {
    this.e.set({ settings: { ...this.e.state.settings, muted } });
    this.e.persist('settings');
    SoundManager.unlock();
    SoundManager.configure(this.audioFlags());
    // Tinsel reacts once per session (to the mute and to the unmute).
    const flag = muted ? 'muteReacted' : 'unmuteReacted';
    if (!this.e.session.flags[flag]) {
      this.e.session.flags[flag] = true;
      this.e.markSession();
      this.e.elf.say(muted ? REACTIONS.mute : REACTIONS.unmute, { force: true, mood: muted ? 'smug' : 'wave' });
    }
  }

  setSfx(on: boolean): void {
    this.e.set({ settings: { ...this.e.state.settings, sfx: on } });
    this.e.persist('settings');
    SoundManager.unlock();
    SoundManager.configure(this.audioFlags());
  }

  setMusic(on: boolean): void {
    const s = this.e.state.settings;
    this.e.set({ settings: { ...s, music: on, muted: on ? false : s.muted } });
    this.e.persist('settings');
    SoundManager.unlock();
    SoundManager.configure(this.audioFlags());
  }

  /** Control Cabinet, Contents and the privacy sheet: while any is open nothing spawns and the ambient tick skips. */
  setSheet(which: keyof UIOpenState, open: boolean): void {
    const ui = this.e.state.ui;
    if (ui[which] === open) return;
    // CRITIC A10: a sheet counts as a surface; keep the total at 3 by retiring the oldest interruption.
    if (open && !this.anySheetOpen()) this.e.popups.makeRoom(1);
    this.e.set({ ui: { ...ui, [which]: open } });
    if (open && which === 'cabinet') this.e.elf.say(REACTIONS.cabinet, { force: true, mood: 'smug' });
    if (open && which === 'privacy' && !this.e.session.flags.privacyReacted) {
      this.e.session.flags.privacyReacted = true;
      this.e.markSession();
      this.e.elf.say(REACTIONS.privacy, { force: true, mood: 'welcome' });
    }
    if (!open) this.e.popups.drainQueue();
  }

  anySheetOpen(): boolean {
    const ui = this.e.state.ui;
    return ui.cabinet || ui.contents || ui.privacy;
  }

  /** Close every sheet (an honest confirm must not render under one). */
  closeSheets(): void {
    const ui = this.e.state.ui;
    if (ui.cabinet || ui.contents || ui.privacy) this.e.set({ ui: { cabinet: false, contents: false, privacy: false } });
  }
}

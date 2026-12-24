/**
 * SoundManager: every sound is synthesized with the Web Audio API (no audio files).
 * - The AudioContext is only created after a real user gesture (no autoplay).
 * - Sound effects and background music have separate toggles plus a master mute.
 * - Sound is never required to understand anything: every audio cue has a visual twin.
 */
export type SoundName =
  | 'bell'
  | 'pop'
  | 'boing'
  | 'laugh'
  | 'chime'
  | 'complete'
  | 'buzz'
  | 'whoosh'
  | 'sleigh'
  | 'click'
  | 'coin'
  | 'tick'
  | 'siren'
  // v2 cues (spec 9.3): every one is a Web Audio synth and obeys MUTE and the sound-effects toggle
  | 'rustle'
  | 'thunk'
  | 'creak'
  | 'clack'
  | 'scratch'
  | 'clunk'
  | 'knock'
  | 'rubbing'
  | 'ding'
  | 'whistle'
  | 'telegraph'
  | 'levelbell'
  // game cues (src/games/types.ts GameEvents.sfx)
  | 'catch'
  | 'coal'
  | 'zip'
  | 'win'
  | 'lose';

/** Every cue name, for dev labs and validation of names coming from game code. */
export const SOUND_NAMES: readonly SoundName[] = [
  'bell', 'pop', 'boing', 'laugh', 'chime', 'complete', 'buzz', 'whoosh', 'sleigh', 'click', 'coin', 'tick', 'siren',
  'rustle', 'thunk', 'creak', 'clack', 'scratch', 'clunk', 'knock', 'rubbing', 'ding', 'whistle', 'telegraph', 'levelbell',
  'catch', 'coal', 'zip', 'win', 'lose',
];

export function isSoundName(v: unknown): v is SoundName {
  return typeof v === 'string' && (SOUND_NAMES as readonly string[]).includes(v);
}

type Note = [freq: number, beats: number];

const N = {
  C3: 130.81, G2: 98.0, F3: 174.61, D3: 146.83, A2: 110.0,
  C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.0,
  B4: 493.88, A4: 440.0, G4: 392.0, Fs4: 369.99, E4: 329.63, D4: 293.66,
  C6: 1046.5, E6: 1318.51, G6: 1567.98, C7: 2093.0, A6: 1760.0,
  REST: 0,
};

// "Jingle Bells" (James Lord Pierpont, 1857, public domain), chorus.
const JINGLE: Note[] = [
  [N.E5, 1], [N.E5, 1], [N.E5, 2],
  [N.E5, 1], [N.E5, 1], [N.E5, 2],
  [N.E5, 1], [N.G5, 1], [N.C5, 1.5], [N.D5, 0.5],
  [N.E5, 4],
  [N.F5, 1], [N.F5, 1], [N.F5, 1.5], [N.F5, 0.5],
  [N.F5, 1], [N.E5, 1], [N.E5, 1], [N.E5, 0.5], [N.E5, 0.5],
  [N.E5, 1], [N.D5, 1], [N.D5, 1], [N.E5, 1],
  [N.D5, 2], [N.G5, 2],
  [N.E5, 1], [N.E5, 1], [N.E5, 2],
  [N.E5, 1], [N.E5, 1], [N.E5, 2],
  [N.E5, 1], [N.G5, 1], [N.C5, 1.5], [N.D5, 0.5],
  [N.E5, 4],
  [N.F5, 1], [N.F5, 1], [N.F5, 1.5], [N.F5, 0.5],
  [N.F5, 1], [N.E5, 1], [N.E5, 1], [N.E5, 0.5], [N.E5, 0.5],
  [N.G5, 1], [N.G5, 1], [N.F5, 1], [N.D5, 1],
  [N.C5, 4],
  [N.REST, 2],
];

// Bass line: one root per bar (4 beats), matches the chorus harmony.
const BASS: number[] = [
  N.C3, N.C3, N.C3, N.C3, N.F3, N.C3, N.D3, N.G2,
  N.C3, N.C3, N.C3, N.C3, N.F3, N.C3, N.G2, N.C3, N.C3,
];

// "We Wish You a Merry Christmas" (traditional): completion fanfare.
const WE_WISH: Note[] = [
  [N.D4, 1], [N.G4, 1], [N.G4, 0.5], [N.A4, 0.5], [N.G4, 0.5], [N.Fs4, 0.5],
  [N.E4, 1], [N.E4, 1], [N.E4, 1],
  [N.A4, 1], [N.A4, 0.5], [N.B4, 0.5], [N.A4, 0.5], [N.G4, 0.5],
  [N.Fs4, 1], [N.D4, 1], [N.D4, 1],
  [N.B4, 1], [N.B4, 0.5], [N.C5, 0.5], [N.B4, 0.5], [N.A4, 0.5],
  [N.G4, 1], [N.E4, 1], [N.D4, 0.5], [N.D4, 0.5],
  [N.E4, 1], [N.A4, 1], [N.Fs4, 1],
  [N.G4, 3],
];

class SoundManagerImpl {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private sfxBus: GainNode | null = null;
  private musicBus: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private muted = false;
  private sfxOn = true;
  private musicOn = false;
  private unlocked = false;

  private musicTimer: number | null = null;
  private musicNextTime = 0;
  private musicIndex = 0;
  private musicBeat = 0;
  private lastPlayed = new Map<SoundName, number>();

  /** True only during a real user activation (Escape and programmatic events don't count). */
  private hasActivation(): boolean {
    const ua = (navigator as Navigator & { userActivation?: { isActive: boolean } }).userActivation;
    return ua ? ua.isActive : true;
  }

  /** Called from user gestures. Creates the AudioContext lazily, never outside a gesture (no autoplay warnings). */
  unlock() {
    if (!this.hasActivation()) return;
    if (this.unlocked) {
      if (this.ctx && this.ctx.state === 'suspended') void this.ctx.resume();
      return;
    }
    const Ctor: typeof AudioContext | undefined =
      window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return;
    try {
      this.ctx = new Ctor();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.9;
      this.master.connect(this.ctx.destination);
      this.sfxBus = this.ctx.createGain();
      this.sfxBus.gain.value = 0.55;
      this.sfxBus.connect(this.master);
      this.musicBus = this.ctx.createGain();
      this.musicBus.gain.value = 0.16;
      this.musicBus.connect(this.master);
      this.noiseBuffer = this.makeNoise();
      this.unlocked = true;
      if (this.musicOn && !this.muted) this.startMusic();
    } catch {
      this.ctx = null;
    }
  }

  configure(opts: { muted: boolean; sfx: boolean; music: boolean }) {
    this.muted = opts.muted;
    this.sfxOn = opts.sfx;
    const wantMusic = opts.music;
    if (this.master && this.ctx) {
      this.master.gain.cancelScheduledValues(this.ctx.currentTime);
      this.master.gain.setTargetAtTime(this.muted ? 0 : 0.9, this.ctx.currentTime, 0.05);
    }
    this.musicOn = wantMusic;
    if (this.musicOn && !this.muted && this.unlocked) this.startMusic();
    else this.stopMusic();
  }

  dispose() {
    this.stopMusic();
  }

  play(name: SoundName) {
    if (!this.ctx || !this.sfxBus || this.muted || !this.sfxOn) return;
    // Throttle identical sounds so rage-clicking doesn't turn into a noise wall.
    const now = performance.now();
    const minGap = name === 'bell' ? 140 : name === 'tick' ? 60 : 45;
    const last = this.lastPlayed.get(name) ?? 0;
    if (now - last < minGap) return;
    this.lastPlayed.set(name, now);
    if (this.ctx.state === 'suspended') {
      if (this.hasActivation()) void this.ctx.resume();
      return;
    }
    const t = this.ctx.currentTime + 0.01;
    switch (name) {
      case 'bell':
        this.bell(t, [1318.5, 1568, 1760, 2093][Math.floor(Math.random() * 4)], 0.07, 0.9);
        break;
      case 'pop':
        this.pop(t);
        break;
      case 'boing':
        this.boing(t);
        break;
      case 'laugh':
        this.laugh(t);
        break;
      case 'chime':
        [N.C6, N.E6, N.G6, N.C7].forEach((f, i) => this.bell(t + i * 0.085, f, 0.11, 1.4));
        break;
      case 'complete':
        this.melody(WE_WISH, t, 0.26, 0.12);
        break;
      case 'buzz':
        this.buzz(t);
        break;
      case 'whoosh':
        this.whoosh(t);
        break;
      case 'sleigh':
        this.sleighBells(t, 1.6);
        break;
      case 'click':
        this.tone(t, 900, 0.03, 'square', 0.04);
        break;
      case 'coin':
        this.tone(t, 988, 0.08, 'square', 0.06);
        this.tone(t + 0.08, 1319, 0.22, 'square', 0.06);
        break;
      case 'tick':
        this.tone(t, 1400, 0.02, 'triangle', 0.05);
        break;
      case 'siren':
        this.siren(t);
        break;
      case 'rustle':
        this.noiseBurst(t, 'bandpass', 3000, 1.1, 0.12, 0.22);
        break;
      case 'thunk':
        this.thunk(t);
        break;
      case 'creak':
        this.creak(t);
        break;
      case 'clack':
        this.noiseBurst(t, 'highpass', 2400, 0.7, 0.03, 0.3);
        break;
      case 'scratch':
        this.noiseBurst(t, 'bandpass', 4200, 2.5, 0.04, 0.18);
        break;
      case 'clunk':
        this.clunk(t);
        break;
      case 'knock':
        this.knock(t);
        this.knock(t + 0.16);
        break;
      case 'rubbing':
        this.rubbing(t);
        break;
      case 'ding':
        this.bell(t, 1760, 0.09, 0.8);
        break;
      case 'whistle':
        this.whistle(t);
        break;
      case 'telegraph':
        [0, 0.07, 0.14].forEach((d) => this.tone(t + d, 1180, 0.025, 'square', 0.035));
        break;
      case 'levelbell':
        this.bell(t, 1200, 0.1, 1.2);
        this.bell(t + 0.12, 1800, 0.07, 1.1);
        break;
      case 'catch':
        this.tone(t, 880, 0.05, 'triangle', 0.08);
        this.tone(t + 0.05, 1320, 0.09, 'triangle', 0.07);
        break;
      case 'coal':
        this.coal(t);
        break;
      case 'zip':
        this.zip(t);
        break;
      case 'win':
        [N.C5, N.E5, N.G5, N.C6].forEach((f, i) => this.bell(t + i * 0.11, f, 0.09, 1.0));
        break;
      case 'lose':
        [N.G4, N.E4, N.C3 * 2].forEach((f, i) => this.tone(t + i * 0.18, f, 0.22, 'triangle', 0.07));
        break;
    }
  }

  // ---------------------------------------------------------------- music

  private startMusic() {
    if (!this.ctx || this.musicTimer != null) return;
    this.musicIndex = 0;
    this.musicBeat = 0;
    this.musicNextTime = this.ctx.currentTime + 0.1;
    const beat = 60 / 168;
    const schedule = () => {
      if (!this.ctx || !this.musicBus) return;
      while (this.musicNextTime < this.ctx.currentTime + 0.25) {
        const [freq, beats] = JINGLE[this.musicIndex];
        const dur = beats * beat;
        if (freq > 0) this.musicNote(this.musicNextTime, freq, dur);
        // bass + sleigh tick on each whole beat inside this note
        const startBeat = this.musicBeat;
        const endBeat = startBeat + beats;
        for (let b = Math.ceil(startBeat - 1e-6); b < endBeat - 1e-6; b++) {
          const when = this.musicNextTime + (b - startBeat) * beat;
          if (b % 4 === 0) {
            const bar = Math.floor(b / 4) % BASS.length;
            this.bassNote(when, BASS[bar], beat * 1.8);
          } else if (b % 2 === 0) {
            this.bassNote(when, BASS[Math.floor(b / 4) % BASS.length] * 1.5, beat * 0.9);
          }
          this.shaker(when + beat / 2);
        }
        this.musicBeat = endBeat;
        this.musicNextTime += dur;
        this.musicIndex = (this.musicIndex + 1) % JINGLE.length;
        if (this.musicIndex === 0) this.musicBeat = 0;
      }
    };
    schedule();
    this.musicTimer = window.setInterval(schedule, 90);
  }

  private stopMusic() {
    if (this.musicTimer != null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  private musicNote(t: number, freq: number, dur: number) {
    if (!this.ctx || !this.musicBus) return;
    const o = this.ctx.createOscillator();
    const o2 = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = 'triangle';
    o2.type = 'sine';
    o.frequency.value = freq;
    o2.frequency.value = freq * 2;
    const g2 = this.ctx.createGain();
    g2.gain.value = 0.25;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.5, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(0.12, dur * 0.95));
    o.connect(g);
    o2.connect(g2).connect(g);
    g.connect(this.musicBus);
    o.start(t);
    o2.start(t);
    o.stop(t + dur + 0.05);
    o2.stop(t + dur + 0.05);
  }

  private bassNote(t: number, freq: number, dur: number) {
    if (!this.ctx || !this.musicBus) return;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = 'sine';
    o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.55, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(this.musicBus);
    o.start(t);
    o.stop(t + dur + 0.05);
  }

  private shaker(t: number) {
    if (!this.ctx || !this.musicBus || !this.noiseBuffer) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const f = this.ctx.createBiquadFilter();
    f.type = 'highpass';
    f.frequency.value = 7000;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.18, t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
    src.connect(f).connect(g).connect(this.musicBus);
    src.start(t, Math.random() * 0.5, 0.08);
  }

  // ---------------------------------------------------------------- sfx primitives

  private makeNoise(): AudioBuffer | null {
    if (!this.ctx) return null;
    const len = this.ctx.sampleRate * 1;
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    return buf;
  }

  private tone(t: number, freq: number, dur: number, type: OscillatorType, vol: number) {
    if (!this.ctx || !this.sfxBus) return;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = type;
    o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(this.sfxBus);
    o.start(t);
    o.stop(t + dur + 0.02);
  }

  /** Inharmonic partials = bell. */
  private bell(t: number, freq: number, vol: number, decay: number) {
    if (!this.ctx || !this.sfxBus) return;
    const partials: [number, number][] = [
      [1, 1],
      [2.76, 0.45],
      [5.4, 0.22],
      [8.93, 0.1],
    ];
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + decay);
    g.connect(this.sfxBus);
    partials.forEach(([ratio, amp]) => {
      const o = this.ctx!.createOscillator();
      const pg = this.ctx!.createGain();
      o.type = 'sine';
      o.frequency.value = freq * ratio;
      pg.gain.value = amp;
      o.connect(pg).connect(g);
      o.start(t);
      o.stop(t + decay + 0.05);
    });
  }

  private pop(t: number) {
    if (!this.ctx || !this.sfxBus) return;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(320, t);
    o.frequency.exponentialRampToValueAtTime(980, t + 0.07);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.32, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
    o.connect(g).connect(this.sfxBus);
    o.start(t);
    o.stop(t + 0.16);
  }

  private boing(t: number) {
    if (!this.ctx || !this.sfxBus) return;
    const o = this.ctx.createOscillator();
    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    const g = this.ctx.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(140, t);
    o.frequency.exponentialRampToValueAtTime(520, t + 0.09);
    o.frequency.exponentialRampToValueAtTime(240, t + 0.42);
    lfo.frequency.value = 22;
    lfoGain.gain.value = 38;
    lfo.connect(lfoGain).connect(o.frequency);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.28, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.48);
    o.connect(g).connect(this.sfxBus);
    o.start(t);
    lfo.start(t);
    o.stop(t + 0.5);
    lfo.stop(t + 0.5);
  }

  /** "Ho ho ho": sawtooth through two vowel formants. */
  private laugh(t: number) {
    if (!this.ctx || !this.sfxBus) return;
    for (let i = 0; i < 3; i++) {
      const start = t + i * 0.3;
      const o = this.ctx.createOscillator();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(155 - i * 8, start);
      o.frequency.exponentialRampToValueAtTime(112 - i * 6, start + 0.24);
      const f1 = this.ctx.createBiquadFilter();
      f1.type = 'bandpass';
      f1.frequency.value = 520;
      f1.Q.value = 4;
      const f2 = this.ctx.createBiquadFilter();
      f2.type = 'bandpass';
      f2.frequency.value = 880;
      f2.Q.value = 5;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0001, start);
      g.gain.exponentialRampToValueAtTime(0.9, start + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, start + 0.26);
      o.connect(f1).connect(g);
      o.connect(f2).connect(g);
      g.connect(this.sfxBus);
      o.start(start);
      o.stop(start + 0.3);
    }
  }

  private buzz(t: number) {
    if (!this.ctx || !this.sfxBus) return;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    const f = this.ctx.createBiquadFilter();
    o.type = 'square';
    o.frequency.setValueAtTime(130, t);
    o.frequency.linearRampToValueAtTime(95, t + 0.22);
    f.type = 'lowpass';
    f.frequency.value = 900;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.16, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.26);
    o.connect(f).connect(g).connect(this.sfxBus);
    o.start(t);
    o.stop(t + 0.3);
  }

  private whoosh(t: number) {
    if (!this.ctx || !this.sfxBus || !this.noiseBuffer) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const f = this.ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.Q.value = 1.2;
    f.frequency.setValueAtTime(300, t);
    f.frequency.exponentialRampToValueAtTime(2400, t + 0.5);
    f.frequency.exponentialRampToValueAtTime(500, t + 0.95);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.3, t + 0.35);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1);
    src.connect(f).connect(g).connect(this.sfxBus);
    src.start(t, 0, 1);
  }

  private sleighBells(t: number, dur: number) {
    if (!this.ctx || !this.sfxBus || !this.noiseBuffer) return;
    const hits = Math.floor(dur / 0.11);
    for (let i = 0; i < hits; i++) {
      const when = t + i * 0.11 + Math.random() * 0.02;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const f = this.ctx.createBiquadFilter();
      f.type = 'bandpass';
      f.frequency.value = 6500 + Math.random() * 2500;
      f.Q.value = 8;
      const g = this.ctx.createGain();
      const env = Math.sin((i / hits) * Math.PI);
      g.gain.setValueAtTime(0.0001, when);
      g.gain.exponentialRampToValueAtTime(0.06 + env * 0.5, when + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, when + 0.09);
      src.connect(f).connect(g).connect(this.sfxBus);
      src.start(when, Math.random() * 0.5, 0.1);
    }
  }

  private siren(t: number) {
    if (!this.ctx || !this.sfxBus) return;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = 'sawtooth';
    const f = this.ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = 1800;
    for (let i = 0; i < 4; i++) {
      o.frequency.setValueAtTime(620, t + i * 0.5);
      o.frequency.linearRampToValueAtTime(940, t + i * 0.5 + 0.25);
      o.frequency.linearRampToValueAtTime(620, t + i * 0.5 + 0.5);
    }
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.08, t + 0.05);
    g.gain.setValueAtTime(0.08, t + 1.8);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 2);
    o.connect(f).connect(g).connect(this.sfxBus);
    o.start(t);
    o.stop(t + 2.05);
  }

  // ---------------------------------------------------------------- v2 cues (spec 9.3)

  /** Filtered noise burst: rustle (bandpass 2-4 kHz, 120 ms), clack (high-passed, 30 ms), scratch (40 ms). */
  private noiseBurst(t: number, type: BiquadFilterType, freq: number, q: number, dur: number, vol: number) {
    if (!this.ctx || !this.sfxBus || !this.noiseBuffer) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const f = this.ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    f.Q.value = q;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + Math.min(0.01, dur / 4));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(this.sfxBus);
    src.start(t, Math.random() * 0.5, dur + 0.05);
  }

  /** Stamp slam: a 90 Hz sine thump plus a short click. */
  private thunk(t: number) {
    if (!this.ctx || !this.sfxBus) return;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(140, t);
    o.frequency.exponentialRampToValueAtTime(90, t + 0.06);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.5, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
    o.connect(g).connect(this.sfxBus);
    o.start(t);
    o.stop(t + 0.2);
    this.noiseBurst(t, 'highpass', 3000, 0.7, 0.015, 0.22);
  }

  /** Pendulum creak: a short filtered sawtooth that bends down. */
  private creak(t: number) {
    if (!this.ctx || !this.sfxBus) return;
    const o = this.ctx.createOscillator();
    const f = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(210, t);
    o.frequency.linearRampToValueAtTime(150, t + 0.26);
    f.type = 'bandpass';
    f.frequency.value = 900;
    f.Q.value = 6;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.12, t + 0.04);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
    o.connect(f).connect(g).connect(this.sfxBus);
    o.start(t);
    o.stop(t + 0.32);
  }

  /** Press jam: a 60 Hz thump plus a metallic ring. */
  private clunk(t: number) {
    if (!this.ctx || !this.sfxBus) return;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(90, t);
    o.frequency.exponentialRampToValueAtTime(60, t + 0.08);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.55, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);
    o.connect(g).connect(this.sfxBus);
    o.start(t);
    o.stop(t + 0.27);
    this.bell(t + 0.01, 620, 0.04, 0.5);
  }

  /** S4 knock: one 120 Hz thump (played twice by the cue). */
  private knock(t: number) {
    if (!this.ctx || !this.sfxBus) return;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(180, t);
    o.frequency.exponentialRampToValueAtTime(120, t + 0.04);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.45, t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
    o.connect(g).connect(this.sfxBus);
    o.start(t);
    o.stop(t + 0.14);
  }

  /** Eraser sweep: softened (pinkish) noise for 300 ms. */
  private rubbing(t: number) {
    if (!this.ctx || !this.sfxBus || !this.noiseBuffer) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 1400;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 700;
    bp.Q.value = 0.6;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.25, t + 0.05);
    g.gain.setValueAtTime(0.25, t + 0.22);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
    src.connect(lp).connect(bp).connect(g).connect(this.sfxBus);
    src.start(t, Math.random() * 0.5, 0.32);
  }

  /** The gauge valve at rage 100: a rising sine whistle with a little vibrato. */
  private whistle(t: number) {
    if (!this.ctx || !this.sfxBus) return;
    const o = this.ctx.createOscillator();
    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    const g = this.ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(1500, t);
    o.frequency.linearRampToValueAtTime(2300, t + 0.6);
    lfo.frequency.value = 7;
    lfoGain.gain.value = 30;
    lfo.connect(lfoGain).connect(o.frequency);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.06, t + 0.08);
    g.gain.setValueAtTime(0.06, t + 0.7);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
    o.connect(g).connect(this.sfxBus);
    o.start(t);
    lfo.start(t);
    o.stop(t + 0.95);
    lfo.stop(t + 0.95);
  }

  /** Coal landing in the sack: a dull low thud. */
  private coal(t: number) {
    if (!this.ctx || !this.sfxBus) return;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(110, t);
    o.frequency.exponentialRampToValueAtTime(55, t + 0.2);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.4, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.26);
    o.connect(g).connect(this.sfxBus);
    o.start(t);
    o.stop(t + 0.28);
    this.noiseBurst(t, 'lowpass', 500, 0.7, 0.08, 0.2);
  }

  /** Tape measure snapping back: an upward noise sweep. */
  private zip(t: number) {
    if (!this.ctx || !this.sfxBus || !this.noiseBuffer) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const f = this.ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.Q.value = 3;
    f.frequency.setValueAtTime(800, t);
    f.frequency.exponentialRampToValueAtTime(5200, t + 0.22);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.22, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.24);
    src.connect(f).connect(g).connect(this.sfxBus);
    src.start(t, Math.random() * 0.5, 0.26);
  }

  private melody(notes: Note[], t: number, beat: number, vol: number) {
    let when = t;
    for (const [freq, beats] of notes) {
      if (freq > 0) this.bell(when, freq * 2, vol, Math.max(0.5, beats * beat * 2.2));
      when += beats * beat;
    }
  }
}

export const SoundManager = new SoundManagerImpl();

// ============================================================================
// Emberguard — WebAudio synthesiser for all SFX and the looping soundtrack.
// No audio files: every sound is generated procedurally, so the game loads
// instantly and works offline.
// ============================================================================

export type SfxName =
  | 'click' | 'click2' | 'build' | 'upgrade' | 'sell' | 'coin' | 'arrow' | 'sword' | 'magic'
  | 'explosion' | 'death' | 'boss' | 'victory' | 'defeat' | 'wave' | 'error' | 'heroSkill'
  | 'meteor' | 'meteorFall' | 'guardian' | 'heal' | 'levelup' | 'leak' | 'hit' | 'unlock' | 'page' | 'frost';

class AudioEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private musicVol = 0.5;
  private sfxVol = 0.7;
  private muted = false;
  private musicTimer: number | null = null;
  private musicStep = 0;
  private musicTheme: 'menu' | 'map' | 'battle' | 'boss' = 'menu';
  private noiseBuf: AudioBuffer | null = null;
  private lastPlay: Record<string, number> = {};
  unlocked = false;

  /** must be called from a user gesture */
  unlock(): void {
    if (this.unlocked) {
      if (this.ctx && this.ctx.state === 'suspended') void this.ctx.resume();
      return;
    }
    try {
      const AC: typeof AudioContext | undefined = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 1;
      this.master.connect(this.ctx.destination);
      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = this.musicVol * 0.32;
      this.musicGain.connect(this.master);
      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = this.sfxVol * 0.8;
      this.sfxGain.connect(this.master);
      // white noise buffer
      const len = this.ctx.sampleRate * 0.5;
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      this.noiseBuf = buf;
      this.unlocked = true;
      if (this.musicTimer == null) this.startMusic(this.musicTheme);
    } catch {
      /* audio unsupported — silently ignore */
    }
  }

  setVolumes(music: number, sfx: number, muted: boolean): void {
    this.musicVol = music;
    this.sfxVol = sfx;
    if (this.musicGain) this.musicGain.gain.value = music * 0.32;
    if (this.sfxGain) this.sfxGain.gain.value = sfx * 0.8;
    if (this.master) this.master.gain.value = muted ? 0 : 1;
    if (this.muted !== muted) {
      this.muted = muted;
      if (!muted) this.unlock();
    }
  }

  // ------------------------------------------------------------- building --
  private tone(freq: number, dur: number, type: OscillatorType, gain: number, slideTo?: number, delay = 0, dest?: AudioNode): void {
    if (!this.ctx) return;
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), t0 + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g);
    g.connect(dest ?? this.sfxGain ?? this.ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  private noise(dur: number, gain: number, filterFreq: number, delay = 0, filterType: BiquadFilterType = 'lowpass', slideTo?: number): void {
    if (!this.ctx || !this.noiseBuf) return;
    const t0 = this.ctx.currentTime + delay;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const f = this.ctx.createBiquadFilter();
    f.type = filterType;
    f.frequency.setValueAtTime(filterFreq, t0);
    if (slideTo) f.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), t0 + dur);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(gain, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(f);
    f.connect(g);
    g.connect(this.sfxGain ?? this.ctx.destination);
    src.start(t0);
    src.stop(t0 + dur + 0.01);
  }

  private throttled(name: SfxName, minGap: number): boolean {
    const now = performance.now();
    if (now - (this.lastPlay[name] ?? 0) < minGap) return true;
    this.lastPlay[name] = now;
    return false;
  }

  play(name: SfxName): void {
    if (!this.unlocked || !this.ctx || this.muted || this.sfxVol <= 0) return;
    switch (name) {
      case 'click':
        this.tone(660, 0.05, 'square', 0.08);
        break;
      case 'click2':
        this.tone(880, 0.07, 'triangle', 0.08);
        break;
      case 'page':
        this.tone(520, 0.06, 'triangle', 0.07);
        this.tone(720, 0.08, 'triangle', 0.06, undefined, 0.05);
        break;
      case 'build':
        this.tone(330, 0.09, 'square', 0.14, 220);
        this.noise(0.12, 0.16, 900, 0.02);
        this.tone(494, 0.12, 'triangle', 0.12, undefined, 0.07);
        break;
      case 'upgrade':
        this.tone(440, 0.09, 'triangle', 0.14);
        this.tone(554, 0.09, 'triangle', 0.14, undefined, 0.07);
        this.tone(659, 0.14, 'triangle', 0.16, undefined, 0.14);
        this.tone(880, 0.2, 'triangle', 0.1, undefined, 0.2);
        break;
      case 'sell':
        this.tone(600, 0.08, 'square', 0.1, 380);
        this.tone(392, 0.1, 'square', 0.09, undefined, 0.08);
        break;
      case 'coin':
        if (this.throttled('coin', 70)) break;
        this.tone(1180, 0.06, 'square', 0.07);
        this.tone(1560, 0.1, 'square', 0.06, undefined, 0.05);
        break;
      case 'arrow':
        if (this.throttled('arrow', 55)) break;
        this.noise(0.07, 0.09, 2400, 0, 'highpass');
        this.tone(900, 0.05, 'triangle', 0.04, 500);
        break;
      case 'sword':
        if (this.throttled('sword', 65)) break;
        this.noise(0.06, 0.1, 3200, 0, 'bandpass');
        this.tone(260, 0.05, 'square', 0.05, 160);
        break;
      case 'magic':
        if (this.throttled('magic', 70)) break;
        this.tone(720, 0.12, 'sine', 0.1, 1250);
        this.tone(1080, 0.1, 'sine', 0.05, 1600, 0.03);
        break;
      case 'hit':
        if (this.throttled('hit', 50)) break;
        this.noise(0.04, 0.07, 1400);
        break;
      case 'frost':
        // icy shard: quick descending glassy chime
        this.tone(1320, 0.05, 'triangle', 0.06);
        this.tone(990, 0.07, 'triangle', 0.045, 0.03);
        this.tone(660, 0.09, 'sine', 0.04, 0.06);
        break;
      case 'explosion':
        if (this.throttled('explosion', 80)) break;
        this.noise(0.32, 0.34, 900, 0, 'lowpass', 120);
        this.tone(120, 0.28, 'sine', 0.22, 42);
        break;
      case 'death':
        if (this.throttled('death', 60)) break;
        this.tone(300, 0.12, 'square', 0.06, 120);
        this.noise(0.1, 0.06, 700);
        break;
      case 'boss':
        this.tone(110, 0.7, 'sawtooth', 0.24, 55);
        this.tone(82, 0.8, 'square', 0.18, 48, 0.1);
        this.noise(0.7, 0.2, 300, 0, 'lowpass', 100);
        break;
      case 'wave':
        this.tone(392, 0.12, 'triangle', 0.12);
        this.tone(523, 0.16, 'triangle', 0.12, undefined, 0.1);
        this.tone(659, 0.22, 'triangle', 0.1, undefined, 0.2);
        break;
      case 'error':
        this.tone(180, 0.1, 'square', 0.1, 130);
        this.tone(150, 0.12, 'square', 0.08, 110, 0.1);
        break;
      case 'heroSkill':
        this.noise(0.3, 0.22, 1800, 0, 'bandpass', 300);
        this.tone(420, 0.25, 'sawtooth', 0.16, 140);
        this.tone(840, 0.22, 'triangle', 0.1, 280, 0.02);
        break;
      case 'meteorFall':
        this.tone(1400, 0.9, 'sawtooth', 0.06, 180);
        this.noise(0.9, 0.1, 1200, 0, 'bandpass', 200);
        break;
      case 'meteor':
        this.noise(0.6, 0.42, 1400, 0, 'lowpass', 90);
        this.tone(90, 0.55, 'sine', 0.3, 34);
        this.tone(180, 0.3, 'sawtooth', 0.12, 50, 0.02);
        break;
      case 'guardian':
        this.tone(330, 0.16, 'triangle', 0.14, 660);
        this.tone(495, 0.2, 'triangle', 0.12, 880, 0.08);
        this.noise(0.3, 0.08, 2400, 0.05, 'highpass');
        break;
      case 'heal':
        this.tone(660, 0.12, 'sine', 0.07, 990);
        break;
      case 'levelup':
        [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.14, 'triangle', 0.14, undefined, i * 0.08));
        break;
      case 'leak':
        this.tone(220, 0.2, 'sawtooth', 0.16, 90);
        this.noise(0.18, 0.14, 600);
        break;
      case 'unlock':
        [659, 784, 988, 1318].forEach((f, i) => this.tone(f, 0.2, 'triangle', 0.14, undefined, i * 0.09));
        break;
      case 'victory':
        [523, 659, 784, 1046, 1318].forEach((f, i) => this.tone(f, 0.26, 'triangle', 0.18, undefined, i * 0.13));
        [262, 330, 392].forEach((f, i) => this.tone(f, 0.5, 'sawtooth', 0.06, undefined, i * 0.13));
        break;
      case 'defeat':
        [392, 349, 294, 220].forEach((f, i) => this.tone(f, 0.34, 'sawtooth', 0.12, undefined, i * 0.17));
        this.tone(110, 0.8, 'sine', 0.16, 55, 0.5);
        break;
    }
  }

  // -------------------------------------------------------------- music ----
  setMusicTheme(theme: 'menu' | 'map' | 'battle' | 'boss'): void {
    if (this.musicTheme === theme) return;
    this.musicTheme = theme;
    this.musicStep = 0;
  }

  startMusic(theme: 'menu' | 'map' | 'battle' | 'boss'): void {
    this.musicTheme = theme;
    if (this.musicTimer != null) return;
    const STEP = 0.23;
    const tick = () => {
      if (this.ctx && this.musicGain && !this.muted && this.musicVol > 0) {
        const th = this.musicTheme;
        const s = this.musicStep++;
        // scale degrees (semitones from root) by theme
        const roots: Record<string, number> = { menu: 196, map: 174.6, battle: 146.8, boss: 130.8 };
        const root = roots[th] ?? 174.6;
        const scale = th === 'boss' ? [0, 1, 5, 7, 8, 10] : th === 'battle' ? [0, 2, 3, 5, 7, 8, 10] : [0, 2, 4, 7, 9, 12];
        const patt = th === 'boss' ? [0, 2, 4, 2, 5, 3, 4, 1] : th === 'battle' ? [0, 2, 4, 1, 3, 2, 4, 0] : [0, 2, 4, 3, 5, 4, 2, 1];
        const n = scale[patt[s % patt.length] % scale.length];
        const oct = s % 16 < 8 ? 2 : 4;
        const freq = root * Math.pow(2, n / 12) * oct;
        const t0 = this.ctx.currentTime + 0.02;
        // arpeggio pluck
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = th === 'boss' ? 'sawtooth' : 'triangle';
        osc.frequency.value = freq;
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.exponentialRampToValueAtTime(th === 'menu' || th === 'map' ? 0.11 : 0.08, t0 + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + STEP * 1.6);
        osc.connect(g);
        g.connect(this.musicGain);
        osc.start(t0);
        osc.stop(t0 + STEP * 1.7);
        // bass every 4 steps
        if (s % 4 === 0) {
          const b = this.ctx.createOscillator();
          const bg = this.ctx.createGain();
          b.type = 'triangle';
          const bassNote = [0, 0, -5, -3][(s / 4) % 4] * 1;
          b.frequency.value = root * Math.pow(2, bassNote / 12) * 0.5;
          bg.gain.setValueAtTime(0.0001, t0);
          bg.gain.exponentialRampToValueAtTime(0.16, t0 + 0.03);
          bg.gain.exponentialRampToValueAtTime(0.0001, t0 + STEP * 3.6);
          b.connect(bg);
          bg.connect(this.musicGain);
          b.start(t0);
          b.stop(t0 + STEP * 3.8);
        }
        // light hat on off-beats in battle
        if ((th === 'battle' || th === 'boss') && s % 2 === 1 && this.noiseBuf) {
          const src = this.ctx.createBufferSource();
          src.buffer = this.noiseBuf;
          const hp = this.ctx.createBiquadFilter();
          hp.type = 'highpass';
          hp.frequency.value = 6000;
          const hg = this.ctx.createGain();
          hg.gain.setValueAtTime(0.03, t0);
          hg.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.05);
          src.connect(hp);
          hp.connect(hg);
          hg.connect(this.musicGain);
          src.start(t0);
          src.stop(t0 + 0.06);
        }
      }
    };
    this.musicTimer = window.setInterval(tick, STEP * 1000);
  }

  stopMusic(): void {
    if (this.musicTimer != null) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }
}

export const audio = new AudioEngine();

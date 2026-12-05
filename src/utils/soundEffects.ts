class SoundEffectsManager {
  private ctx: AudioContext | null = null;
  private muted = false;
  private volume = 0.7;
  private tensionTimer: ReturnType<typeof setInterval> | null = null;
  private introTimeouts: ReturnType<typeof setTimeout>[] = [];

  constructor() {
    try {
      this.muted = localStorage.getItem('millionaire_muted') === 'true';
      const savedVol = localStorage.getItem('millionaire_volume');
      if (savedVol !== null) {
        const parsed = parseFloat(savedVol);
        if (!isNaN(parsed) && parsed >= 0 && parsed <= 1) {
          this.volume = parsed;
        }
      }
    } catch {}
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    try {
      if (!this.ctx) {
        const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AC) return null;
        this.ctx = new AC();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  public getMuted(): boolean {
    return this.muted;
  }

  public setMuted(mute: boolean): void {
    this.muted = mute;
    try {
      localStorage.setItem('millionaire_muted', String(mute));
    } catch {}
    if (mute) {
      this.stopTensionAmbience();
      this.stopIntroTheme();
    }
  }

  public getVolume(): number {
    return this.volume;
  }

  public setVolume(vol: number): void {
    this.volume = Math.max(0, Math.min(1, vol));
    try {
      localStorage.setItem('millionaire_volume', String(this.volume));
    } catch {}
  }

  public playTone(
    freq: number,
    type: OscillatorType = 'sine',
    duration = 0.25,
    gainScale = 0.25,
    delay = 0
  ): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    try {
      const start = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, start);
      const level = Math.max(0.001, gainScale * this.volume);
      gain.gain.setValueAtTime(level, start);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + duration);
    } catch {}
  }

  public playGrandIntroTheme(): void {
    if (this.muted) return;
    this.stopIntroTheme();
    const notes = [
      { f: 146.83, d: 0.7 },
      { f: 174.61, d: 0.7 },
      { f: 220.0, d: 0.7 },
      { f: 293.66, d: 1.0 },
      { f: 261.63, d: 0.55 },
      { f: 293.66, d: 1.2 },
      { f: 110.0, d: 1.6 },
    ];
    let del = 0;
    notes.forEach((n) => {
      const t = setTimeout(() => {
        if (this.muted) return;
        this.playTone(n.f, 'sawtooth', n.d, 0.16);
        this.playTone(n.f * 0.5, 'sine', n.d, 0.24);
      }, Math.round(del * 1000));
      this.introTimeouts.push(t);
      del += n.d * 0.65;
    });
  }

  public stopIntroTheme(): void {
    this.introTimeouts.forEach((t) => clearTimeout(t));
    this.introTimeouts = [];
  }

  public startTensionAmbience(rawLevel = 1): void {
    if (this.muted) return;
    this.stopTensionAmbience();
    const tier = Math.max(1, Math.min(15, Math.ceil((Math.min(100, Math.max(1, rawLevel)) / 100) * 15)));
    const tempo = tier > 10 ? 680 : tier > 5 ? 780 : 880;
    let step = 0;
    const notes = [73.42, 87.31, 98.0, 110.0, 116.5, 110.0, 98.0, 87.31];
    this.tensionTimer = setInterval(() => {
      if (this.muted) return;
      const note = notes[step % notes.length];
      step++;
      this.playTone(note, 'sawtooth', 0.32, 0.08);
      if (step % 2 === 0) {
        this.playTone(60, 'sine', 0.15, 0.16);
      }
    }, tempo);
  }

  public stopTensionAmbience(): void {
    if (this.tensionTimer) {
      clearInterval(this.tensionTimer);
      this.tensionTimer = null;
    }
  }

  public playQuestionIntro(): void {
    this.playTone(220, 'triangle', 0.22, 0.18, 0);
    this.playTone(330, 'sine', 0.28, 0.16, 0.1);
  }

  public playSelectAnswer(): void {
    this.playTone(440, 'triangle', 0.14, 0.18, 0);
    this.playTone(660, 'sine', 0.18, 0.14, 0.07);
  }

  public playCorrect(): void {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      this.playTone(f, 'triangle', 0.65, 0.2, i * 0.09);
    });
  }

  public playMilestoneWin(): void {
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
      this.playTone(f, 'triangle', 0.75, 0.22, i * 0.09);
    });
  }

  public playJackpotWin(): void {
    [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98].forEach((f, i) => {
      this.playTone(f, 'triangle', 0.9, 0.25, i * 0.11);
      this.playTone(f * 0.5, 'sine', 0.9, 0.2, i * 0.11);
    });
  }

  public playWrong(): void {
    this.playTone(180, 'sawtooth', 0.55, 0.25, 0);
    this.playTone(130, 'sawtooth', 0.75, 0.3, 0.18);
  }

  public playClockTick(urgent = false): void {
    this.playTone(urgent ? 960 : 760, 'sine', 0.05, urgent ? 0.16 : 0.09);
  }

  public playHeartbeat(intensity = 1): void {
    this.playTone(65, 'sine', 0.12, 0.14 * intensity, 0);
    this.playTone(58, 'sine', 0.14, 0.11 * intensity, 0.16);
  }

  public playLifeline(): void {
    this.playTone(587.33, 'sine', 0.28, 0.2, 0);
    this.playTone(880, 'triangle', 0.38, 0.22, 0.14);
  }
}

export const sounds = new SoundEffectsManager();

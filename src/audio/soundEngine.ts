class ProceduralSoundEngine {
  private ctx: AudioContext | null = null;
  public muted = false;
  public musicEnabled = true;
  private musicTimer: number | null = null;
  private musicStep = 0;

  private ensureContext(): AudioContext | null {
    if (this.muted) return null;
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public startMusic() {
    if (this.musicTimer !== null || typeof window === 'undefined') return;
    // Cheerful, clean retro-medical chiptune/synth pulse (136 BPM eighth-note step ~220ms)
    const bassPattern = [130.81, 130.81, 164.81, 196.0, 146.83, 146.83, 174.61, 196.0];
    const leadPattern = [523.25, 0, 659.25, 783.99, 659.25, 587.33, 523.25, 659.25];

    this.musicTimer = window.setInterval(() => {
      if (this.muted || !this.musicEnabled) return;
      const ctx = this.ensureContext();
      if (!ctx || ctx.state !== 'running') return;

      const step = this.musicStep % bassPattern.length;
      this.musicStep += 1;

      const bassFreq = bassPattern[step];
      if (bassFreq > 0) {
        this.playTone(bassFreq, bassFreq, 0.14, 'triangle', 0.032);
      }
      const leadFreq = leadPattern[step];
      if (leadFreq > 0) {
        this.playTone(leadFreq, leadFreq, 0.11, 'sine', 0.022);
      }
    }, 220);
  }

  public stopMusic() {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  public setMusicEnabled(enabled: boolean) {
    this.musicEnabled = enabled;
    if (enabled) {
      this.ensureContext();
      this.startMusic();
    }
  }

  private playTone(
    freqStart: number,
    freqEnd: number,
    duration: number,
    type: OscillatorType = 'sine',
    gainLevel = 0.14,
    delay = 0,
  ) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(20, freqEnd),
        now + duration,
      );
    }
    gain.gain.setValueAtTime(gainLevel, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  jump() {
    this.playTone(260, 560, 0.14, 'triangle', 0.13);
  }

  doubleJump() {
    this.playTone(390, 780, 0.14, 'sine', 0.13);
  }

  spring() {
    this.playTone(220, 880, 0.24, 'triangle', 0.15);
  }

  atp() {
    this.playTone(880, 880, 0.06, 'sine', 0.11, 0);
    this.playTone(1318, 1318, 0.12, 'sine', 0.11, 0.055);
  }

  medkit() {
    this.playTone(523, 523, 0.08, 'triangle', 0.12, 0);
    this.playTone(659, 659, 0.08, 'triangle', 0.12, 0.08);
    this.playTone(784, 784, 0.08, 'triangle', 0.12, 0.16);
    this.playTone(1046, 1046, 0.18, 'triangle', 0.14, 0.24);
  }

  checkpoint() {
    this.playTone(659.25, 659.25, 0.08, 'triangle', 0.12, 0);
    this.playTone(783.99, 783.99, 0.08, 'triangle', 0.12, 0.08);
    this.playTone(1046.5, 1046.5, 0.2, 'triangle', 0.14, 0.16);
  }

  blockBump() {
    this.playTone(210, 140, 0.1, 'square', 0.08);
  }

  quizOpen() {
    this.playTone(440, 660, 0.1, 'sine', 0.11, 0);
    this.playTone(660, 880, 0.14, 'sine', 0.11, 0.09);
  }

  quizCorrect() {
    this.playTone(523.25, 523.25, 0.09, 'triangle', 0.14, 0);
    this.playTone(659.25, 659.25, 0.09, 'triangle', 0.14, 0.09);
    this.playTone(783.99, 783.99, 0.11, 'triangle', 0.14, 0.18);
    this.playTone(1046.5, 1046.5, 0.24, 'triangle', 0.16, 0.28);
  }

  quizWrong() {
    this.playTone(280, 210, 0.16, 'sawtooth', 0.09, 0);
    this.playTone(200, 140, 0.24, 'sawtooth', 0.09, 0.16);
  }

  stomp() {
    this.playTone(320, 110, 0.12, 'triangle', 0.16);
  }

  zap() {
    this.playTone(960, 240, 0.14, 'sawtooth', 0.11);
  }

  freeze() {
    this.playTone(1200, 620, 0.16, 'sine', 0.1, 0);
    this.playTone(1600, 900, 0.14, 'triangle', 0.08, 0.05);
  }

  laser() {
    this.playTone(1400, 420, 0.11, 'square', 0.09);
  }

  slap() {
    this.playTone(180, 95, 0.08, 'square', 0.08);
  }

  warp() {
    this.playTone(300, 950, 0.28, 'sine', 0.13, 0);
    this.playTone(450, 1200, 0.28, 'triangle', 0.11, 0.08);
  }

  powerDown() {
    this.playTone(620, 180, 0.28, 'sawtooth', 0.11);
  }

  hurt() {
    this.playTone(260, 85, 0.26, 'sawtooth', 0.13);
  }

  marioDeath() {
    this.playTone(587, 587, 0.09, 'square', 0.11, 0.0);
    this.playTone(659, 659, 0.09, 'square', 0.11, 0.10);
    this.playTone(622, 622, 0.09, 'square', 0.11, 0.20);
    this.playTone(587, 587, 0.11, 'square', 0.11, 0.30);
    this.playTone(494, 494, 0.11, 'square', 0.11, 0.43);
    this.playTone(440, 392, 0.13, 'square', 0.11, 0.56);
    this.playTone(349, 261, 0.28, 'triangle', 0.14, 0.71);
  }

  levelClear() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((n, idx) => {
      this.playTone(n, n, 0.16, 'triangle', 0.14, idx * 0.1);
    });
  }
}

export const soundEngine = new ProceduralSoundEngine();

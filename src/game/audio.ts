class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;

  public setMuted(muted: boolean) {
    this.muted = muted;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public unlock() {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  private tone(
    freq: number,
    duration: number,
    type: OscillatorType = 'square',
    volume = 0.08,
    delay = 0,
    endFreq?: number
  ) {
    if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playGrabCorrect() {
    const jitter = 0.96 + Math.random() * 0.08;
    this.tone(523 * jitter, 0.09, 'triangle', 0.12, 0);
    this.tone(659 * jitter, 0.12, 'triangle', 0.11, 0.06);
  }

  public playSetComplete() {
    this.tone(523, 0.1, 'triangle', 0.13, 0);
    this.tone(659, 0.1, 'triangle', 0.13, 0.08);
    this.tone(784, 0.12, 'triangle', 0.13, 0.16);
    this.tone(1046, 0.24, 'triangle', 0.14, 0.24);
  }

  public playGrabWrong() {
    this.tone(210, 0.14, 'sawtooth', 0.07, 0, 140);
    this.tone(160, 0.16, 'sawtooth', 0.06, 0.08, 120);
  }

  public playStep() {
    const jitter = 0.92 + Math.random() * 0.16;
    this.tone(135 * jitter, 0.035, 'triangle', 0.022, 0, 90);
  }

  public playStart() {
    this.tone(392, 0.09, 'square', 0.06, 0);
    this.tone(523, 0.09, 'square', 0.06, 0.07);
    this.tone(659, 0.15, 'square', 0.07, 0.14);
  }

  public playTick() {
    this.tone(880, 0.05, 'triangle', 0.06, 0);
  }

  public playWin() {
    const notes = [523, 659, 784, 659, 1046];
    const times = [0, 0.1, 0.2, 0.3, 0.4];
    notes.forEach((n, i) => {
      this.tone(n, i === notes.length - 1 ? 0.38 : 0.12, 'triangle', 0.13, times[i]);
    });
  }

  public playLose() {
    this.tone(392, 0.16, 'triangle', 0.1, 0);
    this.tone(349, 0.16, 'triangle', 0.1, 0.14);
    this.tone(294, 0.28, 'triangle', 0.1, 0.28);
  }
}

export const soundEngine = new SoundEngine();

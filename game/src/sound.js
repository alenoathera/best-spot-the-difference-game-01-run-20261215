/**
 * Procedural Web Audio API sound effects (no external audio assets required).
 */
export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  ensureContext() {
    if (this.muted) {
      return null;
    }
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (AudioCtor) {
        this.ctx = new AudioCtor();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  playTone(freq, duration, type = 'sine', gainPeak = 0.14, delay = 0, endFreq = null) {
    const ctx = this.ensureContext();
    if (!ctx) {
      return;
    }
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playFind(streak = 1) {
    const step = Math.min(streak - 1, 6);
    const root = 523.25 * Math.pow(1.06, step);
    this.playTone(root, 0.14, 'triangle', 0.16, 0);
    this.playTone(root * 1.25, 0.22, 'sine', 0.15, 0.06);
  }

  playMiss() {
    this.playTone(195, 0.16, 'sawtooth', 0.09, 0, 130);
    this.playTone(145, 0.18, 'triangle', 0.08, 0.05, 105);
  }

  playHint() {
    this.playTone(659.25, 0.15, 'sine', 0.1, 0);
    this.playTone(880, 0.22, 'sine', 0.09, 0.08);
  }

  playVictory() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      this.playTone(freq, 0.28, 'triangle', 0.14, idx * 0.09);
    });
  }

  playTimeUp() {
    this.playTone(330, 0.22, 'sawtooth', 0.09, 0, 220);
    this.playTone(220, 0.35, 'sawtooth', 0.09, 0.18, 146.8);
  }
}

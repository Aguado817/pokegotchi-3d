const MUTE_KEY = 'pokegotchi_muted_v1';

class SoundManager {
  constructor() {
    this.ctx = null;
    this.muted = localStorage.getItem(MUTE_KEY) === 'true';
  }

  ensureContext() {
    if (this.muted) return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setMuted(value) {
    this.muted = Boolean(value);
    localStorage.setItem(MUTE_KEY, String(this.muted));
  }

  toggleMute() {
    this.setMuted(!this.muted);
    if (!this.muted) {
      this.playTone(660, 0.08, 'sine', 0.08);
    }
    return this.muted;
  }

  playTone(freq, duration = 0.14, type = 'sine', volume = 0.1, delay = 0, endFreq = null) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const start = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), start + duration);
    }

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(start);
    osc.stop(start + duration + 0.02);
  }

  playPet(isEgg = false) {
    if (isEgg) {
      this.playTone(320, 0.12, 'triangle', 0.09, 0, 440);
      this.playTone(460, 0.14, 'sine', 0.08, 0.08, 560);
      return;
    }
    this.playTone(587.33, 0.12, 'sine', 0.09, 0, 659.25);
    this.playTone(783.99, 0.18, 'sine', 0.09, 0.09, 880);
  }

  playEat() {
    this.playTone(260, 0.09, 'triangle', 0.11, 0, 170);
    this.playTone(310, 0.09, 'triangle', 0.11, 0.14, 200);
    this.playTone(620, 0.14, 'sine', 0.06, 0.26, 760);
  }

  playClean() {
    const notes = [420, 540, 680, 840, 1020];
    notes.forEach((n, i) => {
      this.playTone(n, 0.11, 'sine', 0.07, i * 0.07, n * 1.25);
    });
  }

  playExplore(foundStone = false) {
    this.playTone(220, 0.08, 'triangle', 0.08, 0, 260);
    this.playTone(260, 0.08, 'triangle', 0.08, 0.12, 310);
    if (foundStone) {
      this.playTone(587.33, 0.14, 'sine', 0.1, 0.25);
      this.playTone(880, 0.24, 'sine', 0.1, 0.36);
    } else {
      this.playTone(392, 0.14, 'sine', 0.07, 0.26, 330);
    }
  }

  playSleep(isSleeping) {
    if (isSleeping) {
      this.playTone(523.25, 0.22, 'sine', 0.08, 0, 392);
      this.playTone(392, 0.3, 'sine', 0.07, 0.18, 293.66);
    } else {
      this.playTone(392, 0.14, 'sine', 0.08, 0, 523.25);
      this.playTone(659.25, 0.2, 'sine', 0.08, 0.12, 783.99);
    }
  }

  playHatch() {
    this.playTone(200, 0.12, 'square', 0.05, 0, 140);
    this.playTone(240, 0.12, 'square', 0.05, 0.16, 160);
    const fanfare = [523.25, 659.25, 783.99, 1046.5];
    fanfare.forEach((n, i) => {
      this.playTone(n, 0.22, 'triangle', 0.09, 0.36 + i * 0.1);
    });
  }

  playEvolution() {
    const steps = [392, 440, 493.88, 587.33, 659.25, 783.99, 880, 1046.5];
    steps.forEach((n, i) => {
      this.playTone(n, 0.16, 'sine', 0.085, i * 0.09, n * 1.06);
    });
  }

  playFarewell() {
    const chord = [523.25, 659.25, 783.99, 987.77, 1174.66];
    chord.forEach((n, i) => {
      this.playTone(n, 0.45, 'sine', 0.08, i * 0.16, n * 1.08);
    });
  }
}

export const sound = new SoundManager();
export class AudioSystem {
  constructor() {
    this.ctx = null;
    this.soundEnabled = true;
    this.musicEnabled = true;
    this.musicNodes = null;
    this.musicPlaying = false;
  }

  ensureContext() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      return this.ctx;
    } catch {
      return null;
    }
  }

  applySettings(settings) {
    this.soundEnabled = settings.soundEnabled !== false;
    this.musicEnabled = settings.musicEnabled !== false;
    if (!this.musicEnabled) {
      this.stopMusic();
    }
  }

  startAmbientMusic() {
    if (!this.musicEnabled || this.musicPlaying) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    try {
      // Soft pentatonic tanpura-like drone (Sa - Pa - Sa) at very low volume
      const master = ctx.createGain();
      master.gain.value = 0.032;
      master.connect(ctx.destination);

      const freqs = [130.81, 196.0, 261.63]; // C3, G3, C4
      const oscillators = freqs.map((f, idx) => {
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        osc.type = idx === 1 ? 'triangle' : 'sine';
        osc.frequency.value = f;
        filter.type = 'lowpass';
        filter.frequency.value = 420;
        osc.connect(filter);
        filter.connect(master);
        osc.start();
        return osc;
      });

      this.musicNodes = { master, oscillators };
      this.musicPlaying = true;
    } catch {
      // Ignore audio errors on restricted devices
    }
  }

  stopMusic() {
    if (!this.musicPlaying || !this.musicNodes) return;
    try {
      this.musicNodes.oscillators.forEach((osc) => {
        try {
          osc.stop();
        } catch {
          // ignore
        }
      });
      this.musicNodes.master.disconnect();
    } catch {
      // ignore
    }
    this.musicNodes = null;
    this.musicPlaying = false;
  }

  playTone(freq, duration = 0.16, type = 'sine', volume = 0.08, delay = 0) {
    if (!this.soundEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(volume, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch {
      // ignore
    }
  }

  playClick() {
    this.playTone(520, 0.07, 'triangle', 0.05);
  }

  playDiscovery() {
    // Gentle ascending Indian pentatonic chime (C5 - E5 - G5 - C6)
    this.playTone(523.25, 0.22, 'sine', 0.07, 0);
    this.playTone(659.25, 0.22, 'sine', 0.07, 0.08);
    this.playTone(783.99, 0.34, 'triangle', 0.07, 0.16);
  }

  playQuestComplete() {
    this.playTone(440, 0.2, 'triangle', 0.07, 0);
    this.playTone(554.37, 0.2, 'triangle', 0.07, 0.09);
    this.playTone(659.25, 0.25, 'triangle', 0.08, 0.18);
    this.playTone(880, 0.45, 'sine', 0.09, 0.28);
  }

  playPuzzleError() {
    this.playTone(210, 0.18, 'sawtooth', 0.045, 0);
    this.playTone(175, 0.22, 'sawtooth', 0.045, 0.1);
  }

  playChamberUnlock() {
    this.playTone(146.83, 0.45, 'triangle', 0.09, 0);
    this.playTone(220.0, 0.45, 'triangle', 0.08, 0.12);
    this.playTone(293.66, 0.5, 'sine', 0.08, 0.24);
    this.playTone(440.0, 0.65, 'sine', 0.09, 0.38);
  }
}

export const audioSystem = new AudioSystem();

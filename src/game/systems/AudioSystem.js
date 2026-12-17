export class AudioSystem {
  constructor() {
    this.ctx = null;
    this.soundEnabled = true;
    this.musicEnabled = true;
    this.musicNodes = null;
    this.musicPlaying = false;
    this.birdTimer = null;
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
      // 1. Soft pentatonic tanpura-like drone (C3 - G3 - C4)
      const master = ctx.createGain();
      master.gain.value = 0.028;
      master.connect(ctx.destination);

      const freqs = [130.81, 196.0, 261.63];
      const oscillators = freqs.map((f, idx) => {
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        osc.type = idx === 1 ? 'triangle' : 'sine';
        osc.frequency.value = f;
        filter.type = 'lowpass';
        filter.frequency.value = 390;
        osc.connect(filter);
        filter.connect(master);
        osc.start();
        return osc;
      });

      // 2. Subtle filtered forest breeze noise
      const bufferSize = ctx.sampleRate * 2;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = Math.random() * 2 - 1;
      }
      const windSource = ctx.createBufferSource();
      windSource.buffer = noiseBuffer;
      windSource.loop = true;

      const windFilter = ctx.createBiquadFilter();
      windFilter.type = 'bandpass';
      windFilter.frequency.value = 420;
      windFilter.Q.value = 1.6;

      const windGain = ctx.createGain();
      windGain.gain.value = 0.012;

      windSource.connect(windFilter);
      windFilter.connect(windGain);
      windGain.connect(ctx.destination);
      windSource.start();

      // 3. Occasional distant forest bird / temple flute motif
      this.birdTimer = window.setInterval(() => {
        if (!this.musicEnabled || !this.musicPlaying) return;
        const base = 1174 + Math.random() * 350;
        this.playAmbientChirp(base, 0.018);
      }, 7500);

      this.musicNodes = { master, oscillators, windSource, windGain };
      this.musicPlaying = true;
    } catch {
      // Ignore audio errors on restricted devices
    }
  }

  playAmbientChirp(freq, vol = 0.016) {
    if (!this.musicEnabled || !this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.18, now + 0.08);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.94, now + 0.22);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(vol, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.26);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.28);
    } catch {
      // ignore
    }
  }

  stopMusic() {
    if (this.birdTimer) {
      window.clearInterval(this.birdTimer);
      this.birdTimer = null;
    }
    if (!this.musicPlaying || !this.musicNodes) return;
    try {
      this.musicNodes.oscillators.forEach((osc) => {
        try {
          osc.stop();
        } catch {}
      });
      try {
        this.musicNodes.windSource?.stop();
      } catch {}
      this.musicNodes.master.disconnect();
      this.musicNodes.windGain?.disconnect();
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

  playInscription() {
    this.playTone(392.0, 0.28, 'sine', 0.06, 0);
    this.playTone(523.25, 0.32, 'triangle', 0.055, 0.1);
  }

  playDiscovery() {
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
    this.playTone(110.0, 0.55, 'triangle', 0.09, 0);
    this.playTone(164.81, 0.45, 'triangle', 0.08, 0.12);
    this.playTone(293.66, 0.5, 'sine', 0.08, 0.26);
    this.playTone(440.0, 0.65, 'sine', 0.09, 0.4);
  }
}

export const audioSystem = new AudioSystem();

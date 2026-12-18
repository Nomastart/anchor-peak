// Foley-grade procedural audio synthesizer for "一钉登顶"
// Synthesizes crisp metallic piton-into-stone strikes, aerodynamic wind-resistance leaps,
// and grounded boot-on-rock landings using WebAudio noise buffers & biquad filters (0 KB footprint!).

class SoundManager {
  constructor() {
    this.ctx = null;
    this.noiseBuffer = null;
    this.muted = false;
    this.bgm = null;
    this.bgmStarted = false;
  }

  ensureContext() {
    if (this.muted) return null;
    if (!this.ctx) {
      try {
        if (typeof wx !== 'undefined' && typeof wx.createWebAudioContext === 'function') {
          this.ctx = wx.createWebAudioContext();
        } else if (typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext)) {
          const AC = window.AudioContext || window.webkitAudioContext;
          this.ctx = new AC();
        }
      } catch (e) {
        this.ctx = null;
      }
    }
    if (this.ctx && this.ctx.state === 'suspended' && typeof this.ctx.resume === 'function') {
      try { this.ctx.resume(); } catch (e) {}
    }
    if (this.ctx && !this.noiseBuffer) {
      this.noiseBuffer = this.createNoiseBuffer(this.ctx, 1.0);
    }
    return this.ctx;
  }

  createNoiseBuffer(ctx, seconds) {
    try {
      const sampleRate = ctx.sampleRate || 44100;
      const len = Math.floor(sampleRate * seconds);
      const buf = ctx.createBuffer(1, len, sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      return buf;
    } catch (e) {
      return null;
    }
  }

  tryStartBgm() {
    if (this.bgmStarted || this.muted) return;
    this.bgmStarted = true;
    try {
      if (typeof wx !== 'undefined' && typeof wx.createInnerAudioContext === 'function') {
        const audio = wx.createInnerAudioContext();
        audio.src = 'assets/bgm.mp3';
        audio.loop = true;
        audio.volume = 0.40;
        audio.onError(() => {});
        audio.play();
        this.bgm = audio;
      }
    } catch (e) {}
  }

  playTone(freq, duration, type, volume, delay, endFreq) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime + (delay || 0);
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
      }
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(volume || 0.14, now + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch (e) {}
  }

  // Filtered noise burst for foley (stone chips, wind drag, gravel landing)
  playNoise(duration, filterType, startFreq, endFreq, q, volume, delay) {
    const ctx = this.ensureContext();
    if (!ctx || !this.noiseBuffer) return;
    try {
      const now = ctx.currentTime + (delay || 0);
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;

      const filter = ctx.createBiquadFilter();
      filter.type = filterType || 'bandpass';
      filter.Q.setValueAtTime(q || 1.5, now);
      filter.frequency.setValueAtTime(startFreq || 1200, now);
      if (endFreq) {
        filter.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
      }

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(volume || 0.15, now + Math.min(0.025, duration * 0.25));
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start(now);
      src.stop(now + duration + 0.02);
    } catch (e) {}
  }

  // 1. Rope whipping outward ("唰!" sharp air whip)
  playShoot() {
    this.tryStartBgm();
    this.playNoise(0.11, 'bandpass', 750, 2200, 1.8, 0.12, 0);
    this.playTone(320, 0.09, 'triangle', 0.05, 0, 640);
  }

  // 2. Sharp steel piton hammering into rock wall ("铿咔!" sharp metallic bite + stone chip + rock thud)
  playEmbed(isSmallBonus) {
    const pitch = isSmallBonus ? 1.15 : 1.0;
    // Layer A: Instantaneous crisp stone-chip crack (18ms)
    this.playNoise(0.032, 'highpass', 2400, 4200, 1.2, 0.24, 0);
    // Layer B: Sharp inharmonic hardened-steel ring ("铿!")
    this.playTone(2320 * pitch, 0.17, 'triangle', 0.15, 0, 2240 * pitch);
    this.playTone(3690 * pitch, 0.13, 'sine', 0.11, 0, 3580 * pitch);
    this.playTone(5280 * pitch, 0.08, 'sine', 0.07, 0.003, 5050 * pitch);
    // Layer C: Solid rock impact thud (gives weight like iron biting into cliff)
    this.playTone(175, 0.055, 'triangle', 0.20, 0, 58);
  }

  // 3. Dynamic upward leap with rising tension + headwind/air resistance ("嗖呼——!")
  playLeap(isPerfect, combo, durationSec) {
    const dur = Math.max(0.24, Math.min(0.45, durationSec || 0.30));
    // Layer A: Rising launch impulse (taut rope pulling you upward)
    this.playTone(170, dur * 0.65, 'sine', 0.10, 0, 520);
    // Layer B: Headwind / aerodynamic drag sweeping upward then catching air resistance!
    this.playNoise(dur * 0.55, 'bandpass', 420, 1750, 2.2, 0.16, 0);
    this.playNoise(dur * 0.65, 'bandpass', 1650, 520, 1.6, 0.13, dur * 0.32);
    // Layer C: Subtle crisp glint if Perfect leap
    if (isPerfect) {
      const scale = [659.25, 783.99, 880.0, 1046.5, 1174.66];
      const note = scale[Math.min(scale.length - 1, Math.max(0, (combo || 1) - 1))];
      this.playTone(note, 0.20, 'sine', 0.07, 0.03);
    }
  }

  // 4. Grounded boot-on-stone landing ("哒嚓!" firm stone footfall + gravel scrape)
  playLand(isSmallBonus) {
    // Firm boot-on-cliff impact thud
    this.playTone(155, 0.075, 'triangle', 0.24, 0, 48);
    this.playTone(92, 0.09, 'sine', 0.18, 0, 38);
    // Short gritty stone-gravel foot grip sound
    this.playNoise(0.065, 'bandpass', 1500, 680, 1.2, 0.18, 0.005);
    // Small bonus glint if landed on +1 piton rock
    if (isSmallBonus) {
      this.playTone(1046.5, 0.18, 'sine', 0.09, 0.05);
      this.playTone(1318.5, 0.24, 'sine', 0.09, 0.11);
    }
  }

  // 5. Missed timing / rope snap-slip
  playMiss() {
    this.playNoise(0.08, 'highpass', 1800, 900, 1.0, 0.16, 0);
    this.playTone(230, 0.22, 'sawtooth', 0.08, 0.01, 95);
  }

  // 6. Cracked rock shattering into stone fragments
  playCrackBreak() {
    this.playNoise(0.18, 'bandpass', 1200, 360, 1.1, 0.22, 0);
    this.playTone(150, 0.14, 'triangle', 0.16, 0, 52);
    this.playNoise(0.14, 'highpass', 2200, 900, 1.0, 0.12, 0.06);
  }

  // 7. Camp upgrade chosen
  playUpgrade() {
    this.playTone(523.25, 0.22, 'sine', 0.10, 0);
    this.playTone(659.25, 0.22, 'sine', 0.10, 0.06);
    this.playTone(783.99, 0.34, 'sine', 0.11, 0.12);
  }

  // 8. Summit victory chord
  playVictory() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((n, i) => {
      this.playTone(n, 0.52, 'sine', 0.10, i * 0.085);
    });
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { SoundManager };
} else if (typeof window !== 'undefined') {
  window.SoundManager = SoundManager;
}

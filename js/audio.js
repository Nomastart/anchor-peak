// Foley + 4-Peak Adaptive Ambient & Generative BGM Engine for "一钉登顶"
// Each mountain peak (0: Mt. Tai, 1: Mt. Hua, 2: Matterhorn, 3: Everest) has:
//   - Its own tailored environmental wind/atmosphere soundscape
//   - Its own musical scale, instrument timbre, and gentle procedural BGM loop
//   - Optional MP3 override: if assets/bgm_0.mp3 .. bgm_3.mp3 exist, plays them automatically!

const PEAK_THEMES = [
  {
    // 0: 泰山 · 东岳晨岚 — gentle morning valley breeze + serene East-Asian pentatonic felt-piano / guzheng
    id: 0,
    windFreqMin: 260, windFreqMax: 460, windQ: 1.4, windVol: 0.032, windLfoHz: 0.16,
    stepMs: 920,
    scale: [261.63, 293.66, 329.63, 392.00, 440.00, 523.25, 587.33, 659.25], // C major pentatonic
    padChord: [130.81, 196.00], // C3 + G3 warm open fifth
    leadType: 'triangle', leadVol: 0.055, leadDecay: 1.35, padVol: 0.028
  },
  {
    // 1: 华山 · 暮霞热气流 — warm rising thermal breeze + rhythmic tropical/dusk marimba & warm pad
    id: 1,
    windFreqMin: 200, windFreqMax: 410, windQ: 1.1, windVol: 0.042, windLfoHz: 0.24,
    stepMs: 660,
    scale: [293.66, 329.63, 369.99, 440.00, 493.88, 587.33, 659.25, 739.99], // D warm Lydian/pentatonic feel
    padChord: [146.83, 220.00], // D3 + A3
    leadType: 'sine', leadVol: 0.068, leadDecay: 0.52, padVol: 0.032, tropicalPluck: true
  },
  {
    // 2: 马特洪峰 · 冰川风雪 — crisp howling alpine wind + crystalline ice-bell / celesta arpeggios
    id: 2,
    windFreqMin: 580, windFreqMax: 1320, windQ: 3.2, windVol: 0.048, windLfoHz: 0.21,
    stepMs: 820,
    scale: [440.00, 493.88, 523.25, 659.25, 783.99, 880.00, 987.77, 1046.50], // A minor crystalline high register
    padChord: [220.00, 261.63], // A3 + C4 cool icy pad
    leadType: 'sine', leadVol: 0.052, leadDecay: 1.65, padVol: 0.025, crystalline: true
  },
  {
    // 3: 珠穆朗玛 · 日照金山 — vast high-altitude roaring wind + solemn deep drone + sacred high chimes
    id: 3,
    windFreqMin: 340, windFreqMax: 980, windQ: 2.4, windVol: 0.058, windLfoHz: 0.14,
    stepMs: 1050,
    scale: [246.94, 293.66, 369.99, 440.00, 493.88, 587.33, 739.99, 880.00], // B minor / sacred fifths
    padChord: [123.47, 185.00], // B2 + F#3 deep majestic cello drone
    leadType: 'triangle', leadVol: 0.056, leadDecay: 1.9, padVol: 0.038, sacred: true
  }
];

class SoundManager {
  constructor() {
    this.ctx = null;
    this.noiseBuffer = null;
    this.muted = false;

    this.currentPeakId = 0;
    this.ambientStarted = false;
    this.windNodes = null;
    this.bgmTimer = null;
    this.bgmStep = 0;
    this.mp3Bgm = null;
    this.usingMp3ForPeak = -1;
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
      this.noiseBuffer = this.createNoiseBuffer(this.ctx, 2.5);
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

  toggleMute() {
    this.muted = !this.muted;
    if (this.muted) {
      this.stopAmbientAndBgm();
    } else {
      this.setPeakTheme(this.currentPeakId, true);
    }
    return this.muted;
  }

  // Switch active peak theme (called on homepage stage switch & on entering a stage!)
  setPeakTheme(peakId, forceRestart) {
    const id = Math.max(0, Math.min(PEAK_THEMES.length - 1, peakId || 0));
    const changed = (id !== this.currentPeakId) || !this.ambientStarted || forceRestart;
    this.currentPeakId = id;
    if (this.muted || !changed) return;

    const ctx = this.ensureContext();
    if (!ctx) return;

    this.ambientStarted = true;
    const theme = PEAK_THEMES[id];
    this.startPeakWind(ctx, theme);
    this.startPeakMusic(theme);
  }

  stopAmbientAndBgm() {
    this.ambientStarted = false;
    if (this.bgmTimer) {
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
    if (this.windNodes) {
      try { this.windNodes.src.stop(); } catch (e) {}
      try { this.windNodes.lfo.stop(); } catch (e) {}
      this.windNodes = null;
    }
    if (this.mp3Bgm) {
      try { this.mp3Bgm.stop(); } catch (e) {}
      this.mp3Bgm = null;
      this.usingMp3ForPeak = -1;
    }
  }

  // Continuous tailored mountain wind & atmosphere bed
  startPeakWind(ctx, theme) {
    if (this.windNodes) {
      try {
        const now = ctx.currentTime;
        this.windNodes.gain.gain.cancelScheduledValues(now);
        this.windNodes.gain.gain.linearRampToValueAtTime(0.0001, now + 0.25);
        const old = this.windNodes;
        setTimeout(() => {
          try { old.src.stop(); old.lfo.stop(); } catch (e) {}
        }, 300);
      } catch (e) {}
      this.windNodes = null;
    }

    if (!this.noiseBuffer) return;
    try {
      const now = ctx.currentTime;
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      src.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.Q.setValueAtTime(theme.windQ, now);
      const midFreq = (theme.windFreqMin + theme.windFreqMax) / 2;
      const freqSpan = (theme.windFreqMax - theme.windFreqMin) / 2;
      filter.frequency.setValueAtTime(midFreq, now);

      // Slow organic breathing wind LFO modulating filter frequency!
      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(theme.windLfoHz, now);
      const lfoGain = ctx.createGain();
      lfoGain.gain.setValueAtTime(freqSpan, now);
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(theme.windVol, now + 0.9);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      src.start(now);
      lfo.start(now);
      this.windNodes = { src, lfo, filter, gain };
    } catch (e) {}
  }

  // Per-peak generative minimalist music (or plays assets/bgm_<id>.mp3 if supplied!)
  startPeakMusic(theme) {
    if (this.bgmTimer) {
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
    if (this.mp3Bgm && this.usingMp3ForPeak !== theme.id) {
      try { this.mp3Bgm.stop(); } catch (e) {}
      this.mp3Bgm = null;
      this.usingMp3ForPeak = -1;
    }

    // Try optional per-peak Flow Music MP3 in WeChat (assets/bgm_0.mp3 .. bgm_3.mp3)
    let startedMp3 = false;
    try {
      if (typeof wx !== 'undefined' && typeof wx.createInnerAudioContext === 'function') {
        const audio = wx.createInnerAudioContext();
        audio.src = `assets/bgm_${theme.id}.mp3`;
        audio.loop = true;
        audio.volume = 0.42;
        audio.onPlay(() => {
          this.usingMp3ForPeak = theme.id;
          if (this.bgmTimer) { clearInterval(this.bgmTimer); this.bgmTimer = null; }
        });
        audio.onError(() => { /* fallback smoothly to procedural music below */ });
        audio.play();
        this.mp3Bgm = audio;
        startedMp3 = false; // keep procedural running until onPlay confirms mp3 exists
      }
    } catch (e) {}

    if (!startedMp3) {
      this.bgmStep = 0;
      const playStep = () => {
        if (this.muted || !this.ambientStarted || this.usingMp3ForPeak === theme.id) return;
        const step = this.bgmStep++;
        const scale = theme.scale;

        // Every 8 steps, swell warm/deep pad chord matching the mountain's mood
        if (step % 8 === 0) {
          for (const f of theme.padChord) {
            this.playSoftPad(f, (theme.stepMs / 1000) * 7.5, theme.padVol);
          }
        }

        // Melodic motif tailored to each peak (leaves calm breathing rests!)
        const pattern = theme.tropicalPluck
          ? [0, 2, 4, -1, 5, 3, 4, 1, 2, 5, 6, -1, 4, 2, 0, -1] // warm bouncy marimba groove
          : (theme.crystalline
            ? [0, -1, 4, 6, -1, 5, 2, -1, 7, -1, 4, 3, -1, 1, -1, -1] // sparse alpine sparkle
            : (theme.sacred
              ? [0, -1, -1, 4, -1, 5, -1, -1, 7, -1, 4, -1, 2, -1, 0, -1] // solemn Everest horizon
              : [0, 2, -1, 4, 5, -1, 3, 2, 4, -1, 6, 5, 4, -1, 2, -1])); // serene Mt. Tai pentatonic

        const noteIdx = pattern[step % pattern.length];
        if (noteIdx >= 0) {
          const freq = scale[noteIdx % scale.length];
          this.playTone(freq, theme.leadDecay, theme.leadType, theme.leadVol, 0);
          if (theme.crystalline) {
            // Icy octave shimmer
            this.playTone(freq * 2, theme.leadDecay * 0.7, 'sine', theme.leadVol * 0.35, 0.02);
          } else if (theme.tropicalPluck) {
            // Warm wooden marimba overtone
            this.playTone(freq * 2, 0.14, 'triangle', theme.leadVol * 0.28, 0);
          } else if (theme.sacred) {
            // Fifth resonance
            this.playTone(freq * 1.5, theme.leadDecay * 0.85, 'sine', theme.leadVol * 0.3, 0.04);
          }
        }
      };

      playStep();
      this.bgmTimer = setInterval(playStep, theme.stepMs);
    }
  }

  playSoftPad(freq, duration, volume) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(volume, now + duration * 0.35);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.05);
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

  // ==================== FOLEY SFX ====================

  playShoot() {
    this.setPeakTheme(this.currentPeakId);
    this.playNoise(0.11, 'bandpass', 750, 2200, 1.8, 0.12, 0);
    this.playTone(320, 0.09, 'triangle', 0.05, 0, 640);
  }

  playEmbed(isSmallBonus) {
    const pitch = isSmallBonus ? 1.15 : 1.0;
    this.playNoise(0.032, 'highpass', 2400, 4200, 1.2, 0.24, 0);
    this.playTone(2320 * pitch, 0.17, 'triangle', 0.15, 0, 2240 * pitch);
    this.playTone(3690 * pitch, 0.13, 'sine', 0.11, 0, 3580 * pitch);
    this.playTone(5280 * pitch, 0.08, 'sine', 0.07, 0.003, 5050 * pitch);
    this.playTone(175, 0.055, 'triangle', 0.20, 0, 58);
  }

  playLeap(isPerfect, combo, durationSec) {
    const dur = Math.max(0.22, Math.min(0.42, durationSec || 0.28));
    this.playTone(175, dur * 0.58, 'sine', 0.09, 0, 520);
    this.playNoise(dur * 0.48, 'bandpass', 450, 1750, 2.2, 0.14, 0);
    this.playNoise(dur * 0.45, 'bandpass', 1600, 560, 1.6, 0.11, dur * 0.30);
    if (isPerfect) {
      const scale = [659.25, 783.99, 880.0, 1046.5, 1174.66];
      const note = scale[Math.min(scale.length - 1, Math.max(0, (combo || 1) - 1))];
      this.playTone(note, 0.18, 'sine', 0.06, 0.02);
    }
  }

  playLand(isSmallBonus) {
    this.playTone(260, 0.095, 'triangle', 0.38, 0, 82);
    this.playTone(145, 0.11, 'sine', 0.32, 0, 58);
    this.playNoise(0.042, 'bandpass', 1050, 420, 1.1, 0.38, 0);
    this.playNoise(0.085, 'highpass', 1900, 1100, 0.9, 0.22, 0.012);
    this.playTone(215, 0.065, 'triangle', 0.22, 0.055, 78);
    this.playNoise(0.045, 'bandpass', 1350, 520, 1.1, 0.20, 0.055);
    if (isSmallBonus) {
      this.playTone(1046.5, 0.18, 'sine', 0.09, 0.09);
      this.playTone(1318.5, 0.24, 'sine', 0.09, 0.15);
    }
  }

  playMiss() {
    this.playNoise(0.08, 'highpass', 1800, 900, 1.0, 0.16, 0);
    this.playTone(230, 0.22, 'sawtooth', 0.08, 0.01, 95);
  }

  playCrackBreak() {
    this.playNoise(0.18, 'bandpass', 1200, 360, 1.1, 0.22, 0);
    this.playTone(150, 0.14, 'triangle', 0.16, 0, 52);
    this.playNoise(0.14, 'highpass', 2200, 900, 1.0, 0.12, 0.06);
  }

  playUpgrade() {
    this.playTone(523.25, 0.22, 'sine', 0.10, 0);
    this.playTone(659.25, 0.22, 'sine', 0.10, 0.06);
    this.playTone(783.99, 0.34, 'sine', 0.11, 0.12);
  }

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

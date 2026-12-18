// Procedural minimalist audio synthesizer for "一钉登顶"
// Uses wx.createWebAudioContext() on WeChat Mini Game & AudioContext in browser (0 KB asset footprint!)
// Also automatically loops assets/bgm.mp3 via wx.createInnerAudioContext if present.

class SoundManager {
  constructor() {
    this.ctx = null;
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
    return this.ctx;
  }

  // Optional BGM starter (automatically plays assets/bgm.mp3 if you add one from Flow Music)
  tryStartBgm() {
    if (this.bgmStarted || this.muted) return;
    this.bgmStarted = true;
    try {
      if (typeof wx !== 'undefined' && typeof wx.createInnerAudioContext === 'function') {
        const audio = wx.createInnerAudioContext();
        audio.src = 'assets/bgm.mp3';
        audio.loop = true;
        audio.volume = 0.42;
        audio.onError(() => {}); // silently ignore if bgm.mp3 not added yet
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
      gain.gain.linearRampToValueAtTime(volume || 0.14, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch (e) {}
  }

  // 1. Rope shooting whoosh (light airy upward sweep)
  playShoot() {
    this.tryStartBgm();
    this.playTone(260, 0.13, 'triangle', 0.09, 0, 580);
  }

  // 2. Piton embedding into rock ("叮!" crisp metallic alpine chime)
  playEmbed(isSmallBonus) {
    const base = isSmallBonus ? 1174.66 : 987.77; // D6 or B5
    this.playTone(base, 0.24, 'sine', 0.14, 0);
    this.playTone(base * 1.5, 0.18, 'triangle', 0.06, 0.01);
  }

  // 3. Successful leap (warm pentatonic chime, rises slightly with combo!)
  playLeap(isPerfect, combo) {
    const scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5]; // C5 D5 E5 G5 A5 C6
    const idx = Math.min(scale.length - 1, Math.max(0, (combo || 1) - 1));
    const root = scale[idx];
    this.playTone(root, 0.26, 'sine', 0.13, 0);
    if (isPerfect) {
      this.playTone(root * 1.5, 0.34, 'sine', 0.11, 0.05);
    }
  }

  // 4. Missed timing / rope slip (soft low muted pluck)
  playMiss() {
    this.playTone(240, 0.20, 'triangle', 0.12, 0, 130);
  }

  // 5. Cracked rock shatter (crisp descending double-tap)
  playCrackBreak() {
    this.playTone(180, 0.12, 'sawtooth', 0.07, 0, 75);
    this.playTone(130, 0.16, 'triangle', 0.09, 0.05, 55);
  }

  // 6. Camp upgrade chosen (gentle ascending harp triad)
  playUpgrade() {
    this.playTone(523.25, 0.28, 'sine', 0.12, 0);
    this.playTone(659.25, 0.28, 'sine', 0.12, 0.07);
    this.playTone(783.99, 0.42, 'sine', 0.13, 0.14);
  }

  // 7. Summit victory chord (serene sunrise arpeggio!)
  playVictory() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((n, i) => {
      this.playTone(n, 0.55, 'sine', 0.11, i * 0.09);
    });
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { SoundManager };
} else if (typeof window !== 'undefined') {
  window.SoundManager = SoundManager;
}

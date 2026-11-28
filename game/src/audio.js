// All sound in Gobble Run is synthesized with WebAudio — no audio files.
// A gobble is a fast run of descending square-wave blips; the rest are
// short oscillator envelopes. Audio starts only after a user gesture.
export class SoundBank {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this._master = null;
  }

  ensure() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') void this.ctx.resume();
      return;
    }
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      this.ctx = new AudioContext();
      this._master = this.ctx.createGain();
      this._master.gain.value = 0.22;
      this._master.connect(this.ctx.destination);
    } catch {
      this.ctx = null;
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this._master) this._master.gain.value = this.muted ? 0 : 0.22;
    return this.muted;
  }

  _tone({ freq = 440, to = null, dur = 0.12, type = 'sine', at = 0, vol = 1 }) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + at;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (to !== null) osc.frequency.exponentialRampToValueAtTime(Math.max(30, to), t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(0.9 * vol, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(this._master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  jump() {
    this._tone({ freq: 300, to: 640, dur: 0.16, type: 'triangle' });
  }

  slide() {
    this._tone({ freq: 500, to: 180, dur: 0.14, type: 'sawtooth', vol: 0.5 });
  }

  corn() {
    this._tone({ freq: 880, dur: 0.09, type: 'sine' });
    this._tone({ freq: 1320, dur: 0.12, type: 'sine', at: 0.07 });
  }

  feather() {
    [660, 880, 1100, 1320].forEach((f, i) =>
      this._tone({ freq: f, dur: 0.1, type: 'triangle', at: i * 0.06 }),
    );
  }

  thud() {
    this._tone({ freq: 160, to: 60, dur: 0.25, type: 'sawtooth', vol: 1 });
  }

  gobble() {
    // The turkey's signature: five quick descending blips.
    [520, 470, 430, 380, 330].forEach((f, i) =>
      this._tone({ freq: f, dur: 0.09, type: 'square', at: i * 0.085, vol: 0.55 }),
    );
  }

  spotted() {
    this._tone({ freq: 220, to: 440, dur: 0.3, type: 'sawtooth', vol: 0.7 });
    this._tone({ freq: 440, to: 660, dur: 0.3, type: 'sawtooth', at: 0.15, vol: 0.5 });
  }

  escapeFanfare() {
    [523, 659, 784, 1047, 1319].forEach((f, i) =>
      this._tone({ freq: f, dur: 0.22, type: 'triangle', at: i * 0.11 }),
    );
  }

  caughtSting() {
    [392, 370, 349, 311].forEach((f, i) =>
      this._tone({ freq: f, dur: 0.3, type: 'sawtooth', at: i * 0.16, vol: 0.6 }),
    );
  }
}

// audio.js — all sound is synthesised WebAudio: no audio files, no network.
// One job: punch thuds, whooshes, the round bell, special zaps and the KO boom.
export class SoundBank {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.master = null;
  }

  ensure() {
    if (!this.ctx) {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        this.ctx = new AC();
        this.master = this.ctx.createGain();
        this.master.gain.value = 0.5;
        this.master.connect(this.ctx.destination);
      } catch { this.ctx = null; }
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.5;
    return this.muted;
  }

  tone(freq, dur, type, vol, slideTo) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
    g.gain.setValueAtTime(vol || 0.2, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(this.master);
    o.start(t); o.stop(t + dur + 0.02);
  }

  noise(dur, vol, lowpass) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const f = this.ctx.createBiquadFilter();
    f.type = 'lowpass'; f.frequency.value = lowpass || 1200;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol || 0.3, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(f); f.connect(g); g.connect(this.master);
    src.start(t);
  }

  jab() { this.noise(0.08, 0.25, 2500); this.tone(180, 0.07, 'triangle', 0.18, 90); }
  heavy() { this.noise(0.14, 0.4, 900); this.tone(110, 0.16, 'sine', 0.35, 45); }
  kick() { this.noise(0.1, 0.3, 1800); this.tone(150, 0.1, 'triangle', 0.2, 70); }
  block() { this.tone(320, 0.06, 'square', 0.1, 240); }
  whiff() { this.noise(0.09, 0.1, 3000); }
  jump() { this.tone(220, 0.12, 'sine', 0.08, 420); }
  special() {
    this.tone(90, 0.5, 'sawtooth', 0.25, 900);
    this.noise(0.45, 0.35, 4000);
  }
  bell() { this.tone(880, 0.5, 'sine', 0.3); this.tone(1320, 0.4, 'sine', 0.15); }
  click() { this.tone(660, 0.06, 'triangle', 0.15); }
  ko() {
    this.noise(0.7, 0.5, 500);
    this.tone(60, 0.7, 'sine', 0.5, 28);
    this.tone(440, 0.3, 'square', 0.12, 110);
  }
  roundWin() { [523, 659, 784].forEach((f, i) => setTimeout(() => this.tone(f, 0.25, 'triangle', 0.2), i * 130)); }
}

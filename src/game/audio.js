// Sound placeholders. Every slot below is synthesised in code, so nothing needs downloading.
// To use a real recording, set `file` to a URL or path and that slot will loop the file instead.
export const SLOTS = { water: { file: null }, wind: { file: null }, music: { file: null }, footstep: { file: null } };

export class Sound {
  constructor() { this.on = true; this.vol = 0.8; this.mix = { water: 0.5, wind: 0.4, music: 0.5, echo: 0.3 }; }
  start() {
    if (this.c) return void this.c.resume();
    const c = (this.c = new (window.AudioContext || window.webkitAudioContext)()); this.out = c.createGain(); this.out.gain.value = 0;
    const lim = c.createDynamicsCompressor(); lim.threshold.value = -14; this.out.connect(lim).connect(c.destination); this.level();
    // room echo
    const len = c.sampleRate * 3.4, ir = c.createBuffer(2, len, c.sampleRate); for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
    this.rev = c.createConvolver(); this.rev.buffer = ir; this.wet = c.createGain(); this.wet.gain.value = 0.3; this.rev.connect(this.wet).connect(this.out);
    // brown-ish noise source shared by water and wind
    const nb = c.createBuffer(2, c.sampleRate * 6, c.sampleRate); for (let ch = 0; ch < 2; ch++) { const d = nb.getChannelData(ch); let b = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; b = (b + 0.03 * w) / 1.03; d[i] = b * 2.6 + w * 0.12; } const f = 4000; for (let i = 0; i < f; i++) d[i] = d[i] * (i / f) + d[d.length - f + i] * (1 - i / f); }
    this.nb = nb; this.g = {};
    const bed = (name, type, freq, q, k) => {
      const g = c.createGain(); g.gain.value = 0; g.connect(this.out); this.g[name] = g;
      if (SLOTS[name].file) { this.load(name).then((b) => { const s = c.createBufferSource(); s.buffer = b; s.loop = true; s.connect(g); s.start(); }).catch(() => {}); return; }
      const s = c.createBufferSource(); s.buffer = nb; s.loop = true; const f = c.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q; const t = c.createGain(); t.gain.value = k; s.connect(f).connect(t).connect(g); s.start(0, Math.random() * 3);
      const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = name === 'wind' ? 0.07 : 0.19; lg.gain.value = freq * (name === 'wind' ? 0.45 : 0.12); l.connect(lg).connect(f.frequency); l.start();
    };
    bed('water', 'lowpass', 1500, 0.3, 0.55); bed('wind', 'bandpass', 330, 0.8, 0.9);
    this.g.music = c.createGain(); this.g.music.gain.value = 0; this.g.music.connect(this.out); this.g.music.connect(this.rev);
    if (SLOTS.music.file) this.load('music').then((b) => { const s = c.createBufferSource(); s.buffer = b; s.loop = true; s.connect(this.g.music); s.start(); }).catch(() => {}); else { this.pad(); this.next = c.currentTime + 1.5; this.step = 0; this.timer = setInterval(() => this.phrase(), 400); }
    if (SLOTS.footstep.file) this.load('footstep').then((b) => (this.foot = b)).catch(() => {});
  }
  async load(n) { return this.c.decodeAudioData(await (await fetch(SLOTS[n].file)).arrayBuffer()); }
  level() { if (this.c) this.out.gain.setTargetAtTime(this.on ? this.vol : 0, this.c.currentTime, 0.25); }
  toggle() { this.on = !this.on; this.level(); return this.on; }
  pad() { const c = this.c; for (const [f, d] of [[146.8, 0], [220, 4], [293.7, -5], [440, 3]]) { const o = c.createOscillator(), g = c.createGain(), l = c.createOscillator(), lg = c.createGain(); o.type = 'triangle'; o.frequency.value = f; o.detune.value = d; g.gain.value = 0.014; l.frequency.value = 0.05 + Math.random() * 0.06; lg.gain.value = 0.011; l.connect(lg).connect(g.gain); o.connect(g).connect(this.g.music); o.start(); l.start(); } }
  // Sparse plucked melody on a five-note mode, each step 240 cents-ish like Thai tuning
  phrase() {
    const c = this.c; if (c.state !== 'running') return; if (this.next < c.currentTime) this.next = c.currentTime + 0.1;
    while (this.next < c.currentTime + 0.9) {
      const deg = [0, 1, 2, 4, 5, 7, 8, 9, 11, 12], line = [4, 5, 7, 5, 4, 2, 4, -1, 7, 8, 7, 5, 4, -1, 2, 1, 2, 4, 5, 4, 2, 1, 0, -1], n = line[this.step % line.length] + (Math.random() < 0.16 ? 1 : 0); this.step++;
      if (n >= 0 && Math.random() < 0.86) { const f = 293.7 * Math.pow(2, deg[Math.min(9, n)] / 7); this.pluck(f, this.next, 0.1 + Math.random() * 0.05); if (Math.random() < 0.18) { this.pluck(f, this.next + 0.11, 0.06); this.pluck(f, this.next + 0.21, 0.05); } if (this.step % 8 === 1) this.bell(f / 2, this.next); }
      this.next += [0.46, 0.46, 0.92, 0.69][Math.floor(Math.random() * 4)];
    }
  }
  pluck(f, t, v) { const c = this.c; for (const [m, a, d, ty] of [[1, 1, 1.5, 'triangle'], [2.01, 0.4, 0.7, 'sine'], [3.9, 0.22, 0.22, 'sine']]) { const o = c.createOscillator(), g = c.createGain(); o.type = ty; o.frequency.value = f * m; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * a, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g).connect(this.g.music); o.start(t); o.stop(t + d + 0.05); } }
  bell(f, t, v = 0.05) { const c = this.c; for (const [m, a, d] of [[1, 1, 4], [2.4, 0.5, 2.4], [4.1, 0.25, 1.2]]) { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = f * m; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * a, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g).connect(this.g.music); o.start(t); o.stop(t + d + 0.1); } }
  found() { if (this.c && this.on) [1, 1.22, 1.49, 2].forEach((m, i) => this.bell(587 * m, this.c.currentTime + i * 0.12, 0.09)); }
  step1(soft, run) {
    const c = this.c; if (!c || !this.on) return; const s = c.createBufferSource(), g = c.createGain(), f = c.createBiquadFilter(), t = c.currentTime; s.buffer = this.foot || this.nb; f.type = 'lowpass'; f.frequency.value = this.foot ? 9000 : soft ? 520 : 1300 + Math.random() * 400;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime((soft ? 0.34 : 0.26) * (run ? 1.3 : 1), t + 0.006); g.gain.exponentialRampToValueAtTime(0.0006, t + (soft ? 0.16 : 0.1)); s.connect(f).connect(g); g.connect(this.out); if (!soft) g.connect(this.rev); s.start(t, this.foot ? 0 : Math.random() * 4, 0.3);
  }
  update(m) { if (!this.c) return; const t = this.c.currentTime; this.g.water.gain.setTargetAtTime(m.water * 0.5, t, 0.4); this.g.wind.gain.setTargetAtTime(m.wind * 0.3, t, 0.6); this.g.music.gain.setTargetAtTime(m.music * 0.8, t, 0.8); this.wet.gain.setTargetAtTime(m.echo * 0.5, t, 0.6); }
}

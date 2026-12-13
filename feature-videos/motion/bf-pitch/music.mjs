#!/usr/bin/env node
// Original procedural score for the Black Friday pitch (all three cuts share one timeline).
// Energetic electro-house, ~129.6 BPM: the tempo is chosen so the two sale drops (6.2 s, the
// Black Friday sting, and 48.8 s, the Black Friday act) both land on bar lines. Swishes, impacts
// and counter blips sit on the exact video event times. Pure JS DSP, no samples, no dependencies.
//
//   node music.mjs <out.wav>
import fs from 'node:fs';

const OUT = process.argv[2] || 'music.wav';
const SR = 44100, DUR = 61.8, N = Math.round(DUR * SR);
const T0 = 6.2, BAR = (48.8 - 6.2) / 23, BEAT = BAR / 4; // 23 bars between the two drops
const bt = (b, beat = 0) => T0 + b * BAR + beat * BEAT;
const idx = (t) => Math.round(t * SR);
const mtof = (m) => 440 * 2 ** ((m - 69) / 12);

// ------------------------------------------------------------------ buses
const mk = () => [new Float32Array(N), new Float32Array(N)];
const drum = mk(), mus = mk(), sfx = mk(), rev = mk(), dly = mk();
const put = (bus, i, v, pan = 0) => {
  if (i < 0 || i >= N) return;
  const a = (pan + 1) * Math.PI / 4;
  bus[0][i] += v * Math.cos(a) * Math.SQRT2; bus[1][i] += v * Math.sin(a) * Math.SQRT2;
};
let seed = 20261128;
const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const wn = () => rnd() * 2 - 1;

class BQ {
  constructor() { this.x1 = this.x2 = this.y1 = this.y2 = 0; this.b0 = 1; this.b1 = this.b2 = this.a1 = this.a2 = 0; }
  set(type, f, q = 0.707) {
    f = Math.min(Math.max(f, 10), SR * 0.45);
    const w = 2 * Math.PI * f / SR, c = Math.cos(w), s = Math.sin(w), al = s / (2 * q), a0 = 1 + al;
    let b0, b1, b2;
    if (type === 'lp') { b0 = (1 - c) / 2; b1 = 1 - c; b2 = (1 - c) / 2; }
    else if (type === 'hp') { b0 = (1 + c) / 2; b1 = -(1 + c); b2 = (1 + c) / 2; }
    else { b0 = al; b1 = 0; b2 = -al; } // band-pass, 0 dB peak
    this.b0 = b0 / a0; this.b1 = b1 / a0; this.b2 = b2 / a0; this.a1 = -2 * c / a0; this.a2 = (1 - al) / a0;
    return this;
  }
  p(x) { const y = this.b0 * x + this.b1 * this.x1 + this.b2 * this.x2 - this.a1 * this.y1 - this.a2 * this.y2; this.x2 = this.x1; this.x1 = x; this.y2 = this.y1; this.y1 = y; return y; }
}
const blep = (t, dt) => { if (t < dt) { t /= dt; return t + t - t * t - 1; } if (t > 1 - dt) { t = (t - 1) / dt; return t * t + t + t + 1; } return 0; };

// ------------------------------------------------------------------ synth voices
/** Detuned saw stack through a stereo low-pass (chords, plucks, bass, lead). */
function saws(bus, t0, dur, midi, o = {}) {
  const { voices = 7, detune = 0.22, gain = 0.1, a = 0.005, rel = 0.08, dec = 0, lp = 4000, lpTo = 0, lpEnv = 0, lpDecay = 0.1, q = 0.8, sendR = 0, sendD = 0, pan = 0 } = o;
  const i0 = idx(t0), n1 = Math.round((dur + rel) * SR), f0 = mtof(midi);
  const ph = [], inc = [];
  for (let v = 0; v < voices; v++) { const d = voices > 1 ? (v / (voices - 1) * 2 - 1) * detune : 0; inc.push(f0 * 2 ** (d / 12) / SR); ph.push(rnd()); }
  const fl = new BQ(), fr = new BQ(), norm = 1 / Math.max(1, voices / 2);
  for (let n = 0; n < n1; n++) {
    const i = i0 + n; if (i >= N) break;
    const tt = n / SR;
    let env = tt < a ? tt / a : 1;
    if (dec) env *= Math.exp(-tt / dec);
    if (tt > dur) env *= Math.max(0, 1 - (tt - dur) / rel);
    if ((n & 31) === 0) {
      let fc = lpTo ? lp * (lpTo / lp) ** Math.min(1, tt / dur) : lp;
      fc += lpEnv * Math.exp(-tt / lpDecay);
      fl.set('lp', fc, q); fr.set('lp', fc, q);
    }
    let sl = 0, sr = 0;
    for (let v = 0; v < voices; v++) {
      let p = ph[v] + inc[v]; if (p >= 1) p -= 1; ph[v] = p;
      const s = 2 * p - 1 - blep(p, inc[v]);
      if (voices === 1) { sl += s; sr += s; } else if (v & 1) sr += s; else sl += s;
    }
    if (i < 0) continue;
    const g = env * gain * norm;
    const yl = fl.p(sl * g), yr = fr.p(sr * g);
    const pl = pan > 0 ? 1 - pan : 1, pr = pan < 0 ? 1 + pan : 1;
    bus[0][i] += yl * pl; bus[1][i] += yr * pr;
    if (sendR) { rev[0][i] += yl * sendR; rev[1][i] += yr * sendR; }
    if (sendD) { dly[0][i] += yl * sendD; dly[1][i] += yr * sendD; }
  }
}
function sine(bus, t0, dur, f, gain, a = 0.01, rel = 0.05) {
  const i0 = idx(t0), n1 = Math.round((dur + rel) * SR); let ph = 0;
  for (let n = 0; n < n1; n++) {
    const tt = n / SR; let env = tt < a ? tt / a : 1; if (tt > dur) env *= Math.max(0, 1 - (tt - dur) / rel);
    ph += 2 * Math.PI * f / SR; put(bus, i0 + n, Math.sin(ph) * env * gain);
  }
}

// ------------------------------------------------------------------ drums
const kicks = [];
function kick(t, g = 1) {
  const i0 = idx(t), n1 = Math.round(0.5 * SR); let ph = 0;
  for (let n = 0; n < n1; n++) {
    const tt = n / SR;
    const f = 47 + 120 * Math.exp(-tt / 0.032) + 60 * Math.exp(-tt / 0.005);
    ph += 2 * Math.PI * f / SR;
    const amp = Math.exp(-tt / 0.3) * Math.min(1, tt / 0.0015);
    let v = Math.tanh(Math.sin(ph) * amp * 1.8);
    if (n < 0.004 * SR) v += wn() * 0.3 * (1 - n / (0.004 * SR));
    put(drum, i0 + n, v * 0.85 * g);
  }
  kicks.push(t);
}
function clap(t, g = 1) {
  const i0 = idx(t), n1 = Math.round(0.4 * SR), bp = new BQ().set('bp', 1350, 1.1), hp = new BQ().set('hp', 500);
  for (let n = 0; n < n1; n++) {
    const tt = n / SR; let e = 0;
    for (const o of [0, 0.011, 0.023]) if (tt >= o && tt < o + 0.012) e = Math.max(e, Math.exp(-(tt - o) / 0.004));
    if (tt >= 0.03) e = Math.max(e, 0.75 * Math.exp(-(tt - 0.03) / 0.11));
    const v = hp.p(bp.p(wn())) * e * g * 1.5;
    put(drum, i0 + n, v, 0); if (i0 + n < N) { rev[0][i0 + n] += v * 0.35; rev[1][i0 + n] += v * 0.35; }
  }
}
function hat(t, open = false, g = 1, pan = 0.18) {
  const d = open ? 0.17 : 0.03, i0 = idx(t), n1 = Math.round(d * 6 * SR), hp = new BQ().set('hp', open ? 7000 : 8500, 0.8), bp = new BQ().set('bp', 11000, 0.6);
  for (let n = 0; n < n1; n++) { const tt = n / SR; const x = wn(); put(drum, i0 + n, (hp.p(x) * 0.7 + bp.p(x) * 0.4) * Math.exp(-tt / d) * g * 0.36, pan); }
}
function snare(t, g = 1) {
  const i0 = idx(t), n1 = Math.round(0.3 * SR), bp = new BQ().set('bp', 2100, 0.7), hp = new BQ().set('hp', 300); let ph = 0;
  for (let n = 0; n < n1; n++) {
    const tt = n / SR; ph += 2 * Math.PI * 190 / SR;
    const v = (hp.p(bp.p(wn())) * Math.exp(-tt / 0.12) * 1.1 + Math.sin(ph) * Math.exp(-tt / 0.05) * 0.5) * g;
    put(drum, i0 + n, v); if (i0 + n < N) { rev[0][i0 + n] += v * 0.2; rev[1][i0 + n] += v * 0.2; }
  }
}
function crash(t, g = 1) {
  const i0 = idx(t), n1 = Math.round(2.6 * SR), hl = new BQ().set('hp', 4500), hr = new BQ().set('hp', 4500);
  for (let n = 0; n < n1; n++) {
    const i = i0 + n; if (i >= N) break;
    const e = Math.exp(-(n / SR) / 0.9) * g * 0.26, l = hl.p(wn()) * e, r = hr.p(wn()) * e;
    drum[0][i] += l; drum[1][i] += r; rev[0][i] += l * 0.3; rev[1][i] += r * 0.3;
  }
}
function impact(t, g = 1) {
  const i0 = idx(t), n1 = Math.round(1.8 * SR), lp = new BQ().set('lp', 700); let ph = 0;
  for (let n = 0; n < n1; n++) {
    const i = i0 + n; if (i >= N) break;
    const tt = n / SR; ph += 2 * Math.PI * (30 + 40 * Math.exp(-tt / 0.25)) / SR;
    const v = (Math.tanh(Math.sin(ph) * 1.6) * Math.exp(-tt / 0.9) * 0.6 + lp.p(wn()) * Math.exp(-tt / 0.18) * 0.9) * g;
    sfx[0][i] += v; sfx[1][i] += v; rev[0][i] += v * 0.25; rev[1][i] += v * 0.25;
  }
}
/** Noise riser that ends exactly on t1 (the drop). */
function riser(t0, t1, g = 1) {
  const i0 = idx(t0), n1 = idx(t1) - i0, bl = new BQ(), br = new BQ(); let ph = 0;
  for (let n = 0; n < n1; n++) {
    const i = i0 + n; if (i >= N || i < 0) continue;
    const p = n / n1;
    if ((n & 31) === 0) { const f = 300 * (9000 / 300) ** p; bl.set('bp', f, 1.4); br.set('bp', f * 1.06, 1.4); }
    ph += 2 * Math.PI * (160 * 2 ** (p * 2.2)) / SR;
    const e = p * p * g * 0.55, s = (2 * ((ph / (2 * Math.PI)) % 1) - 1) * 0.12 * p;
    sfx[0][i] += (bl.p(wn()) * 1.4 + s) * e; sfx[1][i] += (br.p(wn()) * 1.4 + s) * e;
  }
}
/** Short swish for screen changes, panned across. */
function swish(t, g = 1, dir = 1, d = 0.36) {
  const i0 = idx(t - 0.06), n1 = Math.round(d * SR), bp = new BQ();
  for (let n = 0; n < n1; n++) {
    const p = n / n1; if ((n & 31) === 0) bp.set('bp', 700 + 4200 * Math.sin(Math.PI * p), 1.1);
    put(sfx, i0 + n, bp.p(wn()) * Math.sin(Math.PI * p) ** 2 * g * 0.5, (p * 2 - 1) * 0.7 * dir);
  }
}
/** Reverse whoosh that swells into tEnd (iris and flood transitions). */
function whoosh(tEnd, d = 0.5, g = 1) {
  const i0 = idx(tEnd - d), n1 = Math.round(d * SR), bl = new BQ(), br = new BQ();
  for (let n = 0; n < n1; n++) {
    const i = i0 + n; if (i < 0 || i >= N) continue;
    const p = n / n1; if ((n & 31) === 0) { bl.set('bp', 400 + 5200 * p * p, 0.9); br.set('bp', 460 + 5400 * p * p, 0.9); }
    const e = p ** 2.5 * g * 0.6;
    sfx[0][i] += bl.p(wn()) * e; sfx[1][i] += br.p(wn()) * e;
  }
}
function blip(t, f, g = 1) {
  const i0 = idx(t), n1 = Math.round(0.08 * SR); let ph = 0;
  for (let n = 0; n < n1; n++) { const tt = n / SR; ph += 2 * Math.PI * f / SR; put(sfx, i0 + n, (Math.sin(ph) + 0.3 * Math.sin(2 * ph)) * Math.exp(-tt / 0.03) * g * 0.16, 0.2); }
}
/** Blips that follow the burst counter (0 -> 85, power3.out over 0.8 s). */
function counter(t0, g = 1) {
  for (let k = 1; k <= 17; k++) { const v = k / 17, p = 1 - (1 - v) ** (1 / 3); blip(t0 + 0.8 * p, 700 + 900 * v, g); }
}

// ------------------------------------------------------------------ music
const CH = [ // Am7, Fmaj7, C/G, G (bar % 4)
  { notes: [57, 60, 64, 67], bass: 45 },
  { notes: [53, 57, 60, 64], bass: 41 },
  { notes: [55, 60, 64, 67], bass: 48 },
  { notes: [55, 59, 62, 67], bass: 43 },
];
const MEL = [ // eighth notes; null = rest
  [76, null, 76, 74, 76, null, 79, null],
  [81, null, 79, 76, null, 74, 72, null],
  [76, null, 76, 74, 76, null, 79, 81],
  [79, null, 74, null, 71, 74, 76, 74],
];
const mod4 = (b) => ((b % 4) + 4) % 4;
const SEC = (b) => (b <= -2 ? 'intro' : b === -1 ? 'build' : b <= 11 ? 'dropA' : b === 12 ? 'breakIn' : b === 13 ? 'build2'
  : b <= 21 ? 'dropB' : b === 22 ? 'build3' : b <= 27 ? 'dropC' : 'outro');
const DROP = new Set(['dropA', 'dropB', 'dropC', 'outro']);
const BUILD = new Set(['build', 'build2', 'build3']);

const stab = (t, c, lp, g = 1) => c.notes.forEach((m, k) => saws(mus, t, BEAT * 0.32, m, { voices: 7, detune: 0.2, gain: 0.05 * g, rel: 0.07, lp, lpEnv: 2500, lpDecay: 0.08, sendR: 0.18, pan: (k - 1.5) * 0.15 }));
const pad = (t, dur, c, lp, lpTo, g = 1) => c.notes.forEach((m, k) => saws(mus, t, dur, m, { voices: 7, detune: 0.24, gain: 0.04 * g, a: 0.03, rel: 0.15, lp, lpTo, sendR: 0.3, pan: (k - 1.5) * 0.2 }));
const ARP = [0, 2, 1, 3, 2, 1, 3, 2, 0, 2, 1, 3, 2, 3, 1, 2];

for (let b = -3; b <= 28; b++) {
  const sec = SEC(b), c = CH[mod4(b)], mel = MEL[mod4(b)];
  const drop = DROP.has(sec), build = BUILD.has(sec);
  // kick + sidechain source
  for (let q = 0; q < 4; q++) {
    if (drop || sec === 'intro' || (sec === 'breakIn' && q < 2) || (build && q < 3)) kick(bt(b, q), sec === 'intro' ? 0.85 : 1);
  }
  // claps
  if (drop || sec === 'intro') { clap(bt(b, 1), sec === 'intro' ? 0.7 : 1); clap(bt(b, 3), sec === 'intro' ? 0.7 : 1); }
  if (sec === 'breakIn') clap(bt(b, 1));
  if (sec === 'dropC') clap(bt(b, 3.75), 0.45);
  // hats
  if (sec !== 'build2') for (let s = 0; s < 16; s++) {
    const acc = [0.9, 0.4, 0.65, 0.45][s % 4] * (sec === 'intro' ? 0.6 : 1) * (sec === 'breakIn' && s >= 8 ? 0.4 : 1);
    hat(bt(b, s / 4), false, acc, s % 2 ? 0.25 : 0.1);
  }
  if (drop || (sec === 'intro' && b === -2)) for (let q = 0; q < 4; q++) hat(bt(b, q + 0.5), true, sec === 'dropC' ? 0.75 : 0.6, -0.2);
  // snare rolls into each drop
  if (build) {
    const hits = [0, 0.5, 1, 1.5, 2, 2.25, 2.5, 2.75, 3, 3.125, 3.25, 3.375, 3.5, 3.625, 3.75, 3.875];
    hits.forEach((h, k) => snare(bt(b, h), 0.25 + 0.75 * (k / hits.length)));
  }
  // bass: offbeat eighths + sub
  const bassOn = drop || sec === 'intro' || (sec === 'breakIn');
  if (bassOn) for (let q = 0; q < 4; q++) {
    if (sec === 'breakIn' && q >= 2) break;
    saws(mus, bt(b, q + 0.5), BEAT * 0.4, c.bass, { voices: 2, detune: 0.07, gain: sec === 'intro' ? 0.2 : 0.3, rel: 0.03, lp: 260, lpEnv: 1500, lpDecay: 0.06, q: 1.1 });
    if (sec === 'dropC') saws(mus, bt(b, q + 0.75), BEAT * 0.2, c.bass + 12, { voices: 2, detune: 0.07, gain: 0.14, rel: 0.02, lp: 400, lpEnv: 1800, lpDecay: 0.04 });
  }
  if (drop) sine(mus, bt(b), BAR * 0.98, mtof(c.bass - 12), 0.22, 0.01, 0.04);
  // chords
  if (sec === 'intro') for (let q = 0; q < 4; q++) stab(bt(b, q + 0.5), c, 1300, 0.8);
  if (sec === 'dropA' || sec === 'dropB') for (let q = 0; q < 4; q++) stab(bt(b, q + 0.5), c, 4200);
  if (sec === 'breakIn') { stab(bt(b, 0.5), c, 4200); stab(bt(b, 1.5), c, 3000); pad(bt(b, 2), BEAT * 2, c, 2600, 1600, 2.4); sine(mus, bt(b, 2), BEAT * 2, mtof(c.bass - 12), 0.18, 0.05, 0.1); }
  if (build) pad(bt(b), BAR, c, 700, 7000, 1.1);
  if (sec === 'dropC' || sec === 'outro') { pad(bt(b), BAR * 0.96, c, 5200, 0, 1.15); for (let q = 0; q < 4; q++) stab(bt(b, q + 0.5), c, 6000, 0.6); }
  // pluck arp (16ths, chord tones an octave up)
  for (let s = 0; s < 16; s++) {
    const g = sec === 'intro' ? 0.8 : sec === 'build2' || sec === 'breakIn' ? 0.7 : 1;
    saws(mus, bt(b, s / 4), BEAT * 0.22, c.notes[ARP[s]] + 12, { voices: 2, detune: 0.08, gain: 0.06 * g, dec: 0.12, rel: 0.03, lp: 500, lpEnv: 5200, lpDecay: 0.05, sendR: 0.15, sendD: 0.3, pan: s % 2 ? 0.3 : -0.3 });
  }
  // lead hook
  const leadOn = (sec === 'dropA' && (b <= 3 || b >= 8)) || (sec === 'dropB' && b <= 17) || sec === 'dropC' || sec === 'outro';
  if (leadOn) mel.forEach((m, k) => {
    if (m === null) return;
    let len = 1; while (k + len < 8 && mel[k + len] === null && len < 2) len++;
    const t = bt(b, k / 2), d = (len / 2) * BEAT * 0.92;
    saws(mus, t, d, m, { voices: 5, detune: 0.14, gain: 0.075, a: 0.008, rel: 0.06, lp: 5200, lpEnv: 2500, lpDecay: 0.08, sendR: 0.22, sendD: 0.22 });
    if (sec === 'dropC' || sec === 'outro') saws(mus, t, d, m + 12, { voices: 3, detune: 0.1, gain: 0.03, a: 0.008, rel: 0.06, lp: 7000, sendR: 0.2, sendD: 0.2 });
  });
}

// ------------------------------------------------------------------ arrangement hits and transitions (exact video times)
riser(0.0, bt(-3), 0.5); crash(bt(-3), 0.7);
riser(bt(-1), bt(0), 1); riser(bt(13), bt(14), 1); riser(bt(22), bt(23), 1.1);
[bt(0), bt(14), bt(23)].forEach((t) => { impact(t, 1); crash(t, 1); });
crash(bt(28), 0.9);
// final hit: big chord, boom and a long tail over the end card
impact(bt(29), 1.1); crash(bt(29), 1); kick(bt(29), 1.1);
CH[0].notes.forEach((m, k) => saws(mus, bt(29), 0.9, m, { voices: 7, detune: 0.24, gain: 0.06, a: 0.004, rel: 0.9, lp: 3200, lpEnv: 4000, lpDecay: 0.15, sendR: 0.5, pan: (k - 1.5) * 0.25 }));
sine(mus, bt(29), 0.9, mtof(33), 0.3, 0.005, 0.8);
// identity screens and the iris into the sting
[1.2, 2.65, 4.1, 5.5].forEach((t, k) => swish(t, 0.8, k % 2 ? -1 : 1));
whoosh(6.15, 0.45, 0.8);
counter(6.8, 1);                         // sting badge counts to 85
whoosh(8.62, 0.5, 0.9); impact(9.26, 0.35); // hole opens on the hook, "Built to" lands
// feature beat exits (pitch timeline + 8.8)
[10.55, 13.45, 16.45, 20.05, 23.05, 26.05, 28.95, 31.55, 34.55, 37.55, 40.55, 43.3, 45.75, 53.0, 56.7].forEach((t, k) => swish(t, 0.6, k % 2 ? -1 : 1));
whoosh(29.45, 0.5, 0.9);                 // violet flood into the divider
counter(49.5, 1);                        // sale badge counts to 85
whoosh(57.45, 0.5, 0.8);                 // flood drains into the end card

// ------------------------------------------------------------------ effects
function freeverb(inp, room = 0.84, damp = 0.28) {
  const out = mk(), combT = [1116, 1188, 1277, 1356, 1422, 1491, 1557, 1617], apT = [556, 441, 341, 225];
  for (let ch = 0; ch < 2; ch++) {
    const sp = ch ? 23 : 0, x = inp[ch], y = out[ch];
    const combs = combT.map((L) => ({ b: new Float32Array(L + sp), i: 0, f: 0 }));
    const aps = apT.map((L) => ({ b: new Float32Array(L + sp), i: 0 }));
    for (let n = 0; n < N; n++) {
      const v = x[n] * 0.015; let s = 0;
      for (const c of combs) { const o = c.b[c.i]; c.f = o * (1 - damp) + c.f * damp; c.b[c.i] = v + c.f * room; if (++c.i >= c.b.length) c.i = 0; s += o; }
      for (const a of aps) { const o = a.b[a.i]; a.b[a.i] = s + o * 0.5; s = o - s; if (++a.i >= a.b.length) a.i = 0; }
      y[n] = s;
    }
  }
  return out;
}
function pingpong(inp, time, fb = 0.38) {
  const D = Math.round(time * SR), out = mk(), bl = new Float32Array(N), br = new Float32Array(N), lpl = new BQ().set('lp', 3500), lpr = new BQ().set('lp', 3500);
  for (let n = 0; n < N; n++) {
    const dl = n >= D ? bl[n - D] : 0, dr = n >= D ? br[n - D] : 0;
    bl[n] = inp[0][n] + lpr.p(dr) * fb; br[n] = inp[1][n] * 0.3 + lpl.p(dl) * fb;
    out[0][n] = dl; out[1][n] = dr;
  }
  return out;
}
const revOut = freeverb(rev), dlyOut = pingpong(dly, BEAT * 0.75);

// sidechain: everything musical ducks under the kick
const sc = new Float32Array(N).fill(1), REL = Math.round(0.2 * SR);
for (const t of kicks) { const i0 = idx(t); for (let n = 0; n < REL; n++) { const i = i0 + n; if (i >= N) break; const g = 1 - 0.7 * (1 - n / REL) ** 2; if (g < sc[i]) sc[i] = g; } }

// ------------------------------------------------------------------ master
const mix = mk(), hpl = new BQ().set('hp', 28), hpr = new BQ().set('hp', 28);
for (let n = 0; n < N; n++) {
  const s = sc[n];
  mix[0][n] = hpl.p(drum[0][n] + mus[0][n] * s + sfx[0][n] + revOut[0][n] * 1.1 * (0.5 + 0.5 * s) + dlyOut[0][n] * 0.5 * s);
  mix[1][n] = hpr.p(drum[1][n] + mus[1][n] * s + sfx[1][n] + revOut[1][n] * 1.1 * (0.5 + 0.5 * s) + dlyOut[1][n] * 0.5 * s);
}
// glue: scale so loud passages sit near 0.75, soft-clip the peaks, then normalise to -1 dBFS
const absS = []; for (let n = 0; n < N; n += 7) absS.push(Math.max(Math.abs(mix[0][n]), Math.abs(mix[1][n])));
absS.sort((a, b) => a - b);
const p995 = absS[Math.floor(absS.length * 0.995)] || 1, pre = 0.8 / p995;
let peak = 0;
for (let ch = 0; ch < 2; ch++) for (let n = 0; n < N; n++) { const y = Math.tanh(mix[ch][n] * pre * 1.2); mix[ch][n] = y; if (Math.abs(y) > peak) peak = Math.abs(y); }
const gain = 0.89 / peak, fadeIn = Math.round(0.01 * SR), fadeOut = Math.round(0.35 * SR);
const pcm = Buffer.alloc(44 + N * 4);
pcm.write('RIFF', 0); pcm.writeUInt32LE(36 + N * 4, 4); pcm.write('WAVE', 8); pcm.write('fmt ', 12);
pcm.writeUInt32LE(16, 16); pcm.writeUInt16LE(1, 20); pcm.writeUInt16LE(2, 22); pcm.writeUInt32LE(SR, 24); pcm.writeUInt32LE(SR * 4, 28); pcm.writeUInt16LE(4, 32); pcm.writeUInt16LE(16, 34);
pcm.write('data', 36); pcm.writeUInt32LE(N * 4, 40);
for (let n = 0; n < N; n++) {
  let f = 1; if (n < fadeIn) f = n / fadeIn; if (n > N - fadeOut) f = (N - n) / fadeOut;
  for (let ch = 0; ch < 2; ch++) pcm.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(mix[ch][n] * gain * f * 32767))), 44 + n * 4 + ch * 2);
}
fs.writeFileSync(OUT, pcm);
console.log(`${OUT}: ${DUR}s, ${(60 / BEAT).toFixed(2)} BPM, bar ${BAR.toFixed(4)}s, ${kicks.length} kicks`);

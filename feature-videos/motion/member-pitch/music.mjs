#!/usr/bin/env node
// Original procedural score for the Member Access pitch (all three cuts share one timeline).
// Energetic electro-house in B minor at 141.18 BPM: bar 0 = 2.40 s (the ink-flood drop), one bar =
// 1.70 s, so every beat of the storyboard starts on a bar line (STORYBOARD.md §5). Sound effects sit
// on the exact video event times. Pure JS DSP, no samples, no dependencies.
//
//   node music.mjs <out.wav>
import fs from 'node:fs';

const OUT = process.argv[2] || 'music.wav';
const SR = 44100, DUR = 60.2, N = Math.round(DUR * SR);
const T0 = 2.4, BAR = 1.7, BEAT = BAR / 4;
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
const send = (i, v, r = 0, d = 0) => { if (i < 0 || i >= N) return; if (r) { rev[0][i] += v * r; rev[1][i] += v * r; } if (d) { dly[0][i] += v * d; dly[1][i] += v * d; } };
let seed = 20261130;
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
/** Detuned saw stack through a stereo low-pass (chords, plucks, bass, lead). hpTo sweeps a high-pass. */
function saws(bus, t0, dur, midi, o = {}) {
  const { voices = 7, detune = 0.22, gain = 0.1, a = 0.005, rel = 0.08, dec = 0, lp = 4000, lpTo = 0, lpEnv = 0, lpDecay = 0.1, q = 0.8, hp = 0, hpTo = 0, sendR = 0, sendD = 0, pan = 0 } = o;
  const i0 = idx(t0), n1 = Math.round((dur + rel) * SR), f0 = mtof(midi);
  const ph = [], inc = [];
  for (let v = 0; v < voices; v++) { const d = voices > 1 ? (v / (voices - 1) * 2 - 1) * detune : 0; inc.push(f0 * 2 ** (d / 12) / SR); ph.push(rnd()); }
  const fl = new BQ(), fr = new BQ(), hl = new BQ(), hr = new BQ(), norm = 1 / Math.max(1, voices / 2);
  for (let n = 0; n < n1; n++) {
    const i = i0 + n; if (i >= N) break;
    const tt = n / SR;
    let env = tt < a ? tt / a : 1;
    if (dec) env *= Math.exp(-tt / dec);
    if (tt > dur) env *= Math.max(0, 1 - (tt - dur) / rel);
    if ((n & 31) === 0) {
      const p = Math.min(1, tt / dur);
      let fc = lpTo ? lp * (lpTo / lp) ** p : lp;
      fc += lpEnv * Math.exp(-tt / lpDecay);
      fl.set('lp', fc, q); fr.set('lp', fc, q);
      if (hp) { const hc = hpTo ? hp * (hpTo / hp) ** p : hp; hl.set('hp', hc); hr.set('hp', hc); }
    }
    let sl = 0, sr = 0;
    for (let v = 0; v < voices; v++) {
      let p = ph[v] + inc[v]; if (p >= 1) p -= 1; ph[v] = p;
      const sm = 2 * p - 1 - blep(p, inc[v]);
      if (voices === 1) { sl += sm; sr += sm; } else if (v & 1) sr += sm; else sl += sm;
    }
    if (i < 0) continue;
    const g = env * gain * norm;
    let yl = fl.p(sl * g), yr = fr.p(sr * g);
    if (hp) { yl = hl.p(yl); yr = hr.p(yr); }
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
    const f = 48 + 125 * Math.exp(-tt / 0.03) + 60 * Math.exp(-tt / 0.005);
    ph += 2 * Math.PI * f / SR;
    const amp = Math.exp(-tt / 0.28) * Math.min(1, tt / 0.0015);
    let v = Math.tanh(Math.sin(ph) * amp * 1.9);
    if (n < 0.004 * SR) v += wn() * 0.3 * (1 - n / (0.004 * SR));
    put(drum, i0 + n, v * 0.85 * g);
  }
  kicks.push([t, g]);
}
function clap(t, g = 1) {
  const i0 = idx(t), n1 = Math.round(0.4 * SR), bp = new BQ().set('bp', 1400, 1.1), hp = new BQ().set('hp', 500);
  for (let n = 0; n < n1; n++) {
    const tt = n / SR; let e = 0;
    for (const o of [0, 0.011, 0.023]) if (tt >= o && tt < o + 0.012) e = Math.max(e, Math.exp(-(tt - o) / 0.004));
    if (tt >= 0.03) e = Math.max(e, 0.75 * Math.exp(-(tt - 0.03) / 0.11));
    const v = hp.p(bp.p(wn())) * e * g * 1.5;
    put(drum, i0 + n, v, 0); send(i0 + n, v, 0.35);
  }
}
function hat(t, open = false, g = 1, pan = 0.18) {
  const d = open ? 0.16 : 0.03, i0 = idx(t), n1 = Math.round(d * 6 * SR), hp = new BQ().set('hp', open ? 7000 : 8500, 0.8), bp = new BQ().set('bp', 11000, 0.6);
  for (let n = 0; n < n1; n++) { const tt = n / SR; const x = wn(); put(drum, i0 + n, (hp.p(x) * 0.7 + bp.p(x) * 0.4) * Math.exp(-tt / d) * g * 0.34, pan); }
}
function snare(t, g = 1) {
  const i0 = idx(t), n1 = Math.round(0.3 * SR), bp = new BQ().set('bp', 2100, 0.7), hp = new BQ().set('hp', 300); let ph = 0;
  for (let n = 0; n < n1; n++) {
    const tt = n / SR; ph += 2 * Math.PI * 195 / SR;
    const v = (hp.p(bp.p(wn())) * Math.exp(-tt / 0.12) * 1.1 + Math.sin(ph) * Math.exp(-tt / 0.05) * 0.5) * g;
    put(drum, i0 + n, v); send(i0 + n, v, 0.2);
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
/** Noise riser that ends exactly on t1. */
function riser(t0, t1, g = 1) {
  const i0 = idx(t0), n1 = idx(t1) - i0, bl = new BQ(), br = new BQ(); let ph = 0;
  for (let n = 0; n < n1; n++) {
    const i = i0 + n; if (i >= N || i < 0) continue;
    const p = n / n1;
    if ((n & 31) === 0) { const f = 300 * (9000 / 300) ** p; bl.set('bp', f, 1.4); br.set('bp', f * 1.06, 1.4); }
    ph += 2 * Math.PI * (160 * 2 ** (p * 2.2)) / SR;
    const e = p * p * g * 0.55, sw = (2 * ((ph / (2 * Math.PI)) % 1) - 1) * 0.12 * p;
    sfx[0][i] += (bl.p(wn()) * 1.4 + sw) * e; sfx[1][i] += (br.p(wn()) * 1.4 + sw) * e;
  }
}
/** Short swish for screen changes (irises), panned across. */
function swish(t, g = 1, dir = 1, d = 0.36) {
  const i0 = idx(t - 0.06), n1 = Math.round(d * SR), bp = new BQ();
  for (let n = 0; n < n1; n++) {
    const p = n / n1; if ((n & 31) === 0) bp.set('bp', 700 + 4200 * Math.sin(Math.PI * p), 1.1);
    put(sfx, i0 + n, bp.p(wn()) * Math.sin(Math.PI * p) ** 2 * g * 0.5, (p * 2 - 1) * 0.7 * dir);
  }
}
/** Reverse whoosh that swells into tEnd (flood transitions). */
function whoosh(tEnd, d = 0.5, g = 1) {
  const i0 = idx(tEnd - d), n1 = Math.round(d * SR), bl = new BQ(), br = new BQ();
  for (let n = 0; n < n1; n++) {
    const i = i0 + n; if (i < 0 || i >= N) continue;
    const p = n / n1; if ((n & 31) === 0) { bl.set('bp', 400 + 5200 * p * p, 0.9); br.set('bp', 460 + 5400 * p * p, 0.9); }
    const e = p ** 2.5 * g * 0.6;
    sfx[0][i] += bl.p(wn()) * e; sfx[1][i] += br.p(wn()) * e;
  }
}
function blip(t, f, g = 1, pan = 0.2) {
  const i0 = idx(t), n1 = Math.round(0.08 * SR); let ph = 0;
  for (let n = 0; n < n1; n++) { const tt = n / SR; ph += 2 * Math.PI * f / SR; const v = (Math.sin(ph) + 0.3 * Math.sin(2 * ph)) * Math.exp(-tt / 0.03) * g * 0.16; put(sfx, i0 + n, v, pan); send(i0 + n, v, 0.15); }
}
/** Status pop: a pitched bubble (down-bend) with a soft click. */
function pop(t, m, g = 1) {
  const i0 = idx(t), n1 = Math.round(0.16 * SR), f = mtof(m); let ph = 0;
  for (let n = 0; n < n1; n++) {
    const tt = n / SR; ph += 2 * Math.PI * f * (1 + 0.45 * Math.exp(-tt / 0.018)) / SR;
    const v = (Math.sin(ph) * 0.8 + Math.sin(2 * ph) * 0.18) * Math.exp(-tt / 0.06) * Math.min(1, tt / 0.002) * g * 0.22;
    put(sfx, i0 + n, v, -0.15); send(i0 + n, v, 0.2, 0.12);
  }
}
/** Bright spark tick. */
function tick(t, g = 1) {
  const i0 = idx(t), n1 = Math.round(0.05 * SR); let ph = 0;
  for (let n = 0; n < n1; n++) { const tt = n / SR; ph += 2 * Math.PI * 3300 / SR; const v = Math.sin(ph) * Math.exp(-tt / 0.012) * g * 0.09; put(sfx, i0 + n, v, 0.35); send(i0 + n, v, 0.2); }
}
/** Mechanical click (padlock shackle, cursor, dock): two band-passed bursts + a small thump. */
function click(t, g = 1, f = 3000) {
  const i0 = idx(t), n1 = Math.round(0.09 * SR), bp = new BQ().set('bp', f, 2.2); let ph = 0;
  for (let n = 0; n < n1; n++) {
    const tt = n / SR; let e = 0;
    for (const o of [0, 0.018]) if (tt >= o) e = Math.max(e, Math.exp(-(tt - o) / 0.0035) * (o ? 0.7 : 1));
    ph += 2 * Math.PI * 140 / SR;
    const v = (bp.p(wn()) * e * 1.6 + Math.sin(ph) * Math.exp(-tt / 0.02) * 0.35) * g * 0.5;
    put(sfx, i0 + n, v, 0.1); send(i0 + n, v, 0.12);
  }
}
/** Unlock chirp: a quick rising sine. */
function chirp(t, g = 1, f0 = 500, f1 = 1700) {
  const i0 = idx(t), n1 = Math.round(0.14 * SR); let ph = 0;
  for (let n = 0; n < n1; n++) { const p = n / n1; ph += 2 * Math.PI * (f0 * (f1 / f0) ** p) / SR; const v = Math.sin(ph) * Math.sin(Math.PI * p) * g * 0.16; put(sfx, i0 + n, v, -0.2); send(i0 + n, v, 0.25, 0.15); }
}
/** Stamp / carton thud. */
function thud(t, g = 1) {
  const i0 = idx(t), n1 = Math.round(0.3 * SR), lp = new BQ().set('lp', 900); let ph = 0;
  for (let n = 0; n < n1; n++) {
    const tt = n / SR; ph += 2 * Math.PI * (55 + 70 * Math.exp(-tt / 0.03)) / SR;
    const v = (Math.sin(ph) * Math.exp(-tt / 0.11) * 0.8 + lp.p(wn()) * Math.exp(-tt / 0.03) * 0.7) * g * 0.55;
    put(sfx, i0 + n, v); send(i0 + n, v, 0.15);
  }
}
/** Glass clink (wine bottles). */
function clink(t, f, g = 1) {
  const i0 = idx(t), n1 = Math.round(0.4 * SR), parts = [[1, 1], [2.76, 0.5], [5.4, 0.25]], ph = [0, 0, 0];
  for (let n = 0; n < n1; n++) {
    const tt = n / SR; let v = 0;
    parts.forEach(([k, a], j) => { ph[j] += 2 * Math.PI * f * k / SR; v += Math.sin(ph[j]) * a * Math.exp(-tt / (0.18 / k)); });
    v *= g * 0.07; put(sfx, i0 + n, v, 0.25); send(i0 + n, v, 0.3);
  }
}
/** Wood tock (plan ends). */
function tock(t, g = 1) {
  const i0 = idx(t), n1 = Math.round(0.12 * SR), bp = new BQ().set('bp', 950, 4); let ph = 0;
  for (let n = 0; n < n1; n++) { const tt = n / SR; ph += 2 * Math.PI * 820 / SR; const v = (Math.sin(ph) * 0.7 + bp.p(wn()) * 0.6) * Math.exp(-tt / 0.03) * g * 0.35; put(sfx, i0 + n, v, -0.1); send(i0 + n, v, 0.2); }
}
/** Low rumble between two times (truck, cart). */
function rumble(t0, t1, g = 1, dir = 1) {
  const i0 = idx(t0), n1 = idx(t1) - i0, lp = new BQ().set('lp', 220, 1.2); let ph = 0;
  for (let n = 0; n < n1; n++) {
    const p = n / n1; ph += 2 * Math.PI * 38 / SR;
    const v = (lp.p(wn()) * 2.2 + Math.sin(ph) * 0.25) * Math.sin(Math.PI * p) * g * 0.4;
    put(sfx, i0 + n, v, (p * 2 - 1) * 0.6 * dir);
  }
}
/** Bell chime (handover). */
function chime(t, notes, g = 1) {
  notes.forEach((m, k) => {
    const i0 = idx(t + k * 0.04), n1 = Math.round(0.9 * SR), f = mtof(m); let a = 0, b = 0;
    for (let n = 0; n < n1; n++) { const tt = n / SR; a += 2 * Math.PI * f / SR; b += 2 * Math.PI * f * 3.01 / SR; const v = (Math.sin(a) + 0.25 * Math.sin(b) * Math.exp(-tt / 0.08)) * Math.exp(-tt / 0.35) * Math.min(1, tt / 0.003) * g * 0.07; put(sfx, i0 + n, v, (k - 1) * 0.3); send(i0 + n, v, 0.35, 0.2); }
  });
}

// ------------------------------------------------------------------ music (B minor)
const CH = [ // Bm7, Gmaj7, D/A, A (bar % 4)
  { notes: [59, 62, 66, 69], bass: 47 },
  { notes: [55, 59, 62, 66], bass: 43 },
  { notes: [57, 62, 66, 69], bass: 45 },
  { notes: [57, 61, 64, 69], bass: 45 },
];
const MEL = [ // eighth notes; null = rest
  [78, null, 81, 78, null, 76, 74, 76],
  [74, null, 71, null, 74, 76, 78, null],
  [78, null, 81, 83, 81, null, 78, 76],
  [76, null, 73, null, 76, 78, 81, null],
];
const mod4 = (b) => ((b % 4) + 4) % 4;
const SEC = (b) => (b <= -2 ? 'pick0' : b === -1 ? 'pick1' : b <= 7 ? 'A' : b <= 15 ? 'A2' : b === 16 ? 'brk'
  : b <= 24 ? 'B' : b <= 26 ? 'pro' : b <= 30 ? 'C' : 'outro');
const GROOVE = new Set(['A', 'A2', 'B', 'C']);

const stab = (t, c, lp, g = 1) => c.notes.forEach((m, k) => saws(mus, t, BEAT * 0.3, m, { voices: 7, detune: 0.2, gain: 0.05 * g, rel: 0.07, lp, lpEnv: 2600, lpDecay: 0.07, sendR: 0.18, pan: (k - 1.5) * 0.15 }));
const pad = (t, dur, c, lp, lpTo, g = 1, o = {}) => c.notes.forEach((m, k) => saws(mus, t, dur, m, { voices: 7, detune: 0.24, gain: 0.04 * g, a: 0.03, rel: 0.15, lp, lpTo, sendR: 0.3, pan: (k - 1.5) * 0.2, ...o }));
const ARP = [0, 2, 1, 3, 2, 1, 3, 2, 0, 2, 1, 3, 2, 3, 1, 2];

for (let b = -2; b <= 30; b++) {
  const sec = SEC(b), c = CH[mod4(b)], mel = MEL[mod4(b)];
  const groove = GROOVE.has(sec);
  // kick (sidechain source)
  if (groove) for (let q = 0; q < 4; q++) kick(bt(b, q));
  if (sec === 'pro' && b === 25) { kick(bt(b, 0), 0.55); kick(bt(b, 2), 0.5); }
  // claps on 2 and 4 from the lift
  if (sec === 'A2' || sec === 'B' || sec === 'C') { clap(bt(b, 1)); clap(bt(b, 3)); }
  if (sec === 'C') clap(bt(b, 3.75), 0.4);
  if (sec === 'pro' && b === 25) { clap(bt(b, 1), 0.6); clap(bt(b, 3), 0.6); }
  // closed hats
  if (groove) for (let st = 0; st < 16; st++) hat(bt(b, st / 4), false, [0.9, 0.4, 0.65, 0.45][st % 4] * (sec === 'A' ? 0.85 : 1), st % 2 ? 0.25 : 0.1);
  if (sec === 'pro' && b === 25) for (let st = 0; st < 8; st++) hat(bt(b, st / 2), false, 0.5, 0.15);
  if (sec === 'pro' && b === 26) for (let st = 0; st < 16; st++) hat(bt(b, st / 4), false, 0.35 + 0.035 * st, st % 2 ? 0.25 : -0.1);
  if (sec === 'pick1') for (let st = 8; st < 16; st++) hat(bt(b, st / 4), false, 0.3 + 0.04 * st, 0.2);
  // open hats on the offbeats from the lift
  if (sec === 'A2' || sec === 'B' || sec === 'C') for (let q = 0; q < 4; q++) hat(bt(b, q + 0.5), true, sec === 'C' ? 0.75 : 0.6, -0.2);
  // snare rolls into the drops (pickup, breakdown, Pro build) and the fill into the final hit
  const roll = (from, to) => { const hits = []; for (let h = from; h < to - 1e-6; h += h < from + (to - from) / 2 ? 0.25 : 0.125) hits.push(h); hits.forEach((h, k) => snare(bt(b, h), 0.25 + 0.75 * (k / hits.length))); };
  if (sec === 'pick1') roll(2, 3.8);
  if (sec === 'brk') roll(2, 3.8);
  if (sec === 'pro' && b === 26) roll(2, 3.8);
  if (sec === 'C' && b === 30) roll(2, 4);
  // bass: offbeat eighths + sub
  if (groove) for (let q = 0; q < 4; q++) {
    saws(mus, bt(b, q + 0.5), BEAT * 0.4, c.bass, { voices: 2, detune: 0.07, gain: sec === 'A' ? 0.27 : 0.3, rel: 0.03, lp: 260, lpEnv: 1500, lpDecay: 0.06, q: 1.1 });
    if (sec === 'C') saws(mus, bt(b, q + 0.75), BEAT * 0.2, c.bass + 12, { voices: 2, detune: 0.07, gain: 0.14, rel: 0.02, lp: 400, lpEnv: 1800, lpDecay: 0.04 });
  }
  if (groove) sine(mus, bt(b), BAR * 0.98, mtof(c.bass - 12), 0.22, 0.01, 0.04);
  // chords
  if (sec === 'pick0') pad(Math.max(0, bt(b)), bt(b + 1) - Math.max(0, bt(b)), c, 500, 800, 1.6);
  if (sec === 'pick1') pad(bt(b), BAR * 0.95, c, 800, 3200, 1.6);
  if (sec === 'A') for (let q = 0; q < 4; q++) stab(bt(b, q + 0.5), c, 3200, 0.9);
  if (sec === 'A2' || sec === 'B') for (let q = 0; q < 4; q++) stab(bt(b, q + 0.5), c, 4400);
  if (sec === 'brk') { pad(bt(b), BAR, c, 1500, 1100, 3.2); sine(mus, bt(b), BAR * 0.9, mtof(c.bass - 12), 0.12, 0.05, 0.1); }
  if (sec === 'pro') { pad(bt(b), BAR, c, b === 25 ? 1400 : 2600, b === 25 ? 2600 : 7500, 2.2, { hp: b === 25 ? 90 : 160, hpTo: b === 25 ? 160 : 520 }); sine(mus, bt(b), BAR * 0.95, mtof(c.bass - 12), b === 25 ? 0.14 : 0.08, 0.05, 0.08); }
  if (sec === 'C') { pad(bt(b), BAR * 0.96, c, 5200, 0, 1.1); for (let q = 0; q < 4; q++) stab(bt(b, q + 0.5), c, 6000, 0.6); }
  // pluck arp (16ths, chord tones an octave up)
  for (let st = 0; st < 16; st++) {
    if (sec === 'pick0' && bt(b, st / 4) < 0) continue;
    if (sec === 'pick0' && st % 2) continue;
    const dark = sec === 'pick0' || sec === 'pick1' || sec === 'brk';
    const g = sec === 'pick0' ? 0.6 : dark ? 0.75 : sec === 'pro' ? 0.8 : 1;
    saws(mus, bt(b, st / 4), BEAT * 0.22, c.notes[ARP[st]] + 12, { voices: 2, detune: 0.08, gain: 0.06 * g, dec: 0.12, rel: 0.03, lp: dark ? 400 : 500, lpEnv: dark ? 1600 : 5200, lpDecay: 0.05, sendR: 0.15, sendD: 0.3, pan: st % 2 ? 0.3 : -0.3 });
    if (sec === 'C') saws(mus, bt(b, st / 4 + 0.125), BEAT * 0.12, c.notes[ARP[(st + 5) % 16]] + 24, { voices: 2, detune: 0.06, gain: 0.03, dec: 0.06, rel: 0.02, lp: 900, lpEnv: 6000, lpDecay: 0.03, sendD: 0.25, pan: st % 2 ? -0.45 : 0.45 });
  }
  // lead hook (second drop onwards; an octave up after the Pro lift)
  if (sec === 'B' || sec === 'C') mel.forEach((m, k) => {
    if (m === null) return;
    let len = 1; while (k + len < 8 && mel[k + len] === null && len < 2) len++;
    const t = bt(b, k / 2), d = (len / 2) * BEAT * 0.92;
    saws(mus, t, d, m, { voices: 5, detune: 0.14, gain: 0.072, a: 0.008, rel: 0.06, lp: 5200, lpEnv: 2500, lpDecay: 0.08, sendR: 0.22, sendD: 0.22 });
    if (sec === 'C') saws(mus, t, d, m + 12, { voices: 3, detune: 0.1, gain: 0.034, a: 0.008, rel: 0.06, lp: 7000, sendR: 0.2, sendD: 0.2 });
  });
}

// ------------------------------------------------------------------ arrangement hits (STORYBOARD §5)
riser(0.0, 2.32, 0.9);
[bt(0), bt(17)].forEach((t) => { impact(t, 1); crash(t, 1); });
crash(bt(8), 0.7);                               // the lift on "They join."
riser(30.45, 31.22, 1); riser(47.45, 48.22, 1.05);
impact(bt(27), 0.7); crash(bt(27), 1);           // Pro lift
whoosh(5.8, 0.5, 0.7);                           // ink flood shrinks onto the first disc
swish(37.65, 0.8, -1, 0.45);                     // push into the trade catalog
whoosh(44.9, 0.5, 0.9);                          // violet flood up
whoosh(48.3, 0.45, 0.8);                         // flood down onto the Pro disc
// final hit: big chord, boom and a long tail over the end card, sparse outro kicks
impact(bt(31), 1.1); crash(bt(31), 1); kick(bt(31), 1.1);
CH[0].notes.forEach((m, k) => saws(mus, bt(31), 3.4, m, { voices: 7, detune: 0.24, gain: 0.05, a: 0.004, rel: 1.4, lp: 3200, lpTo: 1400, lpEnv: 4000, lpDecay: 0.15, sendR: 0.5, pan: (k - 1.5) * 0.25 }));
CH[0].notes.forEach((m, k) => saws(mus, bt(31), 3.4, m + 12, { voices: 3, detune: 0.12, gain: 0.018, a: 0.004, rel: 1.4, lp: 5000, lpTo: 2000, sendR: 0.5, pan: (k - 1.5) * -0.25 }));
sine(mus, bt(31), 3.0, mtof(35), 0.26, 0.005, 1.0);
kick(56.8, 0.6); kick(58.5, 0.5);
[56.8, 58.5].forEach((t, k) => [0, 0.5, 1, 1.5].forEach((q) => saws(mus, t + q * BEAT, BEAT * 0.22, CH[0].notes[ARP[q * 2]] + 12, { voices: 2, detune: 0.08, gain: 0.04 - k * 0.01, dec: 0.12, rel: 0.03, lp: 500, lpEnv: 3000, lpDecay: 0.05, sendR: 0.2, sendD: 0.35 })));

// ------------------------------------------------------------------ event effects (exact video times)
[9.2, 12.6, 16.0, 19.4, 22.8, 26.2, 34.7, 41.5, 51.7].forEach((t, k) => swish(t, 0.55, k % 2 ? -1 : 1));
const POPS = [[7.05, 71], [10.45, 73], [13.85, 74], [17.45, 76], [20.7, 78], [24.3, 79], [27.45, 81], [32.75, 74], [35.95, 76], [39.35, 78], [42.85, 81], [49.85, 81], [53.1, 83]];
POPS.forEach(([t, m]) => pop(t, m));
[0.98, 6.98, 10.45, 13.88, 17.28, 20.5, 24.3, 27.2, 32.75, 36.0, 39.4, 42.45, 49.85, 53.1, 55.8].forEach((t) => tick(t));
[0.95, 6.95, 55.8].forEach((t) => click(t, 1.1, 2600));           // padlock shuts
[16.95, 20.4, 32.5, 53.0].forEach((t) => chirp(t));               // unlocks
[32.05, 32.1, 32.15, 32.2].forEach((t, k) => click(t, 0.5, 3400 + k * 200)); // B8 lock badges
rumble(23.45, 23.95, 1, -1); rumble(25.75, 26.15, 0.9, 1);        // B6 truck in / out
[35.1, 35.2, 35.3].forEach((t, k) => clink(t, 1500 + k * 180));    // B9 bottles
rumble(35.1, 35.45, 0.6, -1); thud(35.85, 1);                     // cart, Members Only stamp
[38.85, 38.97, 39.09].forEach((t, k) => swish(t + 0.06, 0.28, k % 2 ? -1 : 1, 0.14)); // carton flips
thud(39.2, 1.1);                                                  // 404 stamp
swish(42.36, 0.3, 1, 0.16); tock(43.55);                          // role flip, plan ends
click(30.62, 0.9, 2200);                                          // cursor click
for (let k = 0; k < 10; k++) blip(45.5 + k * 0.05, mtof([71, 73, 74, 76, 78, 79, 81, 83, 85, 86][k]), 0.8, (k / 9) * 1.2 - 0.6); // tab row
chime(46.45, [74, 78, 81]); chime(46.9, [78, 81, 86]); swish(46.66, 0.35, 1, 0.2); // handover, PRO flip
click(48.95, 0.8, 1800); swish(49.46, 0.45, 1, 0.45); click(49.85, 0.8, 2400); // P1 dock, token, click
[52.5, 52.58, 52.8, 52.88, 52.96].forEach((t, k) => blip(t, mtof(74 + [0, 2, 4, 5, 7][k]), 1)); chirp(53.0, 1, 400, 1300); // P2 seats, lid
[55.85, 55.95, 56.05].forEach((t, k) => blip(t, mtof([78, 81, 86][k]), 0.9, (k - 1) * 0.4)); // end pills

// ------------------------------------------------------------------ effects
function freeverb(inp, room = 0.84, damp = 0.28) {
  const out = mk(), combT = [1116, 1188, 1277, 1356, 1422, 1491, 1557, 1617], apT = [556, 441, 341, 225];
  for (let ch = 0; ch < 2; ch++) {
    const sp = ch ? 23 : 0, x = inp[ch], y = out[ch];
    const combs = combT.map((L) => ({ b: new Float32Array(L + sp), i: 0, f: 0 }));
    const aps = apT.map((L) => ({ b: new Float32Array(L + sp), i: 0 }));
    for (let n = 0; n < N; n++) {
      const v = x[n] * 0.015; let sm = 0;
      for (const c of combs) { const o = c.b[c.i]; c.f = o * (1 - damp) + c.f * damp; c.b[c.i] = v + c.f * room; if (++c.i >= c.b.length) c.i = 0; sm += o; }
      for (const a of aps) { const o = a.b[a.i]; a.b[a.i] = sm + o * 0.5; sm = o - sm; if (++a.i >= a.b.length) a.i = 0; }
      y[n] = sm;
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
for (const [t, g] of kicks) { const i0 = idx(t); for (let n = 0; n < REL; n++) { const i = i0 + n; if (i >= N) break; const v = 1 - 0.7 * Math.min(1, g) * (1 - n / REL) ** 2; if (v < sc[i]) sc[i] = v; } }

// silent gaps right before the drops (drums + music only; tails and SFX ring through)
const gate = new Float32Array(N).fill(1), RAMP = Math.round(0.006 * SR);
for (const [a, b] of [[2.32, 2.4], [31.22, 31.3], [48.22, 48.3]]) {
  const i0 = idx(a), i1 = idx(b);
  for (let i = i0 - RAMP; i < i1 + RAMP; i++) { if (i < 0 || i >= N) continue; const g = i < i0 ? (i0 - i) / RAMP : i >= i1 ? (i - i1) / RAMP : 0; gate[i] = Math.min(gate[i], g); }
}

// ------------------------------------------------------------------ master
const mix = mk(), hpl = new BQ().set('hp', 28), hpr = new BQ().set('hp', 28);
for (let n = 0; n < N; n++) {
  const k = sc[n], g = gate[n];
  mix[0][n] = hpl.p((drum[0][n] + mus[0][n] * k) * g + sfx[0][n] + revOut[0][n] * 1.1 * (0.5 + 0.5 * k) + dlyOut[0][n] * 0.5 * k);
  mix[1][n] = hpr.p((drum[1][n] + mus[1][n] * k) * g + sfx[1][n] + revOut[1][n] * 1.1 * (0.5 + 0.5 * k) + dlyOut[1][n] * 0.5 * k);
}
// glue: scale so loud passages sit near 0.8, soft-clip the peaks, then normalise to -1 dBFS
const absS = []; for (let n = 0; n < N; n += 7) absS.push(Math.max(Math.abs(mix[0][n]), Math.abs(mix[1][n])));
absS.sort((a, b) => a - b);
const p995 = absS[Math.floor(absS.length * 0.995)] || 1, pre = 0.8 / p995;
let peak = 0;
for (let ch = 0; ch < 2; ch++) for (let n = 0; n < N; n++) { const y = Math.tanh(mix[ch][n] * pre * 1.2); mix[ch][n] = y; if (Math.abs(y) > peak) peak = Math.abs(y); }
const gain = 0.89 / peak, fadeIn = Math.round(0.01 * SR), f0 = idx(59.2), f1 = idx(60.15);
const pcm = Buffer.alloc(44 + N * 4);
pcm.write('RIFF', 0); pcm.writeUInt32LE(36 + N * 4, 4); pcm.write('WAVE', 8); pcm.write('fmt ', 12);
pcm.writeUInt32LE(16, 16); pcm.writeUInt16LE(1, 20); pcm.writeUInt16LE(2, 22); pcm.writeUInt32LE(SR, 24); pcm.writeUInt32LE(SR * 4, 28); pcm.writeUInt16LE(4, 32); pcm.writeUInt16LE(16, 34);
pcm.write('data', 36); pcm.writeUInt32LE(N * 4, 40);
for (let n = 0; n < N; n++) {
  let f = 1; if (n < fadeIn) f = n / fadeIn; if (n > f0) f = Math.max(0, 1 - (n - f0) / (f1 - f0)) ** 1.5;
  for (let ch = 0; ch < 2; ch++) pcm.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(mix[ch][n] * gain * f * 32767))), 44 + n * 4 + ch * 2);
}
fs.writeFileSync(OUT, pcm);
console.log(`${OUT}: ${DUR}s, ${(60 / BEAT).toFixed(2)} BPM, bar ${BAR.toFixed(4)}s, ${kicks.length} kicks`);

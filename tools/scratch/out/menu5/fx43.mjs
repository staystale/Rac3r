// fx43.mjs: MENU v5 (owner 12-07): the menu family redone in the style of the picked finish jingles: a short punchy BASS hit layered with a bright
// crushed HIGH top, same timbre (pulse + triangle, bit-crush, sample-rate cut). 120-200 ms, timed to the 160 ms double flash: bass punch on the
// first blink (0 ms), the high top or a tiny lift on the second (80 ms). 3 families (different bass/high balance and crush) x tap back toggle confirm reset.
// Levels: tap -16.3 dB RMS (today's tap), back/toggle/reset -15.5, confirm -14.3 (2 dB above the tap). node fx43.mjs -> ../fin4/d43-menu-<kind>-<family>.wav
import { writeFileSync, mkdirSync } from 'node:fs';
import { wav16 } from './make.mjs';
const R = 22050, TAU = 2 * Math.PI;
mkdirSync('../fin4', { recursive: true });
let seed = 777; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
function sweep(wave, f0, f1, len, o = {}) {
  const n = Math.round(len * R), x = new Float64Array(n); let ph = 0;
  for (let i = 0; i < n; i++) { const t = i / R, u = t / len, f = f0 * (f1 / f0) ** (u ** (o.pow || 1)); ph += f / R; let v;
    if (wave === 'tri') v = 1 - 4 * Math.abs((ph % 1) - 0.5); else if (wave === 'noise') v = rnd(); else v = (ph % 1) < (o.duty ?? 0.25) ? 1 : -1;
    x[i] = v * Math.min(1, t / 0.002) * (o.decay ? Math.exp(-t * o.decay) : 1) * Math.min(1, (len - t) / Math.min(0.03, len * 0.4)) * (o.gain ?? 1); }
  return x;
}
const place = (parts) => { const L = Math.max(...parts.map(([at, s]) => Math.round(at * R) + s.length)), o = new Float64Array(L);
  for (const [at, s] of parts) { const a = Math.round(at * R); for (let i = 0; i < s.length; i++) o[a + i] += s[i]; } return o; };
const crush = (x, bits, div) => { let h = 0; const q = 2 ** (bits - 1); return x.map((v, i) => { if (i % div === 0) h = v; return Math.round(h * q) / q; }); };
const rmsOf = (x) => Math.sqrt(x.reduce((a, v) => a + v * v, 0) / x.length) || 1e-9;
// families: kick = bass punch gain, top = high gain, f = top pitch scale, duty, bits/div = crush, tick = noise click gain
const FAM = {
  punchy: { kick: 1.4, top: 0.6, f: 1.0, duty: 0.25, bits: 4, div: 3, tick: 0.5 },   // bass-led, finish-jingle crush
  bright: { kick: 0.7, top: 1.0, f: 1.6, duty: 0.125, bits: 5, div: 2, tick: 0.2 },  // high-led, cleaner shimmer
  gritty: { kick: 1.2, top: 0.9, f: 0.75, duty: 0.5, bits: 3, div: 4, tick: 0.9 },   // heavy crush like the d38 crushed family
};
const LEVEL = { tap: -16.3, back: -15.5, toggle: -15.5, reset: -15.5, confirm: -14.3 };
function build(kind, F) {
  const kick = (len, g = 1) => sweep('tri', 150, 62, len, { pow: 0.45, decay: 9, gain: F.kick * g });
  const tick = () => sweep('noise', 1, 1, 0.025, { decay: 110, gain: F.tick });
  const top = (f0, f1, len, at, g = 1) => [at, sweep('pulse', f0 * F.f, f1 * F.f, len, { duty: F.duty, decay: 8, gain: F.top * g })];
  switch (kind) {
    case 'tap': return [[0, kick(0.09)], [0, tick()], top(900, 1200, 0.07, 0.08)];                                 // punch, then a small lift up to the top
    case 'back': return [[0, kick(0.09)], [0, tick()], top(1100, 650, 0.08, 0.08)];                               // punch, then a small down-lift
    case 'toggle': return [[0, kick(0.07, 0.8)], [0, sweep('pulse', 600 * F.f, 600 * F.f, 0.06, { duty: F.duty, decay: 9, gain: F.top * 0.8 })], [0.08, kick(0.07, 0.8)], top(1000, 1400, 0.07, 0.08)]; // a two-step: low then higher
    case 'confirm': return [[0, kick(0.16, 1.15)], [0, tick()], [0, sweep('pulse', 500 * F.f, 1500 * F.f, 0.15, { pow: 1.4, duty: F.duty, decay: 5, gain: F.top * 0.8 })],
      top(1500, 1500, 0.2, 0.08, 1.1), [0.08, sweep('pulse', 750 * F.f, 750 * F.f, 0.2, { duty: 0.5, decay: 9, gain: F.top * 0.45 })]];      // a bigger one: rise over the flash, bright top, a fifth under it
    case 'reset': return [[0, kick(0.09)], [0, tick()], [0, sweep('pulse', 1500 * F.f, 300 * F.f, 0.16, { pow: 0.6, duty: F.duty, decay: 5, gain: F.top * 0.8 })]];  // a short fall
  }
}
const rep = [];
for (const [fam, F] of Object.entries(FAM)) for (const kind of Object.keys(LEVEL)) {
  const x = crush(place(build(kind, F)), F.bits, F.div), tgt = 10 ** (LEVEL[kind] / 20), soft = (k) => x.map((v) => Math.tanh(v * k / 0.8) * 0.8);
  let lo = 0.01, hi = 200; for (let it = 0; it < 30; it++) { const m = Math.sqrt(lo * hi); if (rmsOf(soft(m)) < tgt) lo = m; else hi = m; }
  const y = soft(hi); let pk = 0; for (const v of y) pk = Math.max(pk, Math.abs(v)); const f = Math.round(0.01 * R); for (let i = 0; i < f; i++) y[y.length - 1 - i] *= i / f;
  writeFileSync(`../fin4/d43-menu-${kind}-${fam}.wav`, wav16(y)); rep.push(`${kind}-${fam} ${(y.length / R * 1000).toFixed(0)}ms rms ${(20 * Math.log10(rmsOf(y))).toFixed(1)} pk ${(20 * Math.log10(pk)).toFixed(1)}`);
}
console.log(rep.join('\n'));

// jingles.mjs: FINISH JINGLES (owner 12-07). Generated in the chosen menu family's timbre (d38 = the d37 "crushed" variation of the Juhani Junkala
// jblips confirm: a square/pulse chip voice, 3-4 bit, sample-rate cut): pulse leads with a triangle bass, then bit-crush + sample-rate reduction
// (4 bit, /3) over the mix. 6 places x 3 options -> ../fin/d40-finish-<place>-<n>.wav, RMS about -18 dB (the menu family's level), peak <= -3 dBFS.
import { writeFileSync, mkdirSync } from 'node:fs';
import { wav16 } from './make.mjs';
const R = 22050, TAU = 2 * Math.PI;
mkdirSync('../fin', { recursive: true });
const NOTE = { C3: 130.8, G3: 196, A3: 220, Bb3: 233.1, C4: 261.6, D4: 293.7, E4: 329.6, F4: 349.2, G4: 392, Ab4: 415.3, A4: 440, Bb4: 466.2, B4: 493.9, C5: 523.3, D5: 587.3, E5: 659.3, F5: 698.5,
  Fs5: 740, G5: 784, A5: 880, B5: 987.8, C6: 1046.5, D6: 1174.7, E6: 1318.5, G6: 1568, C7: 2093, F3: 174.6, Eb4: 311.1, Db4: 277.2, Gb4: 370, B3: 246.9, D3: 146.8, G2: 98 };
// a voice: pulse (duty) or triangle; f Hz at t0; glide: pitch ratio change over the note (slide), vib: [Hz, depth, delayS]; wah: [Hz, depth] duty/amplitude wobble
function voice(wave, f, len, o = {}) {
  const n = Math.round(len * R), x = new Float64Array(n); let ph = 0; const rel = Math.min(0.08, len * 0.3);
  for (let i = 0; i < n; i++) {
    const t = i / R, u = t / len; let fr = f * (1 + (o.slide || 0) * u);
    if (o.vib && t > (o.vib[2] || 0)) fr *= 1 + o.vib[1] * Math.sin(TAU * o.vib[0] * (t - (o.vib[2] || 0)));
    ph += fr / R; let v;
    if (wave === 'tri') v = 1 - 4 * Math.abs((ph % 1) - 0.5);
    else { const d = (o.duty ?? 0.25) + (o.wah ? o.wah[1] * 0.2 * Math.sin(TAU * o.wah[0] * t) : 0); v = (ph % 1) < d ? 1 : -1; }
    let env = Math.min(1, t / 0.004) * (o.decay ? Math.exp(-t * o.decay) : 1) * (t > len - rel ? Math.max(0, (len - t) / rel) : 1);
    if (o.wah) env *= 0.65 + 0.35 * Math.sin(TAU * o.wah[0] * t + 1.2);
    x[i] = v * env * (o.gain ?? 1);
  }
  return x;
}
const place = (parts) => { const L = Math.max(...parts.map(([at, s]) => Math.round(at * R) + s.length)), out = new Float64Array(L);
  for (const [at, s] of parts) { const a = Math.round(at * R); for (let i = 0; i < s.length; i++) out[a + i] += s[i]; } return out; };
// melody: [[note, atS, lenS, opts?]] on the lead (pulse); bass: same on triangle
const lead = (m, base = {}) => m.map(([nm, at, len, o]) => [at, voice('pulse', NOTE[nm] || nm, len, { duty: 0.25, ...base, ...(o || {}) })]);
const bass = (m, base = {}) => m.map(([nm, at, len, o]) => [at, voice('tri', NOTE[nm] || nm, len, { gain: 0.9, ...base, ...(o || {}) })]);
const crush = (x, bits, div) => { let h = 0; const q = 2 ** (bits - 1); return x.map((v, i) => { if (i % div === 0) h = v; return Math.round(h * q) / q; }); };
const rmsOf = (x) => Math.sqrt(x.reduce((a, v) => a + v * v, 0) / x.length) || 1e-9;
function finish(parts, name) {
  let x = crush(place(parts), 4, 3);
  const tgt = 10 ** (-18 / 20), soft = (k) => x.map((v) => Math.tanh(v * k / 0.7) * 0.7); let lo = 0.01, hi = 100;
  for (let it = 0; it < 30; it++) { const m = Math.sqrt(lo * hi); if (rmsOf(soft(m)) < tgt) lo = m; else hi = m; }
  const out = soft(hi); const f = Math.round(0.03 * R); for (let i = 0; i < f; i++) out[out.length - 1 - i] *= i / f;
  writeFileSync(`../fin/d40-finish-${name}.wav`, wav16(out));
  let pk = 0; for (const v of out) pk = Math.max(pk, Math.abs(v)); return `${name} ${(out.length / R).toFixed(2)}s rms ${(20 * Math.log10(rmsOf(out))).toFixed(1)} pk ${(20 * Math.log10(pk)).toFixed(1)}`;
}
const J = {};
// 1ST (about 2.5 s): rising major fanfares with a flourish
J['1st-1'] = [...lead([['G4', 0, 0.12], ['C5', 0.14, 0.12], ['E5', 0.28, 0.12], ['G5', 0.42, 0.12], ['C6', 0.56, 0.22], ['G5', 0.82, 0.1], ['C6', 0.94, 0.1], ['E6', 1.06, 0.45, { vib: [7, 0.012, 0.1] }],
  ['G5', 1.6, 0.09], ['C6', 1.7, 0.09], ['E6', 1.8, 0.09], ['G6', 1.9, 0.09], ['C7', 2.0, 0.55, { vib: [8, 0.01, 0.15] }]]),
  ...bass([['C3', 0, 0.5], ['G3', 0.56, 0.45], ['C4', 1.06, 0.5], ['G3', 1.6, 0.35], ['C4', 2.0, 0.6]]), ...lead([['E5', 1.06, 0.45], ['C5', 2.0, 0.55]], { duty: 0.5, gain: 0.45 })];
J['1st-2'] = [...lead([['C5', 0, 0.1], ['C5', 0.13, 0.1], ['C5', 0.26, 0.1], ['E5', 0.4, 0.3], ['C5', 0.76, 0.1], ['E5', 0.88, 0.1], ['G5', 1.0, 0.34], ['E5', 1.4, 0.1], ['G5', 1.52, 0.1], ['C6', 1.64, 0.9, { vib: [7, 0.012, 0.15] }]]),
  ...bass([['C3', 0, 0.4], ['G3', 0.4, 0.36], ['C4', 1.0, 0.34], ['F3', 1.4, 0.2], ['C4', 1.64, 0.9]]), ...lead([['E5', 1.64, 0.9], ['G5', 1.64, 0.9]], { duty: 0.5, gain: 0.3 })];
J['1st-3'] = [...lead([...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => [['C5', 'E5', 'G5', 'C6', 'E6', 'G6', 'C7', 'E6'][i], i * 0.075, 0.08]), ['C7', 0.6, 0.5, { vib: [9, 0.012, 0.1] }],
  ['G6', 1.2, 0.08], ['E6', 1.3, 0.08], ['G6', 1.4, 0.08], ['C7', 1.5, 0.9, { vib: [8, 0.015, 0.15] }]]),
  ...bass([['C3', 0, 0.6], ['F3', 0.6, 0.55], ['G3', 1.2, 0.3], ['C4', 1.5, 0.9]]), ...lead([['G5', 0.6, 0.5], ['E5', 1.5, 0.9]], { duty: 0.5, gain: 0.35 })];
// 2ND (about 1.6 s)
J['2nd-1'] = [...lead([['E5', 0, 0.12], ['G5', 0.14, 0.12], ['C6', 0.28, 0.12], ['G5', 0.42, 0.1], ['C6', 0.54, 0.7, { vib: [7, 0.012, 0.15] }]]), ...bass([['C4', 0, 0.4], ['G3', 0.42, 0.12], ['C4', 0.54, 0.7]])];
J['2nd-2'] = [...lead([['G4', 0, 0.1], ['B4', 0.12, 0.1], ['D5', 0.24, 0.1], ['G5', 0.36, 0.3], ['D5', 0.7, 0.1], ['G5', 0.82, 0.6, { vib: [7, 0.012, 0.15] }]]), ...bass([['G3', 0, 0.35], ['D3', 0.36, 0.3], ['G3', 0.82, 0.6]])];
J['2nd-3'] = [...lead([['C5', 0, 0.1], ['E5', 0.11, 0.1], ['G5', 0.22, 0.1], ['E5', 0.33, 0.1], ['C6', 0.44, 0.8, { vib: [8, 0.012, 0.12] }]]), ...bass([['C4', 0, 0.44], ['F3', 0.44, 0.2], ['C4', 0.66, 0.6]])];
// 3RD (about 1.1 s)
J['3rd-1'] = [...lead([['C5', 0, 0.12], ['E5', 0.14, 0.12], ['G5', 0.28, 0.6, { vib: [7, 0.01, 0.15] }]]), ...bass([['C4', 0, 0.28], ['G3', 0.28, 0.6]])];
J['3rd-2'] = [...lead([['D5', 0, 0.12], ['Fs5', 0.14, 0.12], ['A5', 0.28, 0.6, { vib: [7, 0.01, 0.15] }]]), ...bass([['D3', 0, 0.28], ['A3', 0.28, 0.6]])];
J['3rd-3'] = [...lead([['E5', 0, 0.1], ['G5', 0.11, 0.1], ['E5', 0.22, 0.1], ['C6', 0.33, 0.55, { vib: [8, 0.01, 0.1] }]]), ...bass([['C4', 0, 0.33], ['G3', 0.33, 0.55]])];
// MID, 4th-10th (about 0.8 s): neutral/mildly positive "done"
J['mid-1'] = [...lead([['C5', 0, 0.14], ['E5', 0.16, 0.14], ['C5', 0.32, 0.4]]), ...bass([['C4', 0, 0.3], ['G3', 0.32, 0.4]])];
J['mid-2'] = [...lead([['G4', 0, 0.14], ['C5', 0.16, 0.5, { vib: [6, 0.008, 0.2] }]]), ...bass([['C3', 0, 0.66]])];
J['mid-3'] = [...lead([['E5', 0, 0.12], ['D5', 0.14, 0.12], ['C5', 0.28, 0.45]]), ...bass([['G3', 0, 0.26], ['C4', 0.28, 0.45]])];
// LOW, 11th and below (about 1.2 s): descending, deflating (sliding down)
J['low-1'] = [...lead([['E5', 0, 0.18], ['D5', 0.2, 0.18], ['C5', 0.4, 0.18], ['A4', 0.6, 0.7, { slide: -0.12, vib: [5, 0.01, 0.2] }]]), ...bass([['C4', 0, 0.4], ['F3', 0.4, 0.2], ['A3', 0.6, 0.7, { slide: -0.12 }]])];
J['low-2'] = [...lead([['G5', 0, 0.15], ['F5', 0.17, 0.15], ['D5', 0.34, 0.15], ['B4', 0.51, 0.8, { slide: -0.2 }]]), ...bass([['G3', 0, 0.5], ['D3', 0.51, 0.8, { slide: -0.2 }]])];
J['low-3'] = [...lead([['C5', 0, 0.9, { slide: -0.4, vib: [6, 0.015, 0.1] }]]), ...bass([['C4', 0, 0.9, { slide: -0.4 }]]), ...lead([['G4', 0.05, 0.85, { slide: -0.35 }]], { duty: 0.5, gain: 0.4 })];
// LAST (about 2.5 s): sad trombone "wah wah wah waaaah" in chip style (a pulse with a wobbling duty and a pitch slide on the last long note)
const wah = { duty: 0.5, wah: [9, 1] };
J['last-1'] = [...lead([['Bb4', 0, 0.42, wah], ['A4', 0.5, 0.42, wah], ['Ab4', 1.0, 0.42, wah], ['G4', 1.5, 1.0, { ...wah, slide: -0.06, vib: [6, 0.03, 0.25] }]]), ...bass([['Bb3', 0, 0.42], ['A3', 0.5, 0.42], ['G3', 1.0, 0.42], ['G2', 1.5, 1.0]])];
J['last-2'] = [...lead([['D5', 0, 0.35, wah], ['C5', 0.42, 0.35, wah], ['B4', 0.84, 0.35, wah], ['Bb4', 1.26, 0.35, wah], ['A4', 1.68, 0.9, { ...wah, slide: -0.1, vib: [6, 0.03, 0.2] }]]), ...bass([['G3', 0, 0.8], ['F3', 0.84, 0.8], ['D3', 1.68, 0.9]])];
J['last-3'] = [...lead([['F5', 0, 0.4, wah], ['E5', 0.55, 0.4, wah], ['Eb4', 1.1, 0.4, { ...wah, slide: 0 }], ['D4', 1.65, 1.1, { ...wah, slide: -0.35, vib: [5, 0.04, 0.3] }]]), ...bass([['D3', 0, 0.5], ['D3', 0.55, 0.5], ['D3', 1.1, 0.5], ['G2', 1.65, 1.1, { slide: -0.5 }]])];
const rep = Object.entries(J).map(([k, p]) => finish(p, k));
console.log(rep.join('\n'));

// fx41.mjs: FINISH JINGLES v2 (owner 12-07): sound EFFECTS, not tunes. DNA: d40 low-3 (a punchy synth note sliding down a long way) and
// d40 last-3 (drooping notes with a bass drop under them). Good places go UP in the same style: rising pitch sweeps, a punchy bass hit, a
// bright crushed shimmer. Same crushed-family timbre (pulse + triangle, 4-bit, sample-rate / 3) and level (-18 dB RMS) as d40.
// Places: low-1 and last-1 are d40 low-3 and last-3 unchanged. node fx41.mjs -> ../fin2/d41-finish-<place>-<n>.wav (deterministic)
import { writeFileSync, mkdirSync, copyFileSync } from 'node:fs';
import { wav16 } from './make.mjs';
const R = 22050, TAU = 2 * Math.PI;
mkdirSync('../fin2', { recursive: true });
let seed = 4242; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
// a swept voice: pitch goes f0 -> f1 along u^pow (exponential in pitch). wave pulse|tri|noise. wob: [Hz, depth] duty wobble, vib: [Hz, depth, delay s], trem: [Hz, depth]
function sweep(wave, f0, f1, len, o = {}) {
  const n = Math.round(len * R), x = new Float64Array(n); let ph = 0;
  for (let i = 0; i < n; i++) {
    const t = i / R, u = t / len, f = f0 * (f1 / f0) ** (u ** (o.pow || 1)) * (o.vib && t > (o.vib[2] || 0) ? 1 + o.vib[1] * Math.sin(TAU * o.vib[0] * t) : 1);
    ph += f / R; let v;
    if (wave === 'tri') v = 1 - 4 * Math.abs((ph % 1) - 0.5);
    else if (wave === 'noise') v = rnd();
    else { const d = (o.duty ?? 0.25) + (o.wob ? o.wob[1] * 0.2 * Math.sin(TAU * o.wob[0] * t) : 0); v = (ph % 1) < d ? 1 : -1; }
    const env = Math.min(1, t / (o.att || 0.003)) * (o.decay ? Math.exp(-t * o.decay) : 1) * Math.min(1, (len - t) / Math.min(0.1, len * 0.3)) * (o.trem ? 1 - o.trem[1] * (0.5 - 0.5 * Math.cos(TAU * o.trem[0] * t)) : 1);
    x[i] = v * env * (o.gain ?? 1);
  }
  return x;
}
const kick = (len = 0.22, f0 = 170, f1 = 42, gain = 1.2) => sweep('tri', Math.max(f0, 130), Math.max(f1, 62), len, { pow: 0.45, decay: 7, gain });         // the punchy bass hit
const tick = (len = 0.035, gain = 0.7) => sweep('noise', 1, 1, len, { decay: 90, gain });                                      // a crushed noise click on the attack
const place = (parts) => { const L = Math.max(...parts.map(([at, s]) => Math.round(at * R) + s.length)), o = new Float64Array(L);
  for (const [at, s] of parts) { const a = Math.round(at * R); for (let i = 0; i < s.length; i++) o[a + i] += s[i]; } return o; };
const crush = (x, bits, div) => { let h = 0; const q = 2 ** (bits - 1); return x.map((v, i) => { if (i % div === 0) h = v; return Math.round(h * q) / q; }); };
const rmsOf = (x) => Math.sqrt(x.reduce((a, v) => a + v * v, 0) / x.length) || 1e-9;
const out = [];
function finish(parts, name) {
  const x = crush(place(parts), 4, 3), tgt = 10 ** (-18 / 20), soft = (k) => x.map((v) => Math.tanh(v * k / 0.7) * 0.7); let lo = 0.01, hi = 100;
  for (let it = 0; it < 30; it++) { const m = Math.sqrt(lo * hi); if (rmsOf(soft(m)) < tgt) lo = m; else hi = m; }
  const y = soft(hi), f = Math.round(0.03 * R); for (let i = 0; i < f; i++) y[y.length - 1 - i] *= i / f;
  writeFileSync(`../fin2/d41-finish-${name}.wav`, wav16(y)); let pk = 0; for (const v of y) pk = Math.max(pk, Math.abs(v));
  out.push(`${name} ${(y.length / R).toFixed(2)}s rms ${(20 * Math.log10(rmsOf(y))).toFixed(1)} pk ${(20 * Math.log10(pk)).toFixed(1)}`);
}
const shimmer = (f, len, at, gain = 0.5) => [[at, sweep('pulse', f, f * 1.02, len, { duty: 0.125, vib: [11, 0.012, 0.05], trem: [9, 0.5], decay: 1.4, gain })],
  [at, sweep('pulse', f * 1.5, f * 1.53, len, { duty: 0.5, trem: [9, 0.6], decay: 1.8, gain: gain * 0.6 })]];
// ---- 1ST (about 2.4 s): the biggest, most uplifting: bass hit, a long accelerating rise, a bright shimmer, a final punch
finish([[0, kick(0.3, 190, 40, 1.4)], [0, tick()], [0, sweep('pulse', 130, 2093, 1.0, { pow: 1.8, duty: 0.25, decay: 0.3 })], [0, sweep('tri', 65, 523, 1.0, { pow: 1.8, gain: 0.8 })],
  [1.0, kick(0.35, 200, 38, 1.5)], [1.0, tick(0.04, 0.9)], ...shimmer(2093, 1.4, 1.0, 0.7), [1.0, sweep('pulse', 523, 523, 1.2, { duty: 0.5, decay: 1.6, gain: 0.5 })], [1.0, sweep('tri', 130.8, 130.8, 1.3, { decay: 1.8, gain: 0.8 })]], '1st-1');
finish([[0, kick(0.25, 170, 42, 1.2)], [0, sweep('pulse', 196, 784, 0.45, { pow: 1.4, decay: 0.8 })], [0.5, kick(0.25, 180, 42, 1.25)], [0.5, tick()], [0.5, sweep('pulse', 392, 1568, 0.45, { pow: 1.4, decay: 0.8 })],
  [1.0, kick(0.35, 200, 38, 1.5)], [1.0, tick(0.04, 0.9)], [1.0, sweep('pulse', 784, 3136, 0.5, { pow: 1.3, decay: 0.6 })], ...shimmer(3136, 1.2, 1.4, 0.6), [1.0, sweep('tri', 98, 196, 0.6, { gain: 0.9, decay: 2 })]], '1st-2');
finish([[0, kick(0.3, 190, 40, 1.4)], [0, tick()], ...[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((k) => [k * 0.07, sweep('pulse', 261.6 * 2 ** (k / 4), 261.6 * 2 ** ((k + 1) / 4), 0.07, { duty: 0.25, gain: 0.8 })]),
  [0.85, kick(0.4, 210, 36, 1.6)], [0.85, tick(0.05, 1)], ...shimmer(2093, 1.5, 0.85, 0.75), [0.85, sweep('tri', 130.8, 130.8, 1.4, { decay: 1.8, gain: 0.8 })], [1.2, sweep('pulse', 3136, 4186, 0.5, { duty: 0.125, decay: 3, gain: 0.4 })]], '1st-3');
// ---- 2ND (about 1.4 s)
finish([[0, kick(0.25, 170, 42, 1.2)], [0, tick()], [0, sweep('pulse', 196, 1046, 0.5, { pow: 1.5, decay: 0.8 })], [0.5, kick(0.2, 190, 44, 1.2)], ...shimmer(1046, 0.9, 0.5, 0.55)], '2nd-1');
finish([[0, kick(0.22, 160, 44, 1.1)], [0, sweep('pulse', 330, 660, 0.3, { pow: 1.2, decay: 1 })], [0.32, kick(0.22, 170, 44, 1.2)], [0.32, tick()], [0.32, sweep('pulse', 523, 1318, 0.4, { pow: 1.3, decay: 1 })],
  [0.72, sweep('pulse', 1318, 1318, 0.6, { duty: 0.5, vib: [10, 0.012, 0.05], decay: 3, gain: 0.5 })]], '2nd-2');
finish([[0, kick(0.25, 170, 42, 1.2)], [0, tick()], [0, sweep('tri', 98, 392, 0.5, { pow: 1.4, gain: 0.9 })], [0, sweep('pulse', 392, 1568, 0.5, { pow: 1.6, decay: 1 })], [0.5, sweep('pulse', 1568, 1568, 0.8, { duty: 0.125, trem: [11, 0.5], decay: 2.5, gain: 0.55 })],
  [0.5, sweep('pulse', 784, 784, 0.8, { duty: 0.5, decay: 2.5, gain: 0.4 })]], '2nd-3');
// ---- 3RD (about 0.9 s)
finish([[0, kick(0.2, 160, 44, 1.2)], [0, tick()], [0, sweep('pulse', 261.6, 784, 0.35, { pow: 1.3, decay: 1 })], [0.35, sweep('pulse', 784, 784, 0.5, { duty: 0.5, vib: [9, 0.012, 0.05], decay: 4, gain: 0.5 })]], '3rd-1');
finish([[0, kick(0.2, 160, 44, 1.2)], [0, sweep('pulse', 293.7, 440, 0.25, { decay: 1 })], [0.27, kick(0.2, 170, 44, 1.2)], [0.27, tick()], [0.27, sweep('pulse', 440, 880, 0.3, { pow: 1.2, decay: 1 })], [0.58, sweep('pulse', 880, 880, 0.4, { duty: 0.125, decay: 5, gain: 0.45 })]], '3rd-2');
finish([[0, kick(0.22, 170, 42, 1.2)], [0, tick()], [0, sweep('tri', 130.8, 261.6, 0.3, { gain: 0.9 })], [0, sweep('pulse', 523, 1318, 0.3, { pow: 1.4, decay: 1.2 })], [0.3, sweep('pulse', 1318, 1318, 0.5, { duty: 0.25, trem: [12, 0.5], decay: 5, gain: 0.5 })]], '3rd-3');
// ---- MID, 4th to 10th (about 0.6 s): neutral, one level punch, a small blip, no big rise or fall
finish([[0, kick(0.2, 150, 46, 1.1)], [0, tick()], [0, sweep('pulse', 523, 523, 0.35, { duty: 0.5, decay: 7, gain: 0.7 })]], 'mid-1');
finish([[0, kick(0.16, 150, 46, 1.0)], [0, sweep('pulse', 392, 392, 0.2, { duty: 0.5, decay: 8, gain: 0.6 })], [0.22, kick(0.2, 150, 46, 1.1)], [0.22, tick()], [0.22, sweep('pulse', 392, 392, 0.3, { duty: 0.5, decay: 8, gain: 0.6 })]], 'mid-2');
finish([[0, kick(0.2, 150, 46, 1.1)], [0, tick()], [0, sweep('pulse', 392, 523, 0.2, { decay: 5, gain: 0.7 })], [0.2, sweep('pulse', 523, 523, 0.4, { duty: 0.5, decay: 6, gain: 0.6 })]], 'mid-3');
// ---- LOW (about 1.2 s): option 1 is d40 low-3 itself; the others fall in the same style
copyFileSync('../fin/d40-finish-low-3.wav', '../fin2/d41-finish-low-1.wav');
finish([[0, kick(0.25, 160, 40, 1.3)], [0, tick()], [0, sweep('pulse', 784, 330, 0.7, { pow: 0.8, decay: 1 })], [0.5, sweep('pulse', 330, 196, 0.7, { duty: 0.5, decay: 2.5, gain: 0.7 })], [0.5, sweep('tri', 110, 73, 0.7, { decay: 2 })]], 'low-2');
finish([[0, kick(0.2, 150, 44, 1.2)], [0, sweep('pulse', 440, 330, 0.25, { decay: 2 })], [0.28, kick(0.2, 140, 40, 1.2)], [0.28, sweep('pulse', 330, 196, 0.35, { decay: 2 })], [0.6, sweep('tri', 147, 70, 0.7, { gain: 1.1, decay: 2 })], [0.6, sweep('pulse', 196, 110, 0.7, { duty: 0.5, decay: 3, gain: 0.6, vib: [6, 0.02, 0.1] })]], 'low-3');
// ---- LAST (about 2.5 s): the deepest, saddest. Option 1 is d40 last-3 itself
copyFileSync('../fin/d40-finish-last-3.wav', '../fin2/d41-finish-last-1.wav');
finish([[0, kick(0.3, 150, 36, 1.4)], [0, tick()], [0, sweep('pulse', 294, 294, 0.45, { duty: 0.5, wob: [9, 1], decay: 1.5 })], [0.5, sweep('pulse', 277, 277, 0.45, { duty: 0.5, wob: [9, 1], decay: 1.5 })],
  [1.0, sweep('pulse', 262, 262, 0.4, { duty: 0.5, wob: [9, 1], decay: 1.5 })], [1.45, sweep('pulse', 247, 110, 1.1, { pow: 0.7, duty: 0.5, wob: [8, 1], vib: [5, 0.03, 0.2], decay: 1.2 })],
  [1.45, sweep('tri', 123, 58, 1.4, { pow: 0.6, gain: 1.4, decay: 1.2 })]], 'last-2');
finish([[0, kick(0.25, 140, 40, 1.3)], [0, sweep('pulse', 349, 330, 0.45, { duty: 0.5, wob: [9, 1], decay: 1.5 })], [0.5, kick(0.25, 130, 38, 1.3)], [0.5, sweep('pulse', 311, 277, 0.45, { duty: 0.5, wob: [9, 1], decay: 1.5 })],
  [1.0, kick(0.3, 120, 34, 1.4)], [1.0, sweep('pulse', 262, 131, 0.5, { duty: 0.5, wob: [9, 1], decay: 1.5 })], [1.5, sweep('pulse', 131, 65, 1.1, { pow: 0.6, duty: 0.5, wob: [7, 1], vib: [5, 0.04, 0.2], decay: 1.5 })],
  [1.5, sweep('tri', 98, 52, 1.2, { pow: 0.5, gain: 1.5, decay: 1.4 })]], 'last-3');
console.log(out.join('\n'));

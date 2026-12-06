// gen4.mjs: GENERATED ABS pulse buzzes (d22) and reset whooshes/blips (d24). node gen4.mjs -> ../cand/d22-abs-N.wav, d24-reset-N.wav
import { writeFileSync } from 'node:fs';
import { wav16 } from './make.mjs';
const R = 22050, TAU = 2 * Math.PI; let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
const norm = (x) => { let p = 1e-9; for (const v of x) p = Math.max(p, Math.abs(v)); return x.map((v) => v * 10 ** (-6 / 20) / p); };
const out = (n, x) => writeFileSync(`../cand/${n}.wav`, wav16(norm(x)));
const lp = (x, a) => { let y = 0; return x.map((v) => (y += a * (v - y))); };
const gate = (n, hz, f) => { const x = new Float64Array(n); for (let i = 0; i < n; i++) { const ph = (i / R * hz) % 1; x[i] = ph < 0.5 ? f(i / R, ph) : 0; } return x; };
const N = Math.round(1.2 * R);
const win = (x) => x.map((v, i) => v * Math.min(1, i / (0.03 * R), (x.length - i) / (0.05 * R)));
// ABS 1: noise bursts 15 Hz, low-passed
out('d22-abs-1', win(lp(gate(N, 15, () => rnd()), 0.25)));
// ABS 2: 110 Hz square pulses at 14 Hz
out('d22-abs-2', win(lp(gate(N, 14, (t) => (Math.sin(TAU * 110 * t) > 0 ? 1 : -1)), 0.3)));
// ABS 3: soft 70 Hz thump pulses at 12 Hz (pedal pushback)
out('d22-abs-3', win(gate(N, 12, (t, ph) => Math.sin(TAU * 70 * t) * Math.exp(-ph * 14))));
// ABS 4: ticks (clicky) at 18 Hz
out('d22-abs-4', win(gate(N, 18, (t, ph) => rnd() * Math.exp(-ph * 90))));
// ABS 5: 200 Hz saw buzz pulsed at 13 Hz
out('d22-abs-5', win(lp(gate(N, 13, (t) => 2 * ((t * 200) % 1) - 1), 0.2)));
const M = Math.round(0.6 * R);
// reset 1: rising band-passed noise whoosh
{ const x = new Float64Array(M); let b = 0, l = 0; for (let i = 0; i < M; i++) { const t = i / M, f = 0.04 + 0.35 * t * t; const v = rnd(); l += f * (v - l); b += f * (l - b); x[i] = (l - b) * Math.sin(Math.PI * t) ** 1.5; } out('d24-reset-1', x); }
// reset 2: falling sine blip 1200 -> 300 Hz
{ const x = new Float64Array(M * 0.7 | 0); let ph = 0; for (let i = 0; i < x.length; i++) { const t = i / x.length; ph += (1200 - 900 * t) / R; x[i] = Math.sin(TAU * ph) * Math.exp(-t * 3) * Math.min(1, i / 60); } out('d24-reset-2', x); }
// reset 3: rewind: fast descending chip arpeggio
{ const f = [1568, 1318, 1047, 784, 659, 523], x = new Float64Array(Math.round(0.5 * R)); f.forEach((fr, k) => { const o = Math.round(k * 0.06 * R); for (let i = 0; i < 0.09 * R; i++) { const t = i / R; x[o + i] += (((t * fr) % 1) < 0.5 ? 1 : -1) * 0.5 * Math.exp(-t * 28); } }); out('d24-reset-3', x); }
// reset 4: soft whoosh down then tick
{ const x = new Float64Array(Math.round(0.55 * R)); let l = 0; for (let i = 0; i < 0.4 * R; i++) { const t = i / (0.4 * R); l += (0.3 - 0.25 * t) * (rnd() - l); x[i] = l * Math.sin(Math.PI * t) * 0.8; } for (let i = 0; i < 0.06 * R; i++) x[Math.round(0.42 * R) + i] += Math.sin(TAU * 1400 * i / R) * Math.exp(-i / R * 60); out('d24-reset-4', x); }
// reset 5: reversed bell tap (swell into the hit)
{ const n = Math.round(0.45 * R), x = new Float64Array(n); for (let i = 0; i < n; i++) { const t = i / R; x[i] = Math.sin(TAU * 784 * t + 2 * Math.exp(-t * 14) * Math.sin(TAU * 1568 * t)) * Math.exp(-t * 9); } x.reverse(); out('d24-reset-5', x); }

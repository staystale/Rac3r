// mix42.mjs: FINISH v3 (owner 12-07). MID = a near miss: d41 3rd-1's rising start cut over (no gap) into d41 low-1's falling end (3 joins).
// LAST = d41 last-3 overlapped into d41 low-2 (the arcade death) as one progressing sound (3 overlap amounts). Samples are already in the crushed
// family timbre at -18 dB RMS, so they are only joined (equal-power crossfades) and soft-limited to -3 dBFS peak.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { wav16 } from './make.mjs';
const R = 22050;
const rd = (f) => { const b = readFileSync(`../fin2/${f}.wav`), n = (b.length - 44) >> 1, s = new Float64Array(n); for (let i = 0; i < n; i++) s[i] = b.readInt16LE(44 + 2 * i) / 32768; return s; };
const rmsOf = (x) => Math.sqrt(x.reduce((a, v) => a + v * v, 0) / x.length) || 1e-9;
mkdirSync('../fin3', { recursive: true });
// join a (kept 0..aEnd s, faded out over xf) with b (from bStart s for bLen s, faded in over xf, starting at aEnd - xf + gap 0)
function join(a, aEnd, b, bStart, bLen, xf, fadeBin) {
  const ae = Math.round(aEnd * R), x = Math.round(xf * R), bs = Math.round(bStart * R), bl = Math.min(Math.round(bLen * R), b.length - bs), at = ae - x;
  const out = new Float64Array(at + bl);
  for (let i = 0; i < ae && i < a.length; i++) { const k = i >= at ? Math.cos(((i - at) / x) * Math.PI / 2) : 1; out[i] += a[i] * k; }
  const fin = Math.round((fadeBin ?? xf) * R);
  for (let i = 0; i < bl; i++) { const k = i < fin ? Math.sin((i / fin) * Math.PI / 2) : 1; out[at + i] += b[bs + i] * k; }
  const f = Math.round(0.03 * R); for (let i = 0; i < f; i++) out[out.length - 1 - i] *= i / f; return out;
}
const finish = (x, name) => { const y = x.map((v) => Math.tanh(v / 0.7) * 0.7); const k = 10 ** (-18 / 20) / rmsOf(y); const z = y.map((v) => Math.max(-0.7, Math.min(0.7, v * Math.min(k, 1.3))));
  writeFileSync(`../fin3/d42-finish-${name}.wav`, wav16(z)); let pk = 0; for (const v of z) pk = Math.max(pk, Math.abs(v)); return `${name} ${(z.length / R).toFixed(2)}s rms ${(20 * Math.log10(rmsOf(z))).toFixed(1)} pk ${(20 * Math.log10(pk)).toFixed(1)}`; };
const third = rd('d41-finish-3rd-1'), low1 = rd('d41-finish-low-1'), low2 = rd('d41-finish-low-2'), last3 = rd('d41-finish-last-3');
const rep = [];
// MID: the rise turns at 0.2 / 0.32 / 0.45 s of 3rd-1 (its rise ends about 0.35 s); the fall = the last 0.55 / 0.75 / 0.9 s of low-1 (the 3rd one with its punch)
[[0.2, 0.35, 0.55], [0.32, 0.15, 0.75], [0.45, 0, 0.9]].forEach(([turn, from, len], i) => rep.push(finish(join(third, turn, low1, from, len, 0.06, 0.04), `mid-${i + 1}`)));
// LAST: last-3 (the whole sound) into low-2, overlapped by 0.2 / 0.3 / 0.4 s at last-3's tail
[0.2, 0.3, 0.4].forEach((ov, i) => rep.push(finish(join(last3, last3.length / R, low2, 0, low2.length / R, ov, 0.08), `last-${i + 1}`)));
console.log(rep.join('\n'));
// d44: the owner's mid pick: 3rd-1's long rise (turn at 0.45 s) blended into low-1's short fall (the last 0.55 s), overlapped 100 ms (and 150 ms)
{ const wr = (x, n) => { const y = x.map((v) => Math.tanh(v / 0.7) * 0.7), k = 10 ** (-18 / 20) / rmsOf(y); writeFileSync(`../fin3/${n}.wav`, wav16(y.map((v) => Math.max(-0.7, Math.min(0.7, v * Math.min(k, 1.3)))))); return `${n} ${(x.length / R).toFixed(2)}s`; };
  console.log(wr(join(third, 0.45, low1, 0.35, 0.55, 0.10, 0.10), 'd44-finish-mid'), wr(join(third, 0.45, low1, 0.35, 0.55, 0.15, 0.15), 'd44-finish-mid-long')); }

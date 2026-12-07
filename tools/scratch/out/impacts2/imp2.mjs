// imp2.mjs: owner picks (12-07): heavy rock 1 + 3 as one combined hit (balanced, peak -3 dBFS); short cuts of the tree-leaves shake (0.3/0.4/0.5 s)
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { wav16 } from './make.mjs';
import { f32, hp2, rms, peak, setPeak, R } from './util.mjs';
mkdirSync('../imp2', { recursive: true });
const rd = (f) => { const b = readFileSync(f), n = (b.length - 44) >> 1, s = new Float64Array(n); for (let i = 0; i < n; i++) s[i] = b.readInt16LE(44 + 2 * i) / 32768; return s; };
const a = rd('../imp/impact-rock-heavy-1.wav'), c = rd('../imp/impact-rock-heavy-3.wav'), L = Math.max(a.length, c.length), m = new Float64Array(L);
const ka = 1 / rms(a), kc = 1 / rms(c); // equal RMS balance of the two hits, then one peak -3 dBFS
for (let i = 0; i < L; i++) m[i] = (a[i] || 0) * ka + (c[i] || 0) * kc;
writeFileSync('../imp2/impact-rock-heavy-1plus3.wav', wav16(setPeak(m, -3)));
console.log('combo', (L / R).toFixed(2), 's rms', (20 * Math.log10(rms(setPeak(m, -3)))).toFixed(1));
const START = +process.argv[2] || 2.5;
for (const len of [0.3, 0.4, 0.5]) {
  let x = hp2(Float64Array.from(f32('tl-399246').subarray(Math.round(START * R), Math.round((START + len) * R))), 250);
  const fi = Math.round(0.004 * R), fo = Math.round(0.12 * R); for (let i = 0; i < fi; i++) x[i] *= i / fi; for (let i = 0; i < fo; i++) x[x.length - 1 - i] *= i / fo;
  const tg = 10 ** (-24.4 / 20), soft = (k) => x.map((v) => Math.tanh(v * k / 0.5) * 0.5); let lo = 0.01, hi = 500; for (let it = 0; it < 30; it++) { const mm = Math.sqrt(lo * hi); if (rms(soft(mm)) < tg) lo = mm; else hi = mm; }
  const y = soft(hi); writeFileSync(`../imp2/impact-treeleaves-4-short-${Math.round(len * 1000)}ms.wav`, wav16(y)); console.log('tree', len, 'rms', (20 * Math.log10(rms(y))).toFixed(1), 'pk', (20 * Math.log10(peak(y))).toFixed(1));
}

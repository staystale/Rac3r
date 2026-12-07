// evsplit.mjs: split a decoded recording into single events (squelch / slap): node evsplit.mjs <decoded name> <prefix> [maxEvents] [minPeakDb]
// onset = the 5 ms RMS crossing floor + 25 % of (p95 - floor); events kept when isolated (the next onset starts after the end; an event never runs into the next hit), cut from 4 ms before
// the onset (a ~4 ms fade-in) to the point the envelope falls to near the floor (max 0.6 s) with a short fade-out (60 ms, or the tail if shorter).
// Each event is scaled to peak -3 dBFS. Writes ../mud3/<prefix>-<k>.wav and prints times.
import { writeFileSync, mkdirSync } from 'node:fs';
import { wav16 } from './make.mjs';
import { f32, hp2, rms, peak, setPeak, R } from './util.mjs';
mkdirSync('../mud3', { recursive: true });
const [name, prefix, maxN = '12', hpHz = '80'] = process.argv.slice(2);
const x = hp2(f32(name), +hpHz), w = Math.round(0.005 * R), e = [];
for (let i = 0; i + w <= x.length; i += w) e.push(rms(x.subarray(i, i + w)));
const s = [...e].sort((a, b) => a - b), floor = s[Math.floor(s.length * 0.2)], p95 = s[Math.floor(s.length * 0.95)], thr = floor + 0.25 * (p95 - floor), lowThr = floor + 0.1 * (p95 - floor);
const ons = []; let last = -100;
for (let i = 1; i < e.length; i++) if (e[i] > thr && e[i - 1] <= thr && (i - last) * 0.005 >= 0.18) { ons.push(i); last = i; }
const ev = [];
ons.forEach((o, k) => { let end = o; while (end < e.length - 1 && end - o < 120 && !(e[end] < lowThr && e[end + 1] < lowThr)) end++;
  const next = ons[k + 1] ?? 1e9; if ((next - end) * 0.005 < 0.05 && next !== 1e9) return; if ((end - o) * 0.005 < 0.1) return;
  const a = Math.max(0, o * w - Math.round(0.004 * R)), b = Math.min(x.length, end * w + Math.round(0.03 * R), next === 1e9 ? 1e12 : next * w - Math.round(0.006 * R)); if ((b - a) / R >= +(process.env.MINLEN || 0)) ev.push([a, b]); });
if (process.env.PICK) ev.sort((p, q) => rms(x.subarray(q[0], q[1])) * Math.sqrt(q[1] - q[0]) - rms(x.subarray(p[0], p[1])) * Math.sqrt(p[1] - p[0]));
const out = []; ev.slice(0, +maxN).forEach(([a, b], k) => { let y = Float64Array.from(x.subarray(a, b)); const fi = Math.round(0.004 * R), fo = Math.min(Math.round(0.06 * R), y.length >> 1);
  for (let i = 0; i < fi; i++) y[i] *= i / fi; for (let i = 0; i < fo; i++) y[y.length - 1 - i] *= i / fo; y = setPeak(y, -3);
  writeFileSync(`../mud3/${prefix}-${k + 1}.wav`, wav16(y)); out.push(`${prefix}-${k + 1} ${(a / R).toFixed(2)}s len ${((b - a) / R).toFixed(2)}s`); });
console.log(`${name}: ${ons.length} onsets, ${ev.length} clean events; wrote ${out.length}\n` + out.join('\n'));

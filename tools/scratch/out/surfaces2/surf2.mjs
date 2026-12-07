// surf.mjs: steady loops for the surface variation sources. For each source: find the steadiest 4.5-7 s stretch (lowest variation of the
// 0.25 s RMS, loud enough to be the tyres, not a quiet gap), optional high-pass (to take engine rumble out), crossfaded seam (make.mjs loopOf,
// 0.5 s), matched in RMS to the surface loop the game uses now, peak capped -3 dBFS. node surf.mjs  -> ../surf2/roadfx-<surface>-<n>.wav + report
import { writeFileSync, mkdirSync, readFileSync } from 'node:fs';
import { wav16, loopOf } from './make.mjs';
import { f32, hp2, lp2, rms, peak, R } from './util.mjs';
mkdirSync('../surf2', { recursive: true });
const TARGET = { gravel: -22.3, dirt: -22.3, sand: -22.3, mud: -15.9, grass: -15.9, snow: -29.0 };
// surface: [[decoded name, hpHz (0 = none), lpHz (0 = none), forced start s (optional), source note]]
const SPEC = JSON.parse(process.argv[2] ? readFileSync(process.argv[2], 'utf8') : '{}');
const env = (x, w) => { const e = []; for (let i = 0; i + w <= x.length; i += w) e.push(rms(x.subarray(i, i + w))); return e; };
const rep = [];
for (const [surf, list] of Object.entries(SPEC)) list.forEach(([name, hp, lp, start0], k) => {
  let x = f32(name); if (hp) x = hp2(x, hp); if (lp) x = lp2(x, lp);
  const w = Math.round(0.25 * R), e = env(x, w), sorted = [...e].sort((a, b) => a - b), p75 = sorted[Math.floor(sorted.length * 0.75)];
  const W = Math.min(28, Math.floor(Math.min(7, x.length / R - 0.3) / 0.25)); let best = null;
  if (start0 !== undefined) best = { i: Math.round(start0 / 0.25), cv: 0 }; else
  for (let i = 0; i + W <= e.length; i++) { const s = e.slice(i, i + W), m = s.reduce((a, v) => a + v, 0) / W; if (m < p75 * 0.6) continue;
    const cv = Math.sqrt(s.reduce((a, v) => a + (v - m) ** 2, 0) / W) / m; if (!best || cv < best.cv) best = { i, cv }; }
  if (!best) { rep.push(`${surf}-${k + 1} ${name} NO STEADY STRETCH`); return; }
  const seg = x.slice(best.i * w, (best.i + W) * w), lo = loopOf(seg, 0.5) || seg;
  const tgt = 10 ** (TARGET[surf] / 20), soft = (k) => lo.map((v) => Math.tanh(v * k / 0.7) * 0.7); let kLo = 0.01, kHi = 400;
  for (let it = 0; it < 30; it++) { const km = Math.sqrt(kLo * kHi); if (rms(soft(km)) < tgt) kLo = km; else kHi = km; }
  const out = soft(kHi);
  const a = rms(out.subarray(0, 1100)), b = rms(out.subarray(out.length - 1100));
  const file = `roadfx-${surf}-${k + 1}.wav`; writeFileSync(`../surf2/${file}`, wav16(out));
  const db = (v) => (20 * Math.log10(v)).toFixed(1);
  rep.push(`${file.padEnd(22)} ${name.padEnd(9)} ${(best.i * 0.25).toFixed(2)}s+${(out.length / R).toFixed(1)}s cv ${best.cv.toFixed(2)} rms ${db(rms(out))} pk ${db(peak(out))} seam ${db(a)}/${db(b)}`);
});
console.log(rep.join('\n'));

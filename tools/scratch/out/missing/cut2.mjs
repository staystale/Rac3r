// cut1.mjs: cut the group-1 candidates out of the decoded recordings -> ../cand/*.wav (22050 mono 16-bit, peak -6 dBFS, hard start)
// spec: name: [[src, startS, lenS, rate?, fadeOutS?, fadeInS?], ...]  several pieces are layered (placed at +atS when given as 7th)
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { wav16 } from './make.mjs';
import { f32, hp2, resample, setPeak, R } from './util.mjs';
mkdirSync('../cand', { recursive: true });
const SPEC = {
  'c11-jack-1':[['jack-877387',0,2.6,1,0.2]],'c11-jack-2':[['jack-877387',3.0,2.4,1,0.2]],'c11-jack-3':[['jack-877387',7.0,2.6,1,0.2]],
  'c11-jack-4':[['mk-1131',1.9,1.5,1,0.15]],'c11-jack-5':[['mk-1131',0.05,1.0,0.85,0.15],['jack-877387',3.2,1.2,1,0.2,0.01,0.9]],
  'c11-wheelgun-1':[['wg-383887',1.6,1.4,1,0.12]],'c11-wheelgun-2':[['wg-84694',2.0,1.6,1,0.12]],'c11-wheelgun-3':[['wg-466716',0,1.0,1,0.1]],
  'c11-wheelgun-4':[['wg-349398',2.0,1.2,1,0.1]],'c11-wheelgun-5':[['wg-397932',1.2,1.4,1,0.12]],
  'c11-fuel-1':[['fuel-396492',4.7,3.0,1,0.4,0.05]],'c11-fuel-2':[['fuel-451551',1.9,3.0,1,0.4,0.05]],'c11-fuel-3':[['fuel-787479',0,3.0,1,0.4,0.05]],
  'c11-fuel-4':[['fuel-117419',0,3.0,1,0.4,0.05]],'c11-fuel-5':[['fuel-73691',7.0,3.0,1,0.4,0.05]],
  'c09-flag-1':[['flag-541088',3.8,2.2,1,0.4,0.1]],'c09-flag-2':[['flag-679984',7.4,2.2,1,0.4,0.1]],'c09-flag-3':[['flag-330638',0,2.2,1,0.4,0.05]],
  'c09-flag-4':[['flag-844390',2.3,2.2,1,0.4,0.05]],'c09-flag-5':[['flag-57280',1.8,2.2,1,0.4,0.1]],
};
const rep = [];
for (const [name, pieces] of Object.entries(SPEC)) {
  const parts = pieces.map(([src, st, len, rate = 1, fo = 0.05, fi = 0.002, at = 0]) => {
    let x = Float64Array.from(f32(src).subarray(Math.round(st * R), Math.round((st + len) * R)));
    x = hp2(x, 70); if (rate !== 1) x = resample(x, rate); // rate < 1: slower and deeper
    const a = Math.round(fi * R), b = Math.round(fo * R); for (let i = 0; i < a; i++) x[i] *= i / a; for (let i = 0; i < b && i < x.length; i++) x[x.length - 1 - i] *= i / b;
    return { x, at };
  });
  const total = Math.max(...parts.map((p) => Math.round(p.at * R) + p.x.length)), out = new Float64Array(total);
  for (const p of parts) { const o = Math.round(p.at * R); for (let i = 0; i < p.x.length; i++) out[o + i] += p.x[i]; }
  writeFileSync(`../cand/${name}.wav`, wav16(setPeak(out, -6))); rep.push(name + ' ' + (total / R).toFixed(2) + ' s');
}
console.log(rep.length, 'candidates');

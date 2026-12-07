// cut1.mjs: cut the group-1 candidates out of the decoded recordings -> ../cand/*.wav (22050 mono 16-bit, peak -6 dBFS, hard start)
// spec: name: [[src, startS, lenS, rate?, fadeOutS?, fadeInS?], ...]  several pieces are layered (placed at +atS when given as 7th)
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { wav16 } from './make.mjs';
import { f32, hp2, resample, setPeak, R } from './util.mjs';
mkdirSync('../cand', { recursive: true });
const SPEC = {
  'd21-lowrange-1':[['lv-399449',0.3,0.6,0.8,0.1,0.002]],'d21-lowrange-2':[['lv-389705',0,0.44,0.8,0.1,0.002]],'d21-lowrange-3':[['lv-876049',1.4,0.6,1,0.1,0.002]],
  'd21-lowrange-4':[['mk-2858',0,0.5,0.85,0.12,0.002]],'d21-lowrange-5':[['mk-2857',0,0.5,0.75,0.1,0.002],['lv-389705',0,0.44,0.75,0.1,0.002,0.15]],
  'd23-repair-1':[['wg-466716',0,1.0,1,0.1,0.002],['lv-389705',0,0.44,1,0.1,0.002,1.1]],
  'd23-repair-2':[['wg-383887',1.6,1.2,1,0.1,0.002],['lv-530074',0.55,0.6,1,0.1,0.002,1.3]],
  'd23-repair-3':[['lv-530074',0.5,1.8,1,0.15,0.002]],
  'd23-repair-4':[['wg-835173',0,0.43,1,0.05,0.002],['wg-835173',0,0.43,0.9,0.05,0.002,0.3],['wg-835173',0,0.43,0.8,0.05,0.002,0.6]],
  'd23-repair-5':[['mk-1131',1.9,1.2,1,0.1,0.002],['wg-349398',2.0,1.0,1,0.1,0.002,1.3]],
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

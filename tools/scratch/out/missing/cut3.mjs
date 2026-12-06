// cut1.mjs: cut the group-1 candidates out of the decoded recordings -> ../cand/*.wav (22050 mono 16-bit, peak -6 dBFS, hard start)
// spec: name: [[src, startS, lenS, rate?, fadeOutS?, fadeInS?], ...]  several pieces are layered (placed at +atS when given as 7th)
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { wav16 } from './make.mjs';
import { f32, hp2, resample, setPeak, R } from './util.mjs';
mkdirSync('../cand', { recursive: true });
const SPEC = {
  'c18-thunder-1':[['th-486557',5,7,1,1.5,0.2]],'c18-thunder-2':[['th-474605',87,8,1,1.5,0.3]],'c18-thunder-3':[['th-580540',10,8,1,1.5,0.3]],
  'c18-thunder-4':[['th-867420',100,8,1,1.5,0.3]],'c18-thunder-5':[['th-867420',227,8,1,1.5,0.3]],
  'c20-sheep-1':[['sh-881590',6,2.5,1,0.2,0.05]],'c20-sheep-2':[['sh-383144',12.5,2,1,0.2,0.05]],'c20-sheep-3':[['sh-867852',5.5,2,1,0.2,0.05]],
  'c20-sheep-4':[['sh-321967',0,1.3,1,0.1,0.01]],'c20-sheep-5':[['sh-515881',0.9,1.0,1,0.1,0.01]],
  'c20-cow-1':[['cw-163727',0,3,1,0.3,0.01]],'c20-cow-2':[['cw-546481',0,1.4,1,0.2,0.01]],'c20-cow-3':[['cw-546479',0.5,2.1,1,0.2,0.01]],
  'c20-cow-4':[['cw-867553',0,3,1,0.3,0.01]],'c20-cow-5':[['cw-513565',3,3,1,0.3,0.01]],
  'c20-thud-1':[['td-872227',0,0.4,1,0.05,0.002]],'c20-thud-2':[['td-653910',0,0.26,1,0.04,0.002]],'c20-thud-3':[['td-496187',0,0.33,1,0.05,0.002]],
  'c20-thud-4':[['td-504626',0,0.6,1,0.1,0.002]],'c20-thud-5':[['td-336495',0,0.16,1,0.03,0.002]],
  'c20-poof-1':[['pf-817695',0,0.8,1,0.15,0.005]],'c20-poof-2':[['pf-208111',0,0.9,1,0.2,0.005]],'c20-poof-3':[['pf-739070',1.2,1.4,1,0.25,0.005]],
  'c20-poof-4':[['pf-532234',0,0.8,1,0.15,0.005]],'c20-poof-5':[['pf-332602',0,0.8,1,0.15,0.005]],
  'c19-train-1':[['tr-482206',5,9,1,2,1.5]],'c19-train-2':[['tr-798831',14,10,1,2,1.5]],'c19-train-3':[['tr-530296',0,8,1,2,0.5]],
  'c19-train-4':[['tr-593096',0,7,1,1.5,0.3]],'c19-train-5':[['tr-482206',12,9,1,2,1.5]],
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

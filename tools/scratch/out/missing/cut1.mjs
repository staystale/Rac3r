// cut1.mjs: cut the group-1 candidates out of the decoded recordings -> ../cand/*.wav (22050 mono 16-bit, peak -6 dBFS, hard start)
// spec: name: [[src, startS, lenS, rate?, fadeOutS?, fadeInS?], ...]  several pieces are layered (placed at +atS when given as 7th)
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { wav16 } from './make.mjs';
import { f32, hp2, resample, setPeak, R } from './util.mjs';
mkdirSync('../cand', { recursive: true });
const SPEC = {
  'c01-handbrake-1-pull': [['hb-200974', 0.2, 0.85, 1, 0.12]], 'c01-handbrake-1-release': [['hb-435844', 0.15, 0.45, 1, 0.1]],
  'c01-handbrake-2-pull': [['hb-185745', 0.08, 0.75, 1, 0.1]], 'c01-handbrake-2-release': [['hb-725189', 0.25, 0.55, 1, 0.1]],
  'c01-handbrake-3-pull': [['hb-629323', 0.2, 0.55, 1, 0.1]], 'c01-handbrake-3-release': [['hb-126043', 0.9, 0.7, 1, 0.12]],
  'c01-handbrake-4-pull': [['hb-405416', 0.08, 0.6, 1, 0.1]], 'c01-handbrake-4-release': [['hb-126043', 2.35, 0.55, 1, 0.12]],
  'c01-handbrake-5-pull': [['hb-495238', 0, 0.3, 1.0, 0.05, 0, 0], ['hb-495238', 0, 0.3, 1.1, 0.05, 0, 0.09], ['hb-495238', 0, 0.3, 1.2, 0.05, 0, 0.18], ['hb-495238', 0, 0.3, 1.3, 0.08, 0, 0.27]],
  'c01-handbrake-5-release': [['sw-842480', 0, 0.25, 0.9, 0.08]],
  'c02-lights-1-on': [['sw-423512', 0.6, 0.3, 1, 0.1]], 'c02-lights-1-off': [['sw-423512', 1.37, 0.3, 1, 0.1]],
  'c02-lights-2-on': [['sw-788643', 0, 0.23, 1, 0.06]], 'c02-lights-2-off': [['sw-348224', 0, 0.12, 0.85, 0.05]],
  'c02-lights-3-on': [['sw-878244', 0, 0.21, 1, 0.06]], 'c02-lights-3-off': [['sw-842480', 0, 0.29, 0.9, 0.08]],
  'c02-lights-4-on': [['sw-556636', 0, 0.42, 1, 0.08]], 'c02-lights-4-off': [['sw-556636', 0.42, 0.19, 0.9, 0.06]],
  'c02-lights-5-on': [['sw-88659', 0, 0.19, 1, 0.06]], 'c02-lights-5-off': [['sw-88659', 0.17, 0.38, 0.9, 0.1]],
  'c03-absTcs-1': [['oga51-switch5', 0, 0.4, 1, 0.1]], 'c03-absTcs-2': [['oga51-switch12', 0, 0.4, 1, 0.1]],
  'c03-absTcs-3': [['oga51-switch22', 0, 0.4, 1, 0.1]], 'c03-absTcs-4': [['mk-2857', 0, 0.5, 1, 0.12]], 'c03-absTcs-5': [['mk-2585', 0, 0.5, 1, 0.12]],
  'c05-speedo-1': [['mk-1124', 0, 0.2, 0.8, 0.05]], 'c05-speedo-2': [['mk-1109', 0, 0.3, 0.85, 0.12]], 'c05-speedo-3': [['mk-1117', 0, 0.29, 0.8, 0.08]],
  'c05-speedo-4': [['oga51-click3', 0, 0.3, 0.75, 0.08]], 'c05-speedo-5': [['ogaui-button2', 0, 0.3, 0.85, 0.1]],
  'c04-indicator-1': [['ind-384405', 0.2, 0.9, 1, 0.05]], 'c04-indicator-2': [['ind-629304', 0.2, 0.9, 1, 0.05]], 'c04-indicator-3': [['ind-544640', 1.0, 0.9, 1, 0.05]],
  'c15-buy-1': [['coin-608433', 0, 0.54, 1, 0.1]], 'c15-buy-2': [['coin-538146', 0, 0.9, 1, 0.2]], 'c15-buy-3': [['coin-478647', 0.05, 1.0, 1, 0.2]],
  'c15-buy-4': [['till-794903', 0, 1.4, 1, 0.25]], 'c15-buy-5': [['till-584168', 1.4, 1.6, 1, 0.3]],
  'c16-paint-1': [['spray-555112', 0.1, 1.6, 1, 0.2, 0.03]], 'c16-paint-2': [['spray-415207', 1.0, 1.6, 1, 0.2, 0.03]], 'c16-paint-3': [['spray-657793', 0.1, 1.4, 1, 0.2, 0.03]],
  'c16-paint-4': [['spray-90187', 0.4, 1.6, 1, 0.2, 0.03]], 'c16-paint-5': [['spray-200377', 0.1, 1.4, 1, 0.2, 0.03]],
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

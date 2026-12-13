// _radiussum.mjs - table and weave numbers from _rigradius.mjs output. node _radiussum.mjs file.json [FROM TO]
import { readFileSync } from 'node:fs';
const rows = JSON.parse(readFileSync(process.argv[2], 'utf8').split('\n')[0]);
const from = Number(process.argv[3] || 80), to = Number(process.argv[4] || 100);
const win = rows.filter((r) => r.prog >= from && r.prog <= to);
const mean = (k) => (win.reduce((a, r) => a + r[k], 0) / win.length).toFixed(2);
console.log('rows', win.length, 'v', mean('v'), 'lineR', mean('lineR'), 'cabR(v/yaw)', mean('cabR'), 'lineAy', mean('lineAy'), 'cabKin(v*yaw)', mean('cabKin'), 'cabAy', mean('cabAy'),
  'trKin', win[0].trKin == null ? '-' : mean('trKin'), 'trAy', win[0].trAy == null ? '-' : mean('trAy'), 'steerDeg', mean('steerDeg'), 'hitch', mean('hitchDeg'));
// the cab's error to its aim (m, line frame) and the steering's swing about its mean
const err = rows.filter((r) => r.prog >= from - 15 && r.prog <= to + 15).map((r) => ({ t: r.t, e: r.crossLine - (r.aim - r.lineOff), s: r.steerDeg, yaw: r.yaw }));
const swing = (key) => { const vals = err.map((x) => x[key]); const mid = vals.reduce((a, b) => a + b, 0) / vals.length; const dev = vals.map((v) => v - mid);
  let crossings = 0; for (let i = 1; i < dev.length; i++) if (dev[i - 1] * dev[i] < 0) crossings++;
  return { mean: +mid.toFixed(2), min: +Math.min(...vals).toFixed(2), max: +Math.max(...vals).toFixed(2), zeroCrossings: crossings, spanS: +(err[err.length - 1].t - err[0].t).toFixed(1) }; };
console.log('aim error m', JSON.stringify(swing('e')), '\nsteer deg', JSON.stringify(swing('s')), '\nyaw rad/s', JSON.stringify(swing('yaw')));
console.log('prog lineR cabR lineAy cabKin cabAy trKin trAy err steer');
for (const r of win.filter((_, i) => i % 3 === 0)) console.log(r.prog, r.lineR, r.cabR, r.lineAy, r.cabKin, r.cabAy, r.trKin, r.trAy, (r.crossLine - (r.aim - r.lineOff)).toFixed(2), r.steerDeg);

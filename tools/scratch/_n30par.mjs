// _n30par.mjs - aifieldcheck runs of the n30 ovals, four at a time (scratch): node
// tools/scratch/_n30par.mjs "<level> <car> <seed>" ... (12 cars, difficulty 2, 5 laps; GRASSOVALS=1)
import { execFile } from 'node:child_process';
const runs = process.argv.slice(2).map((text) => text.split(' '));
const one = ([level, car, seed]) => new Promise((done) => execFile('node',
  ['tools/aifieldcheck.mjs', level, car, '2', '12', seed, '5'],
  { maxBuffer: 1e7, env: { ...process.env, GRASSOVALS: '1' } }, (err, out) => done(out || String(err))));
for (let i = 0; i < runs.length; i += 4)
  for (const out of await Promise.all(runs.slice(i, i + 4).map(one))) console.log(out);

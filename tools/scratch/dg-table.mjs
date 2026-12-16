// dg-table.mjs (worker DG) - sums dg-batch output files per circuit and difficulty: node tools/scratch/dg-table.mjs off.txt on.txt ...
import { readFileSync } from 'node:fs';
const keys = ['swerveNoCar', 'dodgeNoCar', 'dodgeAll', 'liftBadS', 'lostBadS', 'dodgeS', 'passes', 'contactEps', 'lap', 'best', 'putBack'];
for (const f of process.argv.slice(2)) {
  const rows = readFileSync(f, 'utf8').split('\n').filter((l) => l.includes('{')).map((l) => JSON.parse(l.slice(l.indexOf('{'))));
  const by = {}; for (const r of rows) { const k = r.lv + ' d' + r.d; (by[k] ??= []).push(r); }
  console.log('== ' + f + '   (sum of seeds; lap, best = mean)'); console.log('case'.padEnd(20) + keys.map((k) => k.padStart(12)).join(''));
  for (const [k, a] of Object.entries(by)) console.log(k.padEnd(20) + keys.map((q) => String(+(a.reduce((s, r) => s + r[q], 0) / ((q === 'lap' || q === 'best') ? a.length : 1)).toFixed(1)).padStart(12)).join(''));
}

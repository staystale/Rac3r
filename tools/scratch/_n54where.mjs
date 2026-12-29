// _n37where.mjs - where the owner gains on EXPERT, corner by corner, from _n37owner.mjs (owner.json)
// and _n37ai.mjs (ai.json) in the current folder; the lap is named by its time in the file.
import { readFileSync } from 'node:fs';
const ai = Object.values(JSON.parse(readFileSync('ai.json'))), own = Object.values(JSON.parse(readFileSync('owner.json')));
const lap = own.find((row) => row.time === +process.env.OT), ctx = ai.find((row) => row.owner === +process.env.OT);
const mine = lap.prof, exp = ctx.ranks.find((row) => row.rank === 'EXPERT').prof, n = mine.n;
const t = (prof, m) => prof.t[Math.min(n - 1, m)] - prof.t[0];
console.log('laps', t(mine, n), t(exp, n));
let last = 0;
const min = (list, a, b) => Math.min(...list.slice(a, b)), max = (list, a, b) => Math.max(...list.slice(a, b));
for (const [i, corner] of lap.corners.entries()) {
  const next = lap.corners[i + 1];
  const from = Math.max(0, corner.from - 60), to = next ? Math.max(corner.to + 5, next.from - 60) : n - 1;
  const gain = (t(exp, to) - t(exp, from)) - (t(mine, to) - t(mine, from));
  const a = corner.from, b = corner.to + 1;
  console.log('corner', corner.n, a + '-' + b, 'R', corner.minR, 'gain', gain.toFixed(2), 's | slowest', (min(mine.v, a, b) * 3.6).toFixed(0), 'vs', (min(exp.v, a, b) * 3.6).toFixed(0),
    '| entry', (mine.v[from] * 3.6).toFixed(0), 'vs', (exp.v[from] * 3.6).toFixed(0), '| exit', (mine.v[b] * 3.6).toFixed(0), 'vs', (exp.v[b] * 3.6).toFixed(0),
    '| over edge m', max(mine.edge, a, b).toFixed(1), 'vs', max(exp.edge, a, b).toFixed(1), '| slip max', (max(mine.slip.map(Math.abs), a, b)).toFixed(2), 'vs', (max(exp.slip.map(Math.abs), a, b)).toFixed(2));
}
const share = (prof, test) => { let sum = 0; for (let m = 1; m < n; m++) if (test(m)) sum += prof.t[m] - prof.t[m - 1]; return (100 * sum / t(prof, n)).toFixed(0) + '%'; };
for (const [name, prof] of [['owner', mine], ['EXPERT', exp]]) console.log(name, 'full gas', share(prof, (m) => prof.thr[m] > 0.95), 'part gas', share(prof, (m) => prof.thr[m] > 0.05 && prof.thr[m] <= 0.95), 'brake', share(prof, (m) => prof.brk[m] > 0.05), 'over edge', share(prof, (m) => prof.edge[m] > 0), 'top', (Math.max(...prof.v) * 3.6).toFixed(0), 'mean side g', (prof.ay.reduce((s, a) => s + Math.abs(a), 0) / n / 9.81).toFixed(2), 'handbrake', prof.hb ? share(prof, (m) => prof.hb[m]) : '-');
console.log('C1 metre by metre: speed km/h owner / EXPERT | gas | brake | off the middle m');
for (let m = 110; m <= 0; m += 15) console.log(m, (mine.v[m] * 3.6).toFixed(0), (exp.v[m] * 3.6).toFixed(0), '|', mine.thr[m].toFixed(1), exp.thr[m].toFixed(1), '|', mine.brk[m].toFixed(1), exp.brk[m].toFixed(1), '|', mine.lat[m].toFixed(1), exp.lat[m].toFixed(1), '| slip', mine.slip[m].toFixed(2), exp.slip[m].toFixed(2), mine.hb[m] ? 'HANDBRAKE' : '');

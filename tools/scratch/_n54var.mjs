// _n54var.mjs <level> <car> <source> - 6 EXPERT drivers (seeds 1..6) alone, one flying lap each: how far apart sideways they drive (sd of the
// middle's place across the road, m) averaged over the metres where the road bends (centre radius under 120 m), and their lap times
import { driveLaps, RIVAL_RANKS, prepLevel } from './_n54lib.mjs';
import fs from 'node:fs';
const [level, car, source] = process.argv.slice(2);
let row = null;
for (const d of ['C:/Users/Admin/Desktop/G/_ailaps1229b/new', 'C:/Users/Admin/Desktop/G/_n37-laps']) for (const n of fs.readdirSync(d)) if (n.startsWith(`${source || level}_${car}_`) && n.endsWith('.json')) { const l = JSON.parse(fs.readFileSync(`${d}/${n}`)); if (!row || l.time < row.time) row = l; }
const lv = prepLevel(level), runs = [], times = [];
for (let seed = 1; seed <= 6; seed++) {
  const lat = new Float64Array(Math.ceil(lv.total) + 1).fill(NaN);
  const res = driveLaps({ ...row, level }, level, RIVAL_RANKS.find((r) => r.rank === 'EXPERT').from, 2, (c, drv, i, q, done) => { if (done === 1) lat[Math.floor(q.trackDist)] = (q.side === 'left' ? 1 : -1) * q.dist; }, seed);
  runs.push(lat); times.push(res.times[1] ?? res.times[0]);
}
let sum = 0, n = 0, wide = 0;
for (let m = 0; m < lv.total - 1; m++) {
  if (!(Math.abs(lv.kappa[m]) > 1 / 120)) continue;
  const v = runs.map((r) => r[m]).filter(Number.isFinite); if (v.length < 4) continue;
  const mean = v.reduce((a, b) => a + b) / v.length, sd = Math.sqrt(v.reduce((a, b) => a + (b - mean) ** 2, 0) / v.length);
  sum += sd; n++; wide = Math.max(wide, Math.max(...v) - Math.min(...v));
}
console.log(level, 'EXPERT x6 seeds: mean sd across the road in bends', (sum / n).toFixed(2), 'm; widest spread', wide.toFixed(1), 'm; laps', times.map((t) => t.toFixed(1)).join(' '));

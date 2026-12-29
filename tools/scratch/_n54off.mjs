// _n54off.mjs <case-level> <car> <rank> - where (metres) a rank's flying laps go past the road edge, and spin starts
import { driveLaps, RIVAL_RANKS, prepLevel } from './_n54lib.mjs';
import fs from 'node:fs';
const [level, car, rank, source] = process.argv.slice(2);
const dirs = ['C:/Users/Admin/Desktop/G/_ailaps1229b/new', 'C:/Users/Admin/Desktop/G/_n37-laps'];
let row = null;
for (const d of dirs) for (const n of fs.readdirSync(d)) if (n.startsWith(`${source || level}_${car}_`) && n.endsWith('.json')) { const l = JSON.parse(fs.readFileSync(`${d}/${n}`)); if (!row || l.time < row.time) row = l; }
const lv = prepLevel(level), half = lv.width / 2, hist = {};
driveLaps({ ...row, level }, level, RIVAL_RANKS.find((r) => r.rank === rank).from, 3, (c, drv, i, q, done) => {
  if (done < 3 && isFinite(q.dist) && q.dist > half) { const k = Math.floor(q.trackDist / 20) * 20; hist[k] = (hist[k] || 0) + 1 / 120; }
});
console.log(Object.entries(hist).map(([k, v]) => `${k}m ${v.toFixed(1)}s`).join(' | '));

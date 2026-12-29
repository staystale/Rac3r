// _n54g.mjs <level> <car> <source level> - EXPERT's flying laps: sideways g (path curvature x v^2) p50/p90/p99/max, top speed, path length vs centre
import { driveLaps, RIVAL_RANKS, prepLevel } from './_n54lib.mjs';
import fs from 'node:fs';
const [level, car, source] = process.argv.slice(2);
let row = null;
for (const d of ['C:/Users/Admin/Desktop/G/_ailaps1229b/new', 'C:/Users/Admin/Desktop/G/_n37-laps']) for (const n of fs.readdirSync(d)) if (n.startsWith(`${source || level}_${car}_`) && n.endsWith('.json')) { const l = JSON.parse(fs.readFileSync(`${d}/${n}`)); if (!row || l.time < row.time) row = l; }
const lv = prepLevel(level); const gs = []; let top = 0, prevAng = null, travel = 0, px = null, py = null;
driveLaps({ ...row, level }, level, RIVAL_RANKS.find((r) => r.rank === 'EXPERT').from, 3, (c, drv, i, q, done) => {
  if (done !== 1) return;
  const v = Math.hypot(c.vx, c.vy); top = Math.max(top, v);
  const ang = Math.atan2(c.vy, c.vx);
  if (prevAng !== null && v > 8) { let d = ang - prevAng; d = Math.atan2(Math.sin(d), Math.cos(d)); gs.push(Math.abs(d * 120 * v) / 9.81); }
  prevAng = ang; if (px !== null) travel += Math.hypot(c.x - px, c.y - py); px = c.x; py = c.y;
});
gs.sort((a, b) => a - b); const p = (f) => gs[Math.floor(f * gs.length)].toFixed(2);
console.log(level, car, 'path g p50', p(0.5), 'p90', p(0.9), 'p99', p(0.99), 'top km/h', (top * 3.6).toFixed(0), 'driven m', travel.toFixed(0), 'centre m', lv.total.toFixed(0));

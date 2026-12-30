import { driveLaps, RIVAL_RANKS, prepLevel } from './_n54lib.mjs';
import { groundAt } from '../../src/world/wear.ts';
import fs from 'node:fs';
const [level, car, rank, source] = process.argv.slice(2);
let row = null;
for (const d of ['C:/Users/Admin/Desktop/G/_ailaps1229b/new', 'C:/Users/Admin/Desktop/G/_n37-laps']) for (const n of fs.readdirSync(d)) if (n.startsWith(`${source || level}_${car}_`) && n.endsWith('.json')) { const l = JSON.parse(fs.readFileSync(`${d}/${n}`)); if (!row || l.time < row.time) row = l; }
const lv = prepLevel(level), half = lv.width / 2, hist = {}, deep = {};
driveLaps({ ...row, level }, level, RIVAL_RANKS.find((r) => r.rank === rank).from, 3, (c, drv, i, q, done) => {
  if (done < 3 && isFinite(q.dist) && q.dist > half) { const id = groundAt(c.x, c.y).surface?.id ?? '?'; hist[id] = (hist[id] || 0) + 1 / 120; deep[id] = Math.max(deep[id] || 0, q.dist - half); }
}, +(process.env.SEED || 0));
console.log(Object.entries(hist).map(([k, v]) => `${k} ${v.toFixed(2)}s max ${deep[k].toFixed(1)}m past edge`).join(' | ') || 'none');

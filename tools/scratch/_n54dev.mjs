// _n54dev.mjs <level> <rank> - per 40 m of a flying lap: the car's distance from the line it follows, speed, time into the lap
import { driveLaps, ownerRows, RIVAL_RANKS, L } from './_n54lib.mjs';
import { racingLine } from '../../src/ai/line.ts';
const [levelId, rank] = process.argv.slice(2);
const row = ownerRows()[0], along = RIVAL_RANKS.find((r) => r.rank === rank).from;
let last = -1, tLap = 0, startT = null; const out = [];
driveLaps(row, levelId, along, 2, (car, drv, input, q, lapsDone) => {
  if (lapsDone !== 1) return;
  const m = Math.floor(q.trackDist / 40) * 40;
  if (m === last) return; last = m;
  const line = racingLine(L.LEVEL, null, drv.traits.linkShare || 0), i = Math.round(q.trackDist / line.sp) % line.n;
  const dev = Math.hypot(car.x - line.pts[i].x, car.y - line.pts[i].y);
  out.push(`${m} dev ${dev.toFixed(1)} v ${(Math.hypot(car.vx, car.vy) * 3.6).toFixed(0)} lineR ${line.pts[i].R.toFixed(0)}`);
});
console.log(out.join('\n'));

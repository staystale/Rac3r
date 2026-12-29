// _n54trace.mjs <level> <rank> <from> <to> - one flying lap: where the car is against the line, the driver's lateral target
import { driveLaps, ownerRows, RIVAL_RANKS, L } from './_n54lib.mjs';
import { racingLine } from '../../src/ai/line.ts';
const [levelId, rank, from, to] = process.argv.slice(2);
const row = ownerRows().find((r) => r.time === 64.383);
const along = RIVAL_RANKS.find((r) => r.rank === rank).from;
let lastM = -1;
const res = driveLaps(row, levelId, along, 2, (car, drv, input, q, lapsDone) => {
  if (lapsDone !== 1) return;
  const m = Math.floor(q.trackDist);
  if (m === lastM || m < +from || m > +to || m % 4) return;
  lastM = m;
  const line = racingLine(L.LEVEL, null, drv.traits.linkShare || 0), i = Math.round(q.trackDist / line.sp) % line.n;
  const latSide = (q.side === 'left' ? 1 : -1) * q.dist;
  console.log(m, 'car lat', latSide.toFixed(1), 'line', line.pts[i].off.toFixed(1), 'clB', (drv.state.clB ?? 0).toFixed(2), 'mist', drv.state.mist ? drv.state.mist.kind : '-',
    'xy', car.x.toFixed(0), car.y.toFixed(0), 'line xy', line.pts[i].x.toFixed(0), line.pts[i].y.toFixed(0), 'v', (Math.hypot(car.vx, car.vy) * 3.6).toFixed(0), 'brk', input.brake.toFixed(1), 'steer', input.steer.toFixed(2));
});
console.log(res.times.map((x) => x.toFixed(2)), 'skill', res.traits.skill, 'lineQ', res.traits.lineQ, 'paceK', res.traits.paceK, 'cornerGain', res.traits.cornerGain);

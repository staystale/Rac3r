// _cutreset.mjs - WHY A RESET CAN GO FAR BACK (game/drivenspot.ts, node only): the reset's record
// follows the car on the road and is HELD where the car left it after a time off the road; the held
// record takes the car's place again only when that is no further on than the car has driven.
// A shortcut across the open ground (the lap passing close to itself) rejoins the road much
// further on than the car drove, so for RELEASE_M of road after it the record stays where the car
// left: a reset then goes back to where it left. This drives the centre line, cuts straight
// across to the nearest far stretch of the road and drives on 60 m, then reads the record.
// RESETREJOIN=1 node tools/scratch/_cutreset.mjs [level]   (?resetrejoin on)
import * as L from '../../src/lab.ts';
import { noteDriven } from '../../src/game/drivenspot.ts';

const id = process.argv[2] || 'slidden-hill';
L.setLevel(id);
const sub = L.LEVEL.subtrack, total = sub.totalDist;
const at = (dist, across = 0) => L.onTrack(sub, ((dist % total) + total) % total, across, {});
const car = { x: 0, y: 0, _driven: null, _lastOn: null };
const place = (point) => { car.x = point.x; car.y = point.y; noteDriven(L.LEVEL, sub, car); };

let best = null;
for (let from = 0; from < total; from += 10) {
  for (let ahead = 200; ahead < total / 2; ahead += 10) {
    const gap = Math.hypot(at(from).x - at(from + ahead).x, at(from).y - at(from + ahead).y);
    if (gap < 90 && (!best || ahead > best.ahead)) best = { from, ahead, gap };
  }
}
if (!best) {
  console.log('CUT', id, 'no stretch of the road passes within 90 m of one 200 m or more on');
  process.exit(0);
}
for (let dist = Math.max(0, best.from - 100); dist <= best.from; dist += 0.5) place(at(dist));
const leftAt = best.from;
const target = at(best.from + best.ahead);
const start = at(best.from);
const steps = Math.ceil(best.gap / 0.5);
for (let i = 1; i <= steps; i++) {
  place({ x: start.x + (target.x - start.x) * i / steps, y: start.y + (target.y - start.y) * i / steps });
}
const report = (label) => {
  const place = L.querySubtrack(sub, car.x, car.y).trackDist;
  let back = place - car._driven.dist;
  if (back < -total / 2) back += total;
  if (back > total / 2) back -= total;
  console.log('CUT', id, process.env.RESETREJOIN ? 'resetrejoin' : 'as before', label,
    'record at', Math.round(car._driven.dist), 'held', !!car._driven.held,
    'car at road', Math.round(place), '=> a reset goes back', Math.round(back), 'm');
};
report(`left the road at ${leftAt}, crossed ${best.gap.toFixed(0)} m, rejoined ${best.ahead} m on:`);
for (let dist = best.from + best.ahead; dist < best.from + best.ahead + 150; dist += 0.5) {
  place(at(dist));
  if (Math.abs(dist - (best.from + best.ahead + 60)) < 0.25) report('60 m on the road after:');
}
report('150 m on the road after:');
process.exit(0);

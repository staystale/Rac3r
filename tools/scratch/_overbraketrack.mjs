// _overbraketrack.mjs <level> <from> <to> <diff> <seed> <out.json>: the AI car's path (x, y, speed km/h, brake)
// between two road m, and the road's edges there, for a picture (PANZER=1 for panzer; OVERBRAKE=1 for the fix)
import { writeFileSync } from 'node:fs';
import { makeCar, step, reset, PHYSICS_STEP_SECONDS } from '../../src/vehicle.ts';
import * as L from '../../src/lab.ts';
import { addStageLevels } from '../../src/stagegen.ts';
addStageLevels();
const { createAIDriver } = await import('../../src/ai/circuit.ts');
const { aiTraits } = await import('../../src/ai/traits.ts');
const [lv, from, to, diff, seed, out] = process.argv.slice(2);
Math.random = ((s) => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; })(+seed * 7919 + 17);
L.setLevel(lv); L.clearWear();
const st = L.LEVEL.subtrack, hw = st.width / 2;
const car = makeCar('rally-4x4'), p = L.onTrack(st, st.totalDist - 30, 0, {}); reset(car, p.x, p.y, p.rot);
const drv = createAIDriver(L.LEVEL, aiTraits(+diff, 0, 1, +seed));
const trail = []; let t = 0, prev = null, laps = 0;
while (t < 200) {
  L.applyGround(car, PHYSICS_STEP_SECONDS);
  const inp = drv.drive(car, PHYSICS_STEP_SECONDS); step(car, inp, PHYSICS_STEP_SECONDS); t += PHYSICS_STEP_SECONDS;
  const q = L.querySubtrack(st, car.x, car.y);
  if (prev !== null && isFinite(q.dist) && prev > st.totalDist - 60 && q.trackDist < 60) laps++;
  if (isFinite(q.dist)) prev = q.trackDist;
  if (laps >= 1 && q.trackDist >= +from && q.trackDist <= +to) trail.push([car.x, car.y, Math.hypot(car.vx, car.vy) * 3.6, inp.brake ?? 0, q.dist]);
  if (laps >= 1 && q.trackDist > +to + 40) break;
}
const edges = { left: [], right: [], mid: [] };
for (let d = +from; d <= +to; d += 2) {
  const a = L.onTrack(st, d, -hw, {}), b = L.onTrack(st, d, hw, {}), m = L.onTrack(st, d, 0, {});
  edges.left.push([a.x, a.y]); edges.right.push([b.x, b.y]); edges.mid.push([m.x, m.y]);
}
writeFileSync(out, JSON.stringify({ trail, edges, hw }));
console.log('points', trail.length);

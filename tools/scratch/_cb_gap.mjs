// _cb_gap.mjs (scratch, worker CB) - ?racegrip: A BUILD'S GAP to the purpose-built cars of its series.
// Every item is measured: the game AI's lap on a track (the AI driver of ai/circuit.ts, difficulty 4,
// flying laps 2-3 where the track loops, else the first lap), top speed, 0-100, and steady lateral g
// at 60 and 150 km/h (warm tyres, tarmac: the downforce shows at 150).
//   ITEMS='[{"label":"..","id":"..","kind":"P|R|B","tyre":"id"}]' node tools/scratch/_cb_gap.mjs <track> [laps]
// kind P: a roster car as it is; R: a road version's race row as it was (the purpose-built car of its
// pair); B: the road car at its race levels (levelMods + rallyBuildSpec), the tyre fitted if given.
import { makeCar, step, reset, PHYSICS_STEP_SECONDS as DT } from '../../src/vehicle.ts';
import { ROSTER, applyTyre, tyreOf, GRAVITY } from '../../src/cars.ts';
import { CAR_STATS } from '../../src/carstats.ts';
import { SURFACES } from '../../src/world/surfaces.ts';
import * as L from '../../src/lab.ts';
import { addStageLevels } from '../../src/stagegen.ts';
import { createAIDriver } from '../../src/ai/circuit.ts';
import { aiTraits } from '../../src/ai/traits.ts';
import { racingLine } from '../../src/ai/line.ts';
import { levelMods, rallyLevels, rallyRowOf, rallyBuildSpec, levelsOf } from '../../src/carlevels.ts';
import { planGripOf } from '../../src/racegrip.ts';
import { measureCarGrip } from './_cb_grip.mjs';

addStageLevels();
const track = process.argv[2] || 'thruston', LAPS = +(process.argv[3] || 3);
const items = JSON.parse(process.env.ITEMS || '[]');
const DIFF = +(process.env.DIFF || 4);

import { carOf } from './_cb_car.mjs';

/** The lap: flying laps' mean (2..LAPS) or the first. */
function lapOf(item, fig) {
  L.setLevel(track); L.clearWear();
  const st = L.LEVEL.subtrack, ln = racingLine(L.LEVEL), car = carOf(item), p0 = ln.pts[0];
  if (!CAR_STATS[car.spec.id.split('#')[0]]) CAR_STATS[car.spec.id.split('#')[0]] = { ...measureCarGrip(() => carOf(item)), zeroTo100: fig.z100, topKph: fig.top };
  reset(car, p0.x, p0.y, p0.h);
  const drv = createAIDriver(L.LEVEL, aiTraits(DIFF, 0, 1, 3));
  let t = 0, prog = 0, last = null, off = 0, laps = 0; const marks = [];
  while (t < 500 && laps < LAPS) {
    L.barrierClamp(car); L.solidClamp(car); L.applyGround(car, DT);
    step(car, drv.drive(car, DT, { cars: [], lap: 2, laps: 9 }), DT); t += DT;
    const q = L.querySubtrack(st, car.x, car.y);
    if (last !== null && isFinite(q.dist)) { let dd = q.trackDist - last; if (dd < -st.totalDist / 2) dd += st.totalDist; prog += dd; }
    if (isFinite(q.dist)) last = q.trackDist;
    const now = Math.floor(prog / st.totalDist);
    if (now > laps) { laps = now; marks.push(t); }
    if (laps >= 1 && q.dist > st.width / 2) off += DT;
  }
  if (marks.length < 1) return { lap: null, off };
  const lap = marks.length >= LAPS ? (marks[LAPS - 1] - marks[0]) / (LAPS - 1) : marks[0];
  return { lap: +lap.toFixed(2), off: +off.toFixed(1), first: +marks[0].toFixed(1) };
}

const RACE_TARMAC = SURFACES.racetarmac;
/** top speed and 0-100 on race tarmac, warm tyres (carmeasure.ts's way). */
function launch(item) {
  const ready = () => { const c = carOf(item); reset(c, 0, 0, 0); c.tyreT = [85, 85, 85, 85]; return c; };
  let best = null, top = 0;
  const flat = ready();
  for (let time = 0; time < 60; time += DT) { flat.surface = RACE_TARMAC; step(flat, { steer: 0, throttle: 1, brake: 0, handbrake: 0 }, DT); top = Math.max(top, flat.t.vLong); if (best === null && flat.t.vLong >= 27.78) best = time; }
  for (const cap of [0.9, 0.8, 0.7, 0.6]) {
    const c = ready();
    for (let time = 0; time < 30; time += DT) { c.surface = RACE_TARMAC; step(c, { steer: 0, throttle: c.t.vLong < 15 ? cap : 1, brake: 0, handbrake: 0 }, DT); if (c.t.vLong >= 27.78) { if (best === null || time < best) best = time; break; } }
  }
  return { top: Math.round(top * 3.6), z100: best === null ? null : +best.toFixed(1) };
}

for (const item of items) {
  const fig = launch(item);
  const out = { label: item.label, ...lapOf(item, fig), ...fig };
  const g = measureCarGrip(() => carOf(item), true);
  out.g60 = g.g60; out.g150 = g.g150;
  console.log(JSON.stringify(out));
}

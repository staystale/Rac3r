// _overbrakestages.mjs <levels,> <car> <diffs,> <seeds,>: one AI alone on rally stages, as aidrivecheck, per
// seed: stage time, seconds off the road, worst m past the edge, excursions past 10 m (a put-back's worth)
// and stalls (under 2 m/s for 3 s). PANZER=1 lists panzer. OVERBRAKE=1 turns the fix on.
import { makeCar, step, reset, PHYSICS_STEP_SECONDS } from '../../src/vehicle.ts';
import * as L from '../../src/lab.ts';
import { addStageLevels } from '../../src/stagegen.ts';
addStageLevels();
const { createAIDriver } = await import('../../src/ai/circuit.ts');
const { aiTraits } = await import('../../src/ai/traits.ts');
const [lvs, carId = 'rally-4x4', ds = '1,2,3', ss = '1,2,3,4,5,6,7,8,9,10,11,12'] = process.argv.slice(2);
function run(lv, d, seed) {
  // (a seeded stream: wear and debris draw Math.random, so an off / on pair sees the same draws)
  Math.random = ((s) => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; })(seed * 7919 + 17);
  L.setLevel(lv); L.clearWear();
  const st = L.LEVEL.subtrack, hw = st.width / 2, S = L.LEVEL.stage;
  const car = makeCar(carId), p = L.onTrack(st, st.totalDist - 30, 0, {}); reset(car, p.x, p.y, p.rot);
  const drv = createAIDriver(L.LEVEL, aiTraits(d, 0, 1, seed));
  let t = 0, t0 = null, prev = null, laps = 0, off = 0, worst = 0, exc = 0, wasFar = false, still = 0, stalls = 0;
  while (t < 400) {
    L.applyGround(car, PHYSICS_STEP_SECONDS);
    step(car, drv.drive(car, PHYSICS_STEP_SECONDS), PHYSICS_STEP_SECONDS); t += PHYSICS_STEP_SECONDS;
    const q = L.querySubtrack(st, car.x, car.y);
    if (prev !== null && isFinite(q.dist) && prev > st.totalDist - 60 && q.trackDist < 60) { laps++; if (laps === 1) t0 = t; }
    if (S && laps === 1 && prev !== null && prev < S.finish && q.trackDist >= S.finish && q.trackDist - prev < 30) break;
    if (laps >= 1) {
      const over = q.dist - hw;
      if (over > 0) off += PHYSICS_STEP_SECONDS;
      if (over > worst) worst = over;
      const far = over > 10; if (far && !wasFar) exc++; wasFar = far;
      still = Math.hypot(car.vx, car.vy) < 2 ? still + PHYSICS_STEP_SECONDS : 0; if (still > 3) { stalls++; still = -1e9; }
    }
    if (isFinite(q.dist)) prev = q.trackDist;
  }
  return { time: laps ? t - t0 : NaN, off, worst, exc, stalls };
}
for (const lv of lvs.split(',')) for (const d of ds.split(',').map(Number)) {
  const rows = ss.split(',').map(Number).map((s) => run(lv, d, s));
  const mean = (k) => rows.reduce((a, r) => a + r[k], 0) / rows.length;
  const sum = (k) => rows.reduce((a, r) => a + r[k], 0);
  console.log(JSON.stringify({ lv, d, n: rows.length, time: +mean('time').toFixed(2), off: +mean('off').toFixed(2), worst: +mean('worst').toFixed(1), exc: sum('exc'), stalls: sum('stalls'), dnf: rows.filter((r) => isNaN(r.time)).length }));
}

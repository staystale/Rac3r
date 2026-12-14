// _wrc2aidump.mjs <level> <from> <to> [diff]: the AI driver's per-step dump on a stage between two road m,
// and the off-road seconds by 25 m (run with PANZER=1 FAFE=1 in the environment; FLAT=1 drives on flat ground)
import { makeCar, step, reset, PHYSICS_STEP_SECONDS } from '../../src/vehicle.ts';
import * as L from '../../src/lab.ts';
import { addStageLevels } from '../../src/stagegen.ts';
addStageLevels();
const { createAIDriver } = await import('../../src/ai/circuit.ts');
const { aiTraits } = await import('../../src/ai/traits.ts');
const [lv, from, to, diff = '4'] = process.argv.slice(2);
L.setLevel(lv); L.clearWear();
if (process.env.FLAT) L.LEVEL.climb = () => 0;
const st = L.LEVEL.subtrack, hw = st.width / 2;
const car = makeCar('rally-4x4'); const p = L.onTrack(st, st.totalDist - 30, 0, {}); reset(car, p.x, p.y, p.rot);
const drv = createAIDriver(L.LEVEL, aiTraits(+diff, 0, 1));
let t = 0, prev = null, laps = 0, nextLog = 0, off = 0, offAt = [];
while (t < 200) {
  L.applyGround(car, PHYSICS_STEP_SECONDS); const inp = drv.drive(car, PHYSICS_STEP_SECONDS); step(car, inp, PHYSICS_STEP_SECONDS); t += PHYSICS_STEP_SECONDS;
  const q = L.querySubtrack(st, car.x, car.y);
  if (prev !== null && isFinite(q.dist) && prev > st.totalDist - 60 && q.trackDist < 60) laps++;
  if (isFinite(q.dist)) prev = q.trackDist;
  if (laps >= 1 && q.dist > hw) { off += PHYSICS_STEP_SECONDS; offAt.push(Math.round(q.trackDist / 25) * 25); }
  if (laps >= 1 && q.trackDist >= +from && q.trackDist <= +to && t >= nextLog) {
    nextLog = t + 0.25;
    const sp = Math.hypot(car.vx, car.vy);
    console.log(`t ${t.toFixed(1)} m ${q.trackDist.toFixed(0)} off-centre ${q.dist.toFixed(2)} (half ${hw}) speed ${(sp * 3.6).toFixed(0)} km/h steer ${(inp.steer ?? 0).toFixed(2)} thr ${(inp.throttle ?? 0).toFixed(2)} brk ${(inp.brake ?? 0).toFixed(2)} ${JSON.stringify(Object.fromEntries(Object.entries(drv.state || {}).filter(([, v]) => typeof v === 'number').map(([k, v]) => [k, +v.toFixed(2)])))}`);
  }
  if (laps >= 1 && q.trackDist > L.LEVEL.stage.finish && prev !== null) break;
}
const hist = {}; for (const m of offAt) hist[m] = (hist[m] || 0) + PHYSICS_STEP_SECONDS;
console.log('off total', off.toFixed(1), 's; by 25 m bucket:', JSON.stringify(Object.fromEntries(Object.entries(hist).map(([k, v]) => [k, +v.toFixed(1)]))));
const surf = L.LEVEL.subtrack.sectors || null; console.log('road surface mu', st.sectors?.[0]?.surface?.mu, 'half', hw);

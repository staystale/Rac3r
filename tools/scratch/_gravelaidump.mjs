// _gravelaidump.mjs <level> <from> <to> [diff]: _overbrakedump plus the grip the plan reads at the car (muPlan) against the surface under it (mu)
import { makeCar, step, reset, PHYSICS_STEP_SECONDS } from '../../src/vehicle.ts';
import * as L from '../../src/lab.ts';
import { addStageLevels } from '../../src/stagegen.ts';
addStageLevels();
const { createAIDriver } = await import('../../src/ai/circuit.ts');
const { aiTraits } = await import('../../src/ai/traits.ts');
const { profileOf } = await import('../../src/ai/line.ts');
const [lv, from, to, diff = '4'] = process.argv.slice(2);
L.setLevel(lv); L.clearWear();
if (process.env.FLAT) L.LEVEL.climb = () => 0;
const st = L.LEVEL.subtrack, hw = st.width / 2;
const car = makeCar('rally-4x4'); const p = L.onTrack(st, st.totalDist - 30, 0, {}); reset(car, p.x, p.y, p.rot);
if (process.env.WARM) car.tyreT = [+process.env.WARM, +process.env.WARM, +process.env.WARM, +process.env.WARM];
const traits = aiTraits(+diff, 0, 1), drv = createAIDriver(L.LEVEL, traits);
let pth = 0, dth = 0, t = 0, prev = null, laps = 0, nextLog = 0, off = 0, offAt = [];
while (t < 200) {
  L.applyGround(car, PHYSICS_STEP_SECONDS); const inp = drv.drive(car, PHYSICS_STEP_SECONDS); step(car, inp, PHYSICS_STEP_SECONDS); t += PHYSICS_STEP_SECONDS;
  { const th = Math.atan2(car.vy, car.vx); let d = th - pth; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; dth = 0.9 * dth + 0.1 * d / PHYSICS_STEP_SECONDS; pth = th; }
  const q = L.querySubtrack(st, car.x, car.y);
  if (prev !== null && isFinite(q.dist) && prev > st.totalDist - 60 && q.trackDist < 60) laps++;
  if (isFinite(q.dist)) prev = q.trackDist;
  if (laps >= 1 && q.dist > hw) { off += PHYSICS_STEP_SECONDS; offAt.push(Math.round(q.trackDist / 25) * 25); }
  if (laps >= 1 && q.trackDist >= +from && q.trackDist <= +to && t >= nextLog) {
    nextLog = t + 0.1;
    const sp = Math.hypot(car.vx, car.vy);
    console.log(`t ${t.toFixed(1)} m ${q.trackDist.toFixed(0)} off-centre ${q.dist.toFixed(2)} (half ${hw}) speed ${(sp * 3.6).toFixed(0)} km/h steer ${(inp.steer ?? 0).toFixed(2)} thr ${(inp.throttle ?? 0).toFixed(2)} brk ${(inp.brake ?? 0).toFixed(2)} slipR ${(car.t.slipR||0).toFixed(2)} slipF ${(car.t.slipF||0).toFixed(2)} vT ${((drv.state.vT||0)*3.6).toFixed(0)} latg ${(sp * dth / 9.81).toFixed(2)} mu ${car.surface.mu} muPlan ${(drv.state.path?.pts?.[drv.state.i]?.mu ?? NaN).toFixed(2)} R ${(drv.state.path?.pts?.[drv.state.i]?.R ?? NaN).toFixed(0)} raw ${((drv.state.path ? profileOf(drv.state.path, car.spec, undefined, traits.kBrake, traits.paceK)[drv.state.i] : NaN) * 3.6).toFixed(0)} pkF ${(car.t.aPeakF||0).toFixed(2)} pkR ${(car.t.aPeakR||0).toFixed(2)} vPlan ${((drv.state.vPlan||0)*3.6).toFixed(0)}`);
  }
  if (laps >= 1 && q.trackDist > L.LEVEL.stage.finish && prev !== null) break;
}
const hist = {}; for (const m of offAt) hist[m] = (hist[m] || 0) + PHYSICS_STEP_SECONDS;
console.log('off total', off.toFixed(1), 's; by 25 m bucket:', JSON.stringify(Object.fromEntries(Object.entries(hist).map(([k, v]) => [k, +v.toFixed(1)]))));
const surf = L.LEVEL.subtrack.sectors || null; console.log('road surface mu', st.sectors?.[0]?.surface?.mu, 'half', hw);

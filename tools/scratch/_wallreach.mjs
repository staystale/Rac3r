// _wallreach.mjs - MEASURE ONLY (the AI-barrier plan): how far a racing field's cars are from the
// nearest barrier segment, so a "skip the clamps when out of reach" test can be sized. The field as
// tools/fieldbench.mjs runs it (N AI + one, the same calls); every 10 steps each car's distance
// from its centre to the nearest barrier segment (all the level's barriers, brute force), as a
// share of the samples beyond 3, 4, 6 and 10 m. node tools/scratch/_wallreach.mjs [level] [car] [n]
import { makeCar, step, reset, PHYSICS_STEP_SECONDS } from '../../src/vehicle.ts';
import * as L from '../../src/lab.ts';
import { carContacts } from '../../src/contact.ts';
import { hit, hitRoll, applyBurst, stepDamage, tooInjured, repair } from '../../src/damage.ts';
import { tripCheck, rolling, stepRoll } from '../../src/roll.ts';
import { stepTipping } from '../../src/physics/tip.ts';
import { applyGround } from '../../src/world/wear.ts';
import { clampWorld } from '../../src/world/crossings.ts';
import { createAIDriver } from '../../src/ai/circuit.ts';
import { aiTraits } from '../../src/ai/traits.ts';
const [levelId = 'moanaco', carId = 'track-rwd', nArg = '19'] = process.argv.slice(2);
L.setLevel(levelId); L.clearWear();
const sub = L.LEVEL.subtrack, spawn = L.LEVEL.spawn, count = +nArg + 1;
const lateral = Math.max(1.6, Math.min(3.2, sub.width / 2 - 1.8));
const startDist = L.querySubtrack(sub, spawn.x, spawn.y).trackDist;
const field = [];
for (let slot = 0; slot < count; slot++) {
  const car = makeCar(carId); car.spec = { ...car.spec, id: carId + '#' + (slot + 1) };
  const dist = ((startDist - slot * 7) % sub.totalDist + sub.totalDist) % sub.totalDist;
  const spot = L.onTrack(sub, dist, slot % 2 ? lateral : -lateral, {});
  reset(car, spot.x, spot.y, spot.rot);
  const driver = createAIDriver(L.LEVEL, aiTraits(2, slot, count, 7));
  car.mods.power *= driver.traits.power ?? 1;
  field.push({ car, driver, stuckS: 0 });
}
const segs = (L.LEVEL.barriers || []).flatMap((barrier) => barrier._segs || []);
function nearest(x, y) {
  let best = Infinity;
  for (const seg of segs) {
    const t = seg.l2 > 0 ? Math.max(0, Math.min(1, ((x - seg.ax) * seg.dx + (y - seg.ay) * seg.dy) / seg.l2)) : 0;
    best = Math.min(best, Math.hypot(x - seg.ax - t * seg.dx, y - seg.ay - t * seg.dy));
  }
  return best;
}
const cars = field.map((entry) => entry.car), samples = [];
for (let stepNo = 0; stepNo < 30 / PHYSICS_STEP_SECONDS; stepNo++) {
  for (const entry of field) {
    const car = entry.car, v0x = car.vx, v0y = car.vy;
    clampWorld(car, PHYSICS_STEP_SECONDS); hit(car, v0x, v0y);
    applyGround(car, PHYSICS_STEP_SECONDS);
    const want = entry.driver.drive(car, PHYSICS_STEP_SECONDS, () => ({ obstacles: [], cars: cars.filter((o) => o !== car), lap: 1, laps: 5 }));
    if (rolling(car)) stepRoll(car, PHYSICS_STEP_SECONDS, (k, s, w) => hitRoll(car, k, s, w));
    else { step(car, want, PHYSICS_STEP_SECONDS); tripCheck(car, PHYSICS_STEP_SECONDS); stepTipping(car, PHYSICS_STEP_SECONDS); applyBurst(car); }
    stepDamage(car, PHYSICS_STEP_SECONDS);
    entry.stuckS = Math.hypot(car.vx, car.vy) < 1 ? entry.stuckS + PHYSICS_STEP_SECONDS : 0;
    if (tooInjured(car) || entry.stuckS > 4) { const q = L.findNearestSubtrackPoint(sub, car.x, car.y); reset(car, q.x, q.y, q.heading); repair(car); entry.driver.relocate(); entry.stuckS = 0; }
    if (stepNo > 10 / PHYSICS_STEP_SECONDS && stepNo % 10 === 0) samples.push(nearest(car.x, car.y));
  }
  const vel = cars.map((c) => [c.vx, c.vy]); carContacts(cars); cars.forEach((c, i) => hit(c, vel[i][0], vel[i][1]));
}
const share = (m) => (100 * samples.filter((d) => d > m).length / samples.length).toFixed(0) + ' %';
console.log(`${levelId}, ${count} ${carId}, ${segs.length} barrier segments, ${samples.length} samples: beyond 3 m ${share(3)}, 4 m ${share(4)}, 6 m ${share(6)}, 10 m ${share(10)}; median ${samples.sort((a, b) => a - b)[samples.length >> 1].toFixed(1)} m`);

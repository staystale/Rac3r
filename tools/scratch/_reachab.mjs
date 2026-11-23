// _reachab.mjs - ?reachskip's proof in node: a racing field run as tools/fieldbench.mjs runs it
// (N AI + one, clamps, ground, drivers, contacts, put-backs) for SECONDS, every car's full state
// (x, y, velocity, heading, yaw rate, damage) hashed each second at full precision, and the time
// clampWorld took. Run it off and with REACHSKIP=1 in separate processes: the hashes must match.
// node tools/scratch/_reachab.mjs [level] [car] [n] [seconds]
import { createHash } from 'node:crypto';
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
// a seeded Math.random (the drivers' mistakes draw from it): both runs see the same numbers
let seedState = 0x5eed;
Math.random = () => { seedState = (seedState * 1664525 + 1013904223) >>> 0; return seedState / 4294967296; };
const [levelId = 'moanaco', carId = 'track-rwd', nArg = '19', secArg = '60'] = process.argv.slice(2);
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
const cars = field.map((entry) => entry.car), hash = createHash('sha256');
let clampMs = 0, hits = 0, resets = 0;
for (let stepNo = 0; stepNo < +secArg / PHYSICS_STEP_SECONDS; stepNo++) {
  for (const entry of field) {
    const car = entry.car, v0x = car.vx, v0y = car.vy;
    const t0 = performance.now(); clampWorld(car, PHYSICS_STEP_SECONDS); clampMs += performance.now() - t0;
    if (car.vx !== v0x || car.vy !== v0y) hits++;
    hit(car, v0x, v0y);
    applyGround(car, PHYSICS_STEP_SECONDS);
    const want = entry.driver.drive(car, PHYSICS_STEP_SECONDS, () => ({ obstacles: [], cars: cars.filter((o) => o !== car), lap: 1, laps: 5 }));
    if (rolling(car)) stepRoll(car, PHYSICS_STEP_SECONDS, (k, s, w) => hitRoll(car, k, s, w));
    else { step(car, want, PHYSICS_STEP_SECONDS); tripCheck(car, PHYSICS_STEP_SECONDS); stepTipping(car, PHYSICS_STEP_SECONDS); applyBurst(car); }
    stepDamage(car, PHYSICS_STEP_SECONDS);
    entry.stuckS = Math.hypot(car.vx, car.vy) < 1 ? entry.stuckS + PHYSICS_STEP_SECONDS : 0;
    if (tooInjured(car) || entry.stuckS > 4) { const q = L.findNearestSubtrackPoint(sub, car.x, car.y); reset(car, q.x, q.y, q.heading); repair(car); entry.driver.relocate(); entry.stuckS = 0; resets++; }
  }
  const vel = cars.map((c) => [c.vx, c.vy]); carContacts(cars); cars.forEach((c, i) => hit(c, vel[i][0], vel[i][1]));
  if (stepNo % 120 === 0) for (const c of cars) hash.update([c.x, c.y, c.vx, c.vy, c.heading, c.yawRate, JSON.stringify(c.dmg || null)].join(','));
}
console.log(`${levelId} ${count}x ${carId} ${secArg} s ${process.env.REACHSKIP ? 'REACHSKIP' : 'off'}: state ${hash.digest('hex').slice(0, 16)} | clampWorld ${(clampMs * 1000 / (+secArg / PHYSICS_STEP_SECONDS)).toFixed(0)} us a step (all cars) | wall touches ${hits}, put-backs ${resets}`);

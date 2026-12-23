// tyrewallcrash.mjs - a car into a level's own tyre wall (?realtyres): the densest run of stacks
// nearest the road is found, and five cars (a metre apart across) are driven into it at 25 m/s from
// 30 m back, throttle held, 4 s, by the game's own per-step functions (as tools/crashbench.mjs).
// Reports the wall's gaps (centre to centre of each stack's nearest neighbour: a wall with a hole
// shows a big one), how far each car got into the wall, how many stacks moved, and the fingerprint.
// REALTYRES=1 node tools/tyrewallcrash.mjs <levelId>
import { makeCar, step, reset, PHYSICS_STEP_SECONDS } from '../src/vehicle.ts';
import * as L from '../src/lab.ts';
import { createCones } from '../src/cones.ts';
import { carContacts } from '../src/contact.ts';
import { hit, hitRoll, applyBurst, stepDamage } from '../src/damage.ts';
import { rolling, tripCheck, stepRoll } from '../src/roll.ts';
import { throwParts, stepParts } from '../src/world/debris.ts';
import { clampWorld } from '../src/world/crossings.ts';
import { querySubtrack } from '../src/world/tyrewall.ts';

const levelId = process.argv[2] || 'spa', DT = PHYSICS_STEP_SECONDS, SECONDS = 4;
const SPEED = 25, BACK_M = 30, NEAR_M = 8, ROAD_NEAR_M = 14;
let seed = 12345;
Math.random = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
L.setLevel(levelId);
const level = L.LEVEL, cones = createCones();
const stacks = cones.list.filter((obj) => obj.kind === 'tyrestack');
// the wall: the stack with most neighbours within NEAR_M, among those within ROAD_NEAR_M of the road
const near = (a) => stacks.filter((b) => Math.hypot(a.x - b.x, a.y - b.y) < NEAR_M);
let best = null, bestCount = 0;
for (const stack of stacks) {
  const gap = querySubtrack(level.subtrack, stack.x, stack.y).dist - level.subtrack.width / 2;
  if (gap > ROAD_NEAR_M || gap < 1) continue;
  const count = near(stack).length;
  if (count > bestCount) { best = stack; bestCount = count; }
}
if (!best) { console.log(levelId, 'no tyre wall near the road'); process.exit(0); }
const wall = near(best);
const nearest = wall.map((a) => Math.min(...wall.filter((b) => b !== a)
  .map((b) => Math.hypot(a.x - b.x, a.y - b.y))));
nearest.sort((a, b) => a - b);
const q = (share) => nearest[Math.min(nearest.length - 1, Math.floor(nearest.length * share))];
// the way in: from the road's nearest point to the wall's middle
const mid = { x: wall.reduce((s, o) => s + o.x, 0) / wall.length, y: wall.reduce((s, o) => s + o.y, 0) / wall.length };
// heading: from the road toward the wall (the stack's own away-from-road direction)
const px = querySubtrack(level.subtrack, best.x + 0.5, best.y).dist - querySubtrack(level.subtrack, best.x - 0.5, best.y).dist;
const py = querySubtrack(level.subtrack, best.x, best.y + 0.5).dist - querySubtrack(level.subtrack, best.x, best.y - 0.5).dist;
const len = Math.hypot(px, py) || 1, awayX = px / len, awayY = py / len;
const heading = Math.atan2(awayY, awayX);
const cars = [];
for (const across of [-2, -1, 0, 1, 2]) {
  const car = makeCar('rally-4x4');
  const sx = best.x - awayX * BACK_M - awayY * across, sy = best.y - awayY * BACK_M + awayX * across;
  reset(car, sx, sy, heading);
  car.vx = awayX * SPEED; car.vy = awayY * SPEED;
  cars.push(car);
}
const held = { steer: 0, throttle: 1, brake: 0, handbrake: 0 };
const along = (obj) => (obj.x - best.x) * awayX + (obj.y - best.y) * awayY;
const wallBack = Math.max(...wall.map(along)) + 0.5;
let deepest = cars.map(() => -Infinity);
for (let tick = 0; tick < SECONDS / DT; tick++) {
  for (const car of cars) {
    const v0x = car.vx, v0y = car.vy;
    clampWorld(car, DT); hit(car, v0x, v0y); L.applyGround(car, DT);
    if (rolling(car)) stepRoll(car, DT, (kind, side, weight) => hitRoll(car, kind, side, weight));
    else { step(car, held, DT); tripCheck(car, DT); }
    applyBurst(car); stepDamage(car, DT);
  }
  const startVel = cars.map((car) => [car.vx, car.vy]);
  carContacts(cars);
  cones.step(cars, DT); throwParts(cars, cones); stepParts(cones, DT);
  cars.forEach((car, i) => { hit(car, startVel[i][0], startVel[i][1]); deepest[i] = Math.max(deepest[i], along(car)); });
}
const moved = stacks.filter((obj) => obj.moved).length;
const speedAfter = cars.map((car) => Math.hypot(car.vx, car.vy).toFixed(1));
const print = [...cars.map((car) => [car.x, car.y, car.heading]), ...cones.list.map((obj) => [obj.x, obj.y])]
  .flat().reduce((acc, value) => (Math.imul(acc, 31) + Math.round(value * 1000)) >>> 0, 7);
console.log(`${levelId}: wall of ${wall.length} stacks near ${best.x.toFixed(0)},${best.y.toFixed(0)}; neighbour gap median ${q(0.5).toFixed(2)} p95 ${q(0.95).toFixed(2)} max ${q(1).toFixed(2)} m`);
console.log(`  five cars at ${SPEED} m/s from ${BACK_M} m: deepest past the wall's front (m, wall ${(wallBack - (-0.5)).toFixed(1)} deep): ${deepest.map((d) => (d - (Math.min(...wall.map(along)) - 0.5)).toFixed(1)).join(' ')}`);
console.log(`  stacks moved ${moved} of ${stacks.length}; speeds after ${SECONDS} s ${speedAfter.join(' ')} m/s; fingerprint ${print.toString(16)}`);
process.exit(0);

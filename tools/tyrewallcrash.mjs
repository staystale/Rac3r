// tyrewallcrash.mjs - a car into a level's own tyre wall (?realtyres): five cars a metre apart
// are driven at 25 m/s into the wall nearest AT (x,y; default: the densest run of stacks near the
// road), from 30 m back, throttle held, 4 s, by the game's own per-step functions (as
// tools/crashbench.mjs). Reports the wall's neighbour gaps (a hole shows as a big one), and per car
// how deep its nose got past the wall's front, whether it got THROUGH (past the back), its peak
// deceleration in g, the speed left, and how many stacks moved.
// [REALTYRES=1] node tools/tyrewallcrash.mjs <levelId> [x,y]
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
const SPEED = 25, BACK_M = 30, NEAR_M = 8, ROAD_NEAR_M = 14, LANE_M = 1.2, NOSE_M = 2;
const GRAVITY = 9.81;
let seed = 12345;
Math.random = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
L.setLevel(levelId);
const level = L.LEVEL, cones = createCones();
const stacks = cones.list.filter((obj) => obj.kind === 'tyrestack');
const near = (a) => stacks.filter((b) => Math.hypot(a.x - b.x, a.y - b.y) < NEAR_M);
const [atX, atY] = (process.argv[3] || '').split(',').map(Number);
let best = null, bestScore = -Infinity;
for (const stack of stacks) {
  const gap = querySubtrack(level.subtrack, stack.x, stack.y).dist - level.subtrack.width / 2;
  if (gap > ROAD_NEAR_M || gap < 1) continue;
  const score = Number.isFinite(atX) ? -Math.hypot(stack.x - atX, stack.y - atY) : near(stack).length;
  if (score > bestScore) { best = stack; bestScore = score; }
}
if (!best) { console.log(levelId, 'no tyre wall near the road'); process.exit(0); }
const wall = near(best);
const gaps = wall.map((a) => Math.min(...wall.filter((b) => b !== a)
  .map((b) => Math.hypot(a.x - b.x, a.y - b.y)))).sort((a, b) => a - b);
const gapAt = (share) => gaps[Math.min(gaps.length - 1, Math.floor(gaps.length * share))];
const px = querySubtrack(level.subtrack, best.x + 0.5, best.y).dist - querySubtrack(level.subtrack, best.x - 0.5, best.y).dist;
const py = querySubtrack(level.subtrack, best.x, best.y + 0.5).dist - querySubtrack(level.subtrack, best.x, best.y - 0.5).dist;
const norm = Math.hypot(px, py) || 1, awayX = px / norm, awayY = py / norm, heading = Math.atan2(awayY, awayX);
const along = (obj) => (obj.x - best.x) * awayX + (obj.y - best.y) * awayY;
const across = (obj) => -(obj.x - best.x) * awayY + (obj.y - best.y) * awayX;
const cars = [], lanes = [-2, -1, 0, 1, 2];
for (const offset of lanes) {
  const car = makeCar('rally-4x4');
  reset(car, best.x - awayX * BACK_M - awayY * offset, best.y - awayY * BACK_M + awayX * offset, heading);
  car.vx = awayX * SPEED; car.vy = awayY * SPEED;
  cars.push(car);
}
// each car's stretch of wall: the stacks within LANE_M of its line
const stretch = lanes.map((offset) => {
  const mine = wall.filter((obj) => Math.abs(across(obj) - offset) < LANE_M);
  return { front: Math.min(...mine.map((o) => along(o) - o.r)), back: Math.max(...mine.map((o) => along(o) + o.r)), count: mine.length };
});
const held = { steer: 0, throttle: 1, brake: 0, handbrake: 0 };
const deepest = cars.map(() => -Infinity), peak = cars.map(() => 0);
for (let tick = 0; tick < SECONDS / DT; tick++) {
  const before = cars.map((car) => Math.hypot(car.vx, car.vy));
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
  cars.forEach((car, i) => {
    hit(car, startVel[i][0], startVel[i][1]);
    deepest[i] = Math.max(deepest[i], along(car) + NOSE_M);
    peak[i] = Math.max(peak[i], (before[i] - Math.hypot(car.vx, car.vy)) / DT / GRAVITY);
  });
}
const moved = wall.filter((obj) => obj.moved).length;
console.log(`${levelId}: wall of ${wall.length} stacks at ${best.x.toFixed(0)},${best.y.toFixed(0)}, ${stacks.length} on the level; neighbour gap median ${gapAt(0.5).toFixed(2)} p95 ${gapAt(0.95).toFixed(2)} max ${gapAt(1).toFixed(2)} m`);
cars.forEach((car, i) => {
  const { front, back, count } = stretch[i];
  const depth = deepest[i] - front, isThrough = along(car) > back;
  console.log(`  lane ${lanes[i]}: ${count} stacks in the way, wall ${(back - front).toFixed(1)} m deep; nose ${depth.toFixed(1)} m in, ${isThrough ? 'THROUGH' : 'held'}, peak ${peak[i].toFixed(1)} g, speed left ${Math.hypot(car.vx, car.vy).toFixed(1)} m/s`);
});
console.log(`  stacks of the wall moved ${moved} of ${wall.length}`);
process.exit(0);

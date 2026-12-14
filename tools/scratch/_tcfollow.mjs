// _tcfollow.mjs - the follower alone: a straight course, the car started off it; prints the side error
import { makeCar, step, reset, PHYSICS_STEP_SECONDS as DT } from '../../src/vehicle.ts';
import { buildCourse, followCourse } from '../../src/ai/parkFollow.ts';
import { planCarOf } from '../../src/ai/parkPlan.ts';
const [side0 = 1.5, head0 = 0, dir = 1, speed = 1.6] = process.argv.slice(2).map(Number);
const car = makeCar('hatch-fwd'), plan = planCarOf(car.spec);
const pts = []; for (let i = 0; i <= 60; i++) pts.push(i * 0.5 + (dir < 0 ? -30 : 0), 0);
if (dir < 0) pts.reverse().length;
const rev = dir < 0 ? pts.slice().reduce((a, v, i, arr) => (i % 2 ? a : [...a, arr[i], arr[i + 1]]), []) : pts;
const course = buildCourse(dir < 0 ? (() => { const o = []; for (let i = 60; i >= 0; i--) o.push(i * 0.5, 0); return o; })() : pts, dir, { topSpeed: speed, endSpeed: speed }, 0);
const startX = dir < 0 ? 28 : 2;
reset(car, startX, side0, head0 / 57.3);
const out = { steer: 0, throttle: 0, brake: 0, handbrake: 0, reverse: 0 };
for (let t = 0; t < 14; t += DT) {
  followCourse(course, car, plan, out, Infinity);
  step(car, out, DT);
  if (Math.round(t / DT) % 120 === 0) console.log(t.toFixed(1), 'x', car.x.toFixed(1), 'y', car.y.toFixed(2), 'h', (car.heading * 57.3).toFixed(0), 'v', Math.hypot(car.vx, car.vy).toFixed(2), 'steer', car.delta.toFixed(2));
}

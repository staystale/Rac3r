// _tcarc.mjs - the way in to one bay driven alone (no road, no traffic): final offset and angle
process.env.TCMAP = '1';
const { makeCar, step, reset, PHYSICS_STEP_SECONDS: DT } = await import('../../src/vehicle.ts');
const L = await import('../../src/lab.ts');
const { buildCourse, followCourse } = await import('../../src/ai/parkFollow.ts');
const { planCarOf, planIn } = await import('../../src/ai/parkPlan.ts');
const { obstaclesOf } = await import('../../src/ai/parkRoute.ts');
L.setLevel('testcentre');
const lv = L.LEVEL, [lot = 'S', idx = '40', sideArg = '-1', cruise = '1.6'] = process.argv.slice(2);
const bay = lv.bays.filter((b) => b.lot === lot && b.kind === 'forward' && !b.carId)[+idx];
const car = makeCar('hatch-fwd'), plan = planCarOf(car.spec);
const w = planIn(bay, lv.bays, plan, +sideArg, obstaclesOf(lv));
const pts = w.points.slice();
const course = buildCourse(pts, 1, { topSpeed: +cruise, endSpeed: 0 }, +(process.env.SMOOTH ?? 1));
const first = [pts[0], pts[1]], head = Math.atan2(pts[3] - pts[1], pts[2] - pts[0]);
const off = +(process.env.OFFSET ?? 0), tilt = +(process.env.TILT ?? 0) / 57.3;
reset(car, first[0] + Math.cos(head) * plan.rearToMiddleM - Math.sin(head) * off, first[1] + Math.sin(head) * plan.rearToMiddleM + Math.cos(head) * off, head + tilt);
const out = { steer: 0, throttle: 0, brake: 0, handbrake: 0, reverse: 0 };
const c = Math.cos(bay.heading), s = Math.sin(bay.heading);
let done = false;
for (let t = 0; t < 60 && !(done && Math.hypot(car.vx, car.vy) < 0.1); t += DT) {
  done = followCourse(course, car, plan, out, Infinity);
  step(car, out, DT);
  if (process.argv.includes('-v') && Math.round(t / DT) % 30 === 0) { const dx = car.x - bay.x, dy = car.y - bay.y; console.log(t.toFixed(1), 'uv', (dx * c + dy * s).toFixed(2), (-dx * s + dy * c).toFixed(2), 'dh', (((car.heading - bay.heading) * 57.3 + 540) % 360 - 180).toFixed(0), 'v', Math.hypot(car.vx, car.vy).toFixed(2), 'steer', car.delta.toFixed(2), 'left', (course.along[course.count - 1] - course.along[course.at]).toFixed(1)); }
}
const dx = car.x - bay.x, dy = car.y - bay.y;
console.log(lot, idx, 'side', sideArg, 'R', w.radiusM.toFixed(2), 'final uv', (dx * c + dy * s).toFixed(2), (-dx * s + dy * c).toFixed(2), 'dh', (((car.heading - bay.heading) * 57.3 + 540) % 360 - 180).toFixed(1));

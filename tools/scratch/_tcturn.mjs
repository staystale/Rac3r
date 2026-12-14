// _tcturn.mjs - the tightest circle a car drives at a crawl: full lock, held speed, radius from the yaw rate
import { makeCar, step, reset, PHYSICS_STEP_SECONDS as DT } from '../../src/vehicle.ts';
import { planCarOf, minRadiusM } from '../../src/ai/parkPlan.ts';
for (const id of ['hatch-fwd', 'hatch-rwd']) for (const v of [1.2, 2, 3]) for (const dir of [1, -1]) {
  const car = makeCar(id); reset(car, 0, 0, 0);
  const plan = planCarOf(car.spec); let rear = null;
  const out = { steer: 0.9 * dir, throttle: 0, brake: 0, handbrake: 0, reverse: 0 };
  for (let t = 0; t < 12; t += DT) {
    const speed = Math.hypot(car.vx, car.vy);
    out.throttle = speed < v ? 0.3 : 0; out.brake = speed > v + 0.3 ? 0.3 : 0; step(car, out, DT);
  }
  const R = Math.hypot(car.vx, car.vy) / Math.max(1e-6, Math.abs(car.yawRate));
  console.log(id, 'v', v.toFixed(1), 'steer', out.steer, 'speed', Math.hypot(car.vx, car.vy).toFixed(2), 'yaw', car.yawRate.toFixed(3), 'CG radius', R.toFixed(2), 'rear-axle radius', Math.sqrt(R * R - (car.spec.L - car.spec.lf) ** 2).toFixed(2), 'plan min', minRadiusM(plan).toFixed(2));
}

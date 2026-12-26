// advdrivers.mjs - THE SCRIPTED DRIVERS OF THE ADVANCED LICENCE CHECKS, one function per manoeuvre:
// (car, t, memo) -> { steer, throttle, brake, handbrake } with t the run's sim seconds. The node check
// (advancedreaders.mjs) calls them once per physics step on the bare car; the page runner
// (n25-advanced-sim.mjs) calls them once per physics step in the real game, so the two drive the same.
import { driftStep, newDriftState } from '../../src/ai/driftControl.ts';
import { PLACE } from '../../src/missions/advanced.ts';
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const P = PLACE.pan, D = PLACE.drift, S = PLACE.stop, STEP_S = 1 / 120;
const slipOf = (car) => {
  const co = Math.cos(car.heading), si = Math.sin(car.heading);
  const vLong = car.vx * co + car.vy * si, vLat = -car.vx * si + car.vy * co;
  return { beta: Math.atan2(vLat, Math.max(1, vLong)), front: Math.atan2(vLat + car.yawRate * car.spec.lf, Math.max(1, vLong)) };
};
/** Round a circle at speed V on radius R, on the grip line (about the pan, or the drift ring's centre). */
export function gripCircle(car, V, R, centre = P, kr = 0.012) {
  const lock = car.spec.steerMax || 0.56, speed = Math.hypot(car.vx, car.vy);
  const r = Math.hypot(car.x - centre.x, car.y - centre.y);
  return { steer: (Math.atan(car.spec.L / R) + 0.45 * (V / R - car.yawRate) + kr * (r - R)) / lock,
    throttle: clamp(0.25 + 0.5 * (V - speed), 0, 1) };
}
const wrapPi = (turn) => turn - Math.round(turn / (2 * Math.PI)) * 2 * Math.PI;
/** Round the pan from wherever the car stands (rest, or its middle): out to the ring, then round it at V. */
export function orbit(car, V, R, centre = P) {
  const dx = car.x - centre.x, dy = car.y - centre.y, r = Math.hypot(dx, dy), speed = Math.hypot(car.vx, car.vy);
  const radial = r < 1 ? car.heading : Math.atan2(dy, dx);
  // (anticlockwise on the map: the tangent is the radial turned a quarter; off the ring, aim in or out)
  const want = r < R - 4 ? radial : radial + Math.PI / 2 + Math.atan((r - R) / 8);
  return { steer: clamp(wrapPi(want - car.heading) * 1.2, -1, 1), throttle: clamp(0.12 + 0.25 * (V - speed), 0, 0.5) };
}
/**
 * Lesson 1, the slide, from wherever the car stands at rest: a circle of 12 m on its right (clockwise: the
 * ring's east point is where it stands), round at pace, then a throttle stab with a little lock and the front
 * wheels pointed where the car travels (a gentle catch: on puddle ground a hard one swings the car the other
 * way). 'spin': lock, full throttle and the handbrake instead of the catch; 'grip': never kicks.
 */
export function slideDriver(kind, kickMps = 5.5) {
  const R = 12;
  return (car, t, memo) => {
    const speed = Math.hypot(car.vx, car.vy), lock = car.spec.steerMax || 0.56;
    const { beta, front } = slipOf(car);
    memo.c ??= { x: car.x - R * Math.sin(car.heading), y: car.y + R * Math.cos(car.heading) };
    if (!memo.k && (speed < kickMps || kind === 'grip')) return gripCircle(car, kind === 'grip' ? 6 : 7.5, R, memo.c, 0.08);
    memo.k ??= t;
    const since = t - memo.k;
    if (kind === 'spin') return since < 0.3 ? { steer: -0.6, throttle: 0.3 } : { steer: 1, throttle: 1, handbrake: since < 1.2 ? 1 : 0 };
    if (since < 0.3) return { steer: 0.3, throttle: 1 };
    return { steer: clamp((front + 0.1 * beta) / lock, -1, 1), throttle: 0.25 };
  };
}
/** Down the access road (x -100) towards the line at speed v (m/s), holding the lane. */
function roadRun(car, v) {
  const speed = Math.hypot(car.vx, car.vy);
  return { steer: clamp(wrapPi(Math.PI / 2 - 0.1 * (-100 - car.x) - car.heading) * 2, -1, 1), throttle: clamp(0.3 + 0.6 * (v - speed), 0, 1) };
}
/** Lesson 1, the stop, from rest at the top of the road: swerves first (0.5 s), brakes from reactS, lets go when the fronts lock. */
export function stopDriver(reactS, swerve, pedal = 0.6, runV = 12.5) {
  return (car, t, memo) => {
    if (memo.at === undefined && car.y >= S.lineY) memo.at = t;
    if (memo.at === undefined) return roadRun(car, runV);
    const since = t - memo.at;
    const steer = swerve && since < 0.5 ? swerve : swerve && since < 0.9 ? -swerve * 0.9 : 0;
    return { throttle: 0, brake: since >= reactS && !car.t.lockedF ? pedal : 0, steer };
  };
}
/**
 * Lesson 1, a miss and a second go: crosses the line too slowly, stops on the pan, REVERSES up the road
 * to the top (controls only), then makes the stop run as stopDriver does.
 */
export function missDriver() {
  const second = stopDriver(0.6, 0.5), slow = 5;
  return (car, t, memo) => {
    const speed = Math.hypot(car.vx, car.vy);
    if (!memo.phase) memo.phase = 'slow';
    if (memo.phase === 'slow') {
      if (car.y > S.lineY + 8) memo.phase = 'halt';
      return roadRun(car, slow);
    }
    if (memo.phase === 'halt') {
      if (speed < 0.3) memo.phase = 'back';
      return { brake: 1 };
    }
    if (memo.phase === 'back') {
      if (car.y < PLACE.stop.startY + 6) memo.phase = 'wait';
      return { reverse: 1, steer: clamp(wrapPi(Math.PI / 2 - car.heading) * -2 + 0.1 * (-100 - car.x), -1, 1) };
    }
    if (memo.phase === 'wait') {
      if (speed < 0.3) memo.phase = 'go';
      return { brake: 1 };
    }
    return second(car, t, memo.second ??= {});
  };
}
/** Lesson 2: pull for hbS s with the lock in, counter-steer, then on the throttle. */
export function hbDriver(hbS, opts = {}) {
  return (car, t, memo) => {
    memo.t0 ??= t;
    const age = t - memo.t0, tHb = 0.3, inHb = age >= tHb && age < tHb + hbS;
    const beta = Math.atan2(car.t.vLat, Math.max(1, Math.abs(car.t.vLong)));
    const lockS = opts.lockS ?? hbS + 0.3;
    let steer = 0;
    if (age >= tHb && age < tHb + lockS) steer = 1;
    else if (age >= tHb + lockS) steer = opts.noCounter ? 1 : clamp(-beta * 2.0, -1, 1);
    return { steer, throttle: age > tHb + hbS + 0.1 && !opts.noGo ? 0.8 : 0, handbrake: inHb ? 1 : 0 };
  };
}
/** Lesson 3: five seconds' speed on the grip line, then the game's own slide controller (aim, rad). */
export function driftDriver(V, aim) {
  const R = D.R;
  return (car, t, memo) => {
    const speed = Math.hypot(car.vx, car.vy), lock = car.spec.steerMax || 0.56, lf = car.spec.lf;
    const x = car.x - D.x, y = car.y - D.y;
    if (aim === 'grip' || (!memo.go && (t < 5 || speed < V - 0.5))) return gripCircle(car, V, R, D);
    memo.go ??= t;
    if (aim === 'spin') return t - memo.go < 0.3 ? { steer: -0.6, throttle: 0.3 } : { steer: 1, throttle: 1 };
    memo.st ??= newDriftState(3);
    const fx = x + Math.cos(car.heading) * lf, fy = y + Math.sin(car.heading) * lf;
    const o = driftStep(car, { hAhead: Math.atan2(y, x) + (2 + speed * 0.15) / R + Math.PI / 2, cross: R - Math.hypot(fx, fy), kappa: 1 / R, vWant: V }, { angle: aim, skill: 1 }, memo.st, STEP_S);
    return { steer: o.steer, throttle: o.throttle, brake: o.brake, handbrake: o.handbrake };
  };
}
/** Lesson 4: down the spine (x 2), left into Park Street, east along its left lane, stop behind the car. */
export function streetDriver(v, lights = true) {
  const tailX = PLACE.dark.x - PLACE.dark.lenM / 2;
  return (car, t, memo) => {
    const speed = Math.hypot(car.vx, car.vy);
    const wrap = (turn) => turn - Math.round(turn / (2 * Math.PI)) * 2 * Math.PI;
    // (the turn begins early, at walking pace: a car turning left out of the spine swings wide)
    const onStreet = car.y > 45 && car.x > -2;
    const target = onStreet ? 0.08 * (60.3 - car.y) : Math.PI / 2 - 0.08 * (2 - car.x);
    const gap = tailX - (car.x + Math.cos(car.heading) * car.spec.len / 2);
    const isStopping = onStreet && car.x > 60 && gap < 6 + speed * speed / 10;
    const out = { steer: clamp(wrap(target - car.heading) * 1.5, -1, 1),
      throttle: isStopping ? 0 : clamp(0.2 + 0.6 * ((car.x > 25 ? v : 4) - speed), 0, 1), brake: isStopping ? 0.8 : 0 };
    if (lights) out.lights = true;
    return out;
  };
}

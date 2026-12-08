// _cargorig.mjs - what each cargo does to the rig (scratch, headless with the game's own steps on flat
// tarmac; CARGO=1): the trailer's mass and the height of its centre, the pin's weight on the tractor,
// 0-60 km/h time, 80-0 km/h braking distance, and the sideways g at which the trailer lifts a wheel in
// a widening circle (physics/trailroll.ts). node tools/scratch/_cargorig.mjs [choice,...]
import { makeCar, step, reset, PHYSICS_STEP_SECONDS as dt } from '../../src/vehicle.ts';
import { SURFACES } from '../../src/lab.ts';
import { attachTrailer, stepTrailer } from '../../src/physics/trailer.ts';
import { stepTipping } from '../../src/physics/tip.ts';
import { stepRigRoll } from '../../src/physics/trailroll.ts';
import { rolling, stepRoll, tripCheck } from '../../src/roll.ts';
import { CARGO_CHOICES, cargoTipG } from '../../src/physics/cargo.ts';

const G = 9.81;
const ids = (process.argv[2] ? process.argv[2].split(',') : ['curtain', ...CARGO_CHOICES.map((c) => c.id)]);

/** One step of tractor and trailer, as the game does it. */
function both(car, input) {
  car.surface = SURFACES.tarmac;
  car.trailer.surface = SURFACES.tarmac;
  const trailer = car.trailer, v0x = trailer.vx, v0y = trailer.vy;
  if (rolling(car)) stepRoll(car, dt, () => {});
  else {
    step(car, input, dt);
    tripCheck(car, dt, () => 0);
    stepTipping(car, dt);
  }
  stepRigRoll(car, trailer, { vx: v0x, vy: v0y }, () => stepTrailer(car, input.brake, dt),
    (body) => stepRoll(body, dt, () => {}), dt);
  return { ax: (trailer.vx - v0x) / dt, ay: (trailer.vy - v0y) / dt };
}

/** A tractor with its trailer of this choice, at rest. */
function rigOf(choice) {
  const car = makeCar('scanyah-r450');
  reset(car, 0, 0, 0);
  car.trailerChoice = choice;
  attachTrailer(car);
  return car;
}

const none = { steer: 0, throttle: 0, brake: 0, handbrake: 0, reverse: 0 };
for (const choice of ids) {
  const car = rigOf(choice), spec = car.trailer.spec;
  // 0-60 and 0-80 km/h, full throttle
  let t60 = null, t = 0;
  while (t < 120 && car.t.vLong < 80 / 3.6) {
    both(car, { ...none, throttle: 1 });
    t += dt;
    if (t60 === null && car.t.vLong >= 60 / 3.6) t60 = t;
  }
  const t80 = t;
  // 80-0 km/h, full brake
  const x0 = car.x;
  let stop = 0;
  while (Math.hypot(car.vx, car.vy) > 0.3 && stop < 60) {
    both(car, { ...none, brake: 1 });
    stop += dt;
  }
  const brakeM = car.x - x0;
  // a circle: steer held at 8 % lock, throttle up until the trailer lifts a wheel
  const circle = rigOf(choice);
  let liftG = null, seconds = 0;
  while (seconds < 90 && liftG === null) {
    const result = both(circle, { ...none, steer: 0.18, throttle: circle.t.vLong < 22 ? 1 : 0.35 });
    seconds += dt;
    const phase = circle.trailer.roll?.phase;
    if (phase === 'tipping') liftG = Math.abs(-result.ax * Math.sin(circle.trailer.heading)
      + result.ay * Math.cos(circle.trailer.heading)) / G;
    if (rolling(circle.trailer) || rolling(circle)) break;
  }
  console.log(`${choice.padEnd(18)} trailer ${String(spec.mass).padStart(6)} kg, cg ${spec.cg} m, tip ${cargoTipG(spec.cg).toFixed(2)} g (spec), `
    + `pin ${Math.round(car.hitchLoad / G)} kg | 0-60 ${t60?.toFixed(1)} s, 0-80 ${t80.toFixed(1)} s | 80-0 ${brakeM.toFixed(0)} m | circle lift ${liftG === null ? 'none' : liftG.toFixed(2) + ' g'}`);
}

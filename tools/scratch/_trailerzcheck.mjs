// _trailerzcheck.mjs - the trailer's height z through a roll (scratch): contact.ts lets cars pass over a body
// more than 1.4 m above them (AIR_CLEAR_M). CARGO=1 node tools/scratch/_trailerzcheck.mjs
import { makeCar, step, reset, PHYSICS_STEP_SECONDS as dt } from '../../src/vehicle.ts';
import { SURFACES } from '../../src/lab.ts';
import { attachTrailer, stepTrailer } from '../../src/physics/trailer.ts';
import { stepTipping } from '../../src/physics/tip.ts';
import { stepRigRoll } from '../../src/physics/trailroll.ts';
import { rolling, stepRoll, tripCheck } from '../../src/roll.ts';
const car = makeCar('scanyah-r450'); reset(car, 0, 0, 0); car.trailerChoice = process.argv[2] || 'tanker-fuel'; attachTrailer(car);
const trailer = car.trailer;
let time = 0, zMax = 0, zMin = 0, rolledAt = null, last = '';
while (time < 40) {
  car.surface = SURFACES.tarmac; trailer.surface = SURFACES.tarmac;
  const v0x = trailer.vx, v0y = trailer.vy;
  const input = { steer: 0.3, throttle: car.t.vLong < 8 + time * 0.8 ? 1 : 0.2, brake: 0, handbrake: 0, reverse: 0 };
  if (rolling(car)) stepRoll(car, dt, () => {}); else { step(car, input, dt); tripCheck(car, dt, () => 0); stepTipping(car, dt); }
  stepRigRoll(car, trailer, { vx: v0x, vy: v0y }, () => stepTrailer(car, 0, dt), (body) => stepRoll(body, dt, () => {}), dt);
  const phase = trailer.roll?.phase ?? 'none';
  if (phase !== 'none') { zMax = Math.max(zMax, trailer.z ?? 0); zMin = Math.min(zMin, trailer.z ?? 0); }
  if (phase !== last) { console.log(`t ${time.toFixed(1)} s trailer phase ${phase} z ${(trailer.z ?? 0).toFixed(2)} phi ${(trailer.roll?.phi ?? 0).toFixed(2)} pinFree ${!!trailer.pinFree}`); last = phase; }
  time += dt;
}
console.log('z while rolled: min', zMin.toFixed(2), 'max', zMax.toFixed(2), '| z now', (trailer.z ?? 0).toFixed(2));

// _trailercollide.mjs - A CAR DRIVEN INTO A TRAILER (scratch; CARGO=1): the rig's trailer upright,
// jackknifed, rolled onto its side and mid-roll, a car at 20 m/s (72 km/h) aimed at its middle, its
// rear axle group, its kingpin end and its tail, through contact.ts carContacts as game/sim.ts
// runs it; did the car stop or bounce, or pass through (its centre crossing the trailer's centre line)?
// node tools/scratch/_trailercollide.mjs [choice]
import { makeCar, step, reset, PHYSICS_STEP_SECONDS as dt } from '../../src/vehicle.ts';
import { SURFACES } from '../../src/lab.ts';
import { attachTrailer, stepTrailer } from '../../src/physics/trailer.ts';
import { stepTipping } from '../../src/physics/tip.ts';
import { stepRigRoll } from '../../src/physics/trailroll.ts';
import { rolling, stepRoll, tripCheck } from '../../src/roll.ts';
import { carContacts } from '../../src/contact.ts';

const CHOICE = process.argv[2] || 'tanker-fuel';
/** A rig whose trailer is in a state: 'upright', 'jack' (hitch angle 70 deg), 'side' or 'rolling'. */
function trailerIn(state) {
  const car = makeCar('scanyah-r450'); reset(car, 0, 0, 0); car.trailerChoice = CHOICE; attachTrailer(car);
  const trailer = car.trailer;
  if (state === 'jack') {
    trailer.heading = 70 * Math.PI / 180;
    trailer.x = car.x - Math.cos(car.heading) * 1.97 - Math.cos(trailer.heading) * trailer.spec.lf;
    trailer.y = car.y - Math.sin(car.heading) * 1.97 - Math.sin(trailer.heading) * trailer.spec.lf;
    trailer.pinFree = true;
  }
  if (state === 'side' || state === 'rolling') {
    trailer.pinFree = true;
    trailer.roll = { phase: state === 'side' ? 'side' : 'rolling', phi: Math.PI / 2, w: state === 'rolling' ? 2 : 0, still: 0 };
  }
  trailer.vx = trailer.vy = 0; trailer.yawRate = 0;
  return { car, trailer };
}

const targets = { middle: 0, 'axle group': -3.9, kingpin: 5.6, tail: -6.4 };
for (const state of ['upright', 'jack', 'side', 'rolling']) {
  const out = [];
  for (const [name, along] of Object.entries(targets)) {
    const { trailer } = trailerIn(state);
    const rolling0 = state === 'rolling';
    // the car comes at the trailer's side, 12 m out, square to it, at 20 m/s
    const ch = Math.cos(trailer.heading), sh = Math.sin(trailer.heading);
    const aimX = trailer.x + ch * along, aimY = trailer.y + sh * along;
    const test = makeCar('hatch-rwd');
    reset(test, aimX - sh * 12, aimY + ch * 12, trailer.heading - Math.PI / 2);
    const SPD = Number(process.env.SPD || 20); test.vx = Math.cos(test.heading) * SPD; test.vy = Math.sin(test.heading) * SPD;
    test.surface = SURFACES.tarmac;
    let side0 = null, crossed = false, minD = 99, touched = false, inside = 0;
    for (let tick = 0; tick < 240; tick++) {
      step(test, { steer: 0, throttle: 1, brake: 0, handbrake: 0, reverse: 0 }, dt);
      if (rolling0) trailer.heading += 0;   // (the rolling body stays where it is: a held pose)
      touched = carContacts([trailer, test]) > 0 || touched;
      // the car's side of the trailer's centre line: + toward where it came from
      const across = -(test.x - trailer.x) * sh + (test.y - trailer.y) * ch;
      const lengthways = (test.x - trailer.x) * ch + (test.y - trailer.y) * sh;
      if (Math.abs(lengthways - along) < 1.2) { if (side0 === null) side0 = Math.sign(across); else if (Math.sign(across) !== side0) crossed = true; }
      minD = Math.min(minD, Math.abs(across));
      // (the car's centre inside the trailer's own box, 0.4 m in from every edge: it went through)
      const hl = trailer.spec.len * 0.48 - 0.4, hw = trailer.spec.wid * 0.48 - 0.4;
      if (Math.abs(lengthways) < hl && Math.abs(across) < hw) inside++;
      if (!process.env.FREE) trailer.vx = trailer.vy = 0;
    }
    out.push(`${name}: ${touched ? 'touched' : 'NO TOUCH'}, ${inside ? 'INSIDE ' + inside + ' ticks' : crossed ? 'PASSED' : 'held'}, closest ${minD.toFixed(2)} m`);
  }
  console.log(state.padEnd(8), out.join(' | '));
}

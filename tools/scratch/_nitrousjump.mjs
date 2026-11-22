// _nitrousjump.mjs (from _gapjump.mjs) - NITROUS NOOK's GAP JUMP OVER THE TRACK (scratch): each
// car put on the jump's straight at a speed, held to it (throttle on, a line held on the road's
// middle), over the kicker, the gap over the lower road and the landing; reports where it left the
// ground and touched down (m past the kicker's lip), whether it cleared to the deck, its height
// over the lower road's middle (contact.ts apartInAir: more than 1.4 m apart passes over a car on
// it), its airtime and hardest landing load. No browser. Run with NITROUSNOOK=1.
// node tools/scratch/_nitrousjump.mjs [cars, comma separated] [speeds km/h]
import { makeCar, step, reset, PHYSICS_STEP_SECONDS } from '../../src/vehicle.ts';
import * as L from '../../src/lab.ts';
import { NITROUS_JUMP } from '../../src/world/levels/venues/nitrousnook.ts';

const cars = (process.argv[2] || 'rally-4x4,rx-super,hatch-fwd,muscle-rwd').split(',');
const speeds = (process.argv[3] || '50,60,70,80,90,100').split(',').map(Number);
// m: the lower road's middle (the generator's LOWER_Y)
const LOWER_Y = -60;
L.setLevel('nitrousnook');
const middle = (kind) => {
  const all = NITROUS_JUMP.filter((bump) => bump.kind === kind);
  return all[(all.length - 1) >> 1];
};
const kicker = middle('ramp'), landing = middle('table');
// the straight runs north (rot -PI/2, y falling): the lip at the kicker's north end, the deck from
// the landing's face's end
const lipY = kicker.y - kicker.len / 2, deckY = landing.y + landing.len / 2 - 0.3 * landing.len;
const lineX = kicker.x + +(process.env.OFF || 0), fromY = kicker.y + 60;
const untilY = landing.y - landing.len / 2 - 12;
const heading = -Math.PI / 2;
for (const id of cars) {
  console.log(`${id} (lip y ${lipY}, deck from y ${deckY.toFixed(1)}, lower road y ${LOWER_Y})`);
  for (const kmh of speeds) {
    const car = makeCar(id);
    reset(car, lineX, fromY, heading);
    car.vy = -kmh / 3.6;
    let time = 0, leave = null, land = null, air = 0, worst = 0, stuck = false, overLower = null;
    while (car.y > untilY) {
      const speed = Math.hypot(car.vx, car.vy) * 3.6;
      const headErr = Math.atan2(Math.sin(car.heading - heading), Math.cos(car.heading - heading));
      const steer = Math.max(-1, Math.min(1, (car.x - lineX) * 0.08 - headErr * 1.5));
      const input = { throttle: speed < kmh ? 1 : 0.15, brake: 0, steer, handbrake: 0 };
      L.applyGround(car, PHYSICS_STEP_SECONDS);
      step(car, input, PHYSICS_STEP_SECONDS);
      time += PHYSICS_STEP_SECONDS;
      if (car.air > 0 && leave == null && car.y > lipY - 2) leave = car.y;
      if (leave != null && land == null && car.air === 0 && car.y < leave - 1) land = car.y;
      if (overLower == null && car.y <= LOWER_Y) overLower = car.z;
      air = Math.max(air, car.air);
      if (land != null) worst = Math.max(worst, car.loadK);
      if (time > 30) {
        stuck = true;
        break;
      }
    }
    const past = (y) => (y == null ? '-' : (lipY - y).toFixed(1));
    const cleared = land != null && land <= deckY;
    console.log(`  ${String(kmh).padStart(3)} km/h: off ${past(leave)} m, down ${past(land)} m,`
      + ` over the lower road ${overLower == null ? '-' : overLower.toFixed(2)} m up,`
      + ` air ${air.toFixed(2)} s, landing load ${worst.toFixed(2)},`
      + ` ${cleared ? 'CLEARED' : 'short'}${stuck ? ' STUCK' : ''}`);
  }
}

import * as L from '../../src/lab.ts';
import { makeCar, step, setAidsDefault } from '../../src/vehicle.ts';
import { hitchTrailer, stepTrailer, chooseTrailer, TRAILER_FORCES } from '../../src/physics/trailer.ts';
import { applyGround } from '../../src/world/wear.ts';
import { stepTrailerWear } from '../../src/world/trailwear.ts';
setAidsDefault(true); L.setLevel('lab');
const DT = 1 / 120;
const car = makeCar('scanyah-r450'); car.x = 20; car.y = 200; car.heading = 0;
chooseTrailer(car, 'curtain'); hitchTrailer(car); const trailer = car.trailer; car.vx = 25; trailer.vx = 25;
for (let n = 0; n < 5 / DT; n++) {
  const t = n * DT, speed = Math.hypot(car.vx, car.vy);
  const input = { steer: t > 1 ? 0.6 : 0, throttle: 0.3, brake: 0, handbrake: t > 1 ? 1 : 0, reverse: 0 };
  applyGround(car, DT); step(car, input, DT); applyGround(trailer, DT); stepTrailerWear(trailer, DT); stepTrailer(car, 0, DT);
  if (n % 30 === 0) console.log(t.toFixed(1), 'trv', Math.hypot(trailer.vx, trailer.vy).toFixed(1), 'hitch', ((trailer.heading - car.heading) * 57.3).toFixed(0), 'lat', TRAILER_FORCES.lateral.toFixed(0), 'slips', JSON.stringify(trailer.wheelSlip), 'under', trailer.wheelSurf && trailer.wheelSurf.map((s) => s.mu).join(','), 'pinFree', trailer.pinFree, 'roll', !!trailer.roll);
}

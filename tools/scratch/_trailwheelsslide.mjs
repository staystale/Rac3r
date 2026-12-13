// _trailwheelsslide.mjs - when does a rig's trailer slide on tarmac (?trailwheels)? Speeds and held
// steers on the Lab's tarmac quadrant (x, y > 0); prints the trailer's peak wheel slip speed (m/s,
// marks from 2.2), its peak hitch angle and whether the cab stayed on the road.
// TRAILWHEELS=1 node tools/scratch/_trailwheelsslide.mjs
import * as L from '../../src/lab.ts';
import { makeCar, step, setAidsDefault } from '../../src/vehicle.ts';
import { hitchTrailer, stepTrailer, chooseTrailer } from '../../src/physics/trailer.ts';
import { applyGround } from '../../src/world/wear.ts';
import { stepTrailerWear } from '../../src/world/trailwear.ts';
import { FIX } from '../../src/core/fixes.ts';
setAidsDefault(true);
L.setLevel('lab');
import { startWeather, setWetness, setRain } from '../../src/world/weather.ts';
if (process.env.WET) { startWeather({ mode: 'dry', season: 2, seed: 1 }); setWetness(1); setRain(1); }
const DT = 1 / 120, wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
for (const speed0 of [15, 20, 25]) for (const steer of [0.15, 0.3, 0.6, 1]) for (const brake of [0, 1]) {
  const car = makeCar('scanyah-r450');
  car.x = 20; car.y = 200; car.heading = 0;
  chooseTrailer(car, 'curtain'); hitchTrailer(car);
  const trailer = car.trailer;
  car.vx = speed0; trailer.vx = speed0;
  let peak = 0, hitch = 0, steps = 0;
  for (let n = 0; n < 6 / DT; n++) {
    const t = n * DT, speed = Math.hypot(car.vx, car.vy);
    const input = { steer: t > 1 ? steer : 0, throttle: brake ? 0 : Math.max(0, Math.min(1, (speed0 - speed) * 0.5 + 0.15)), brake: t > 1 ? brake : 0, handbrake: t > 1 && process.env.HAND ? 1 : 0, reverse: 0 };
    applyGround(car, DT); step(car, input, DT);
    applyGround(trailer, DT); if (FIX.trailwheels) stepTrailerWear(trailer, DT);
    stepTrailer(car, input.brake, DT);
    if (trailer.wheelSlip) { const s = Math.max(...trailer.wheelSlip); peak = Math.max(peak, s); if (s > 2.2) steps++; }
    hitch = Math.max(hitch, Math.abs(wrap(trailer.heading - car.heading)) * 57.3);
    if (car.x > 250 || car.y > 250 || car.y < 5) break;
  }
  console.log(`v ${speed0} steer ${steer} brake ${brake}: peak wheel slip ${peak.toFixed(2)} m/s, steps over 2.2: ${steps}, peak hitch ${hitch.toFixed(1)} deg`);
}

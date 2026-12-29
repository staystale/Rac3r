// _warmerlaps.mjs - what the warmer's heat costs in wear: the scripted lap driver for 200 s from a
// standing start, tyres at 30 / 60 / 90 C, on a mild and a hot day: the busiest tyre's wear (% of a
// set) after 60 s and 200 s, its hottest moment, and the metres driven.
// node tools/scratch/_warmerlaps.mjs [level] [car]
import { makeCar, step, reset, PHYSICS_STEP_SECONDS } from '../../src/vehicle.ts';
import * as L from '../../src/lab.ts';
import { TYRES } from '../../src/cars.ts';
import { WEATHER } from '../../src/world/weather.ts';
import { createAutoDriver } from '../../src/ai/autodrive.ts';
const [levelId = 'thruston', carId = 'hatch-rwd'] = process.argv.slice(2);
Math.random = () => 0.999;
L.setLevel(levelId);
for (const tyreId of ['pre-spun', 'road-sport', 'semi-slick', 'gt3-slick', 'kum-wet']) {
  for (const day of [18, 30]) for (const heat of [30, 60, 90]) {
    WEATHER.tempC = day; WEATHER.trackC = day;
    const car = makeCar(carId), tyre = TYRES.find((each) => each.id === tyreId);
    car.spec.tyre = tyreId === 'pre-spun' ? null : tyre;
    car.spec.tyreOpt = tyre.opt || car.spec.tyreOpt;
    car.spec.tyrePeak = tyre.peak || car.spec.tyrePeak;
    car.spec.tyreColdGrip = tyre.cold || car.spec.tyreColdGrip;
    const { x, y, heading } = L.LEVEL.spawn;
    reset(car, x, y, heading); car.tyreT = [heat, heat, heat, heat]; car.tyreWear = [0, 0, 0, 0];
    const driver = createAutoDriver(L.LEVEL.subtrack);
    let hottest = 0, metres = 0, early = 0;
    for (let time = 0; time < 200; time += PHYSICS_STEP_SECONDS) {
      L.applyGround(car, PHYSICS_STEP_SECONDS); step(car, driver.drive(car), PHYSICS_STEP_SECONDS);
      metres += Math.hypot(car.vx, car.vy) * PHYSICS_STEP_SECONDS;
      hottest = Math.max(hottest, ...car.tyreT);
      if (time < 60) early = Math.max(...car.tyreWear);
    }
    console.log(tyreId.padEnd(11), `${day} C day, start ${heat}: wear 60 s ${(early * 100).toFixed(2)} %, 200 s `
      + `${(Math.max(...car.tyreWear) * 100).toFixed(2)} %, hottest ${hottest.toFixed(0)} C, ${metres.toFixed(0)} m`);
  }
}

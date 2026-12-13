// _trailwheelsgrip.mjs - ?trailwheels GRIP PROOF (headless): a Scanyah rig with its trailer's wheels on
// two grounds. The Lab's floor, a strip along y 34 (the lab start lane): the +y side (right of the
// heading) laid with SPLIT, the -y side tarmac. Scenarios: BRAKE (tractor full pedal from 20 m/s,
// straight) and BEND (a held steer at 15 m/s). Prints the trailer's peak yaw rate, its hitch angle
// and the axle group's lateral force / braking force / yaw moment (physics/trailer.ts
// TRAILER_FORCES) - run once plain and once with TRAILWHEELS=1 and compare.
// SPLIT=ice|grass|snow (default ice)   node tools/scratch/_trailwheelsgrip.mjs
//                                      TRAILWHEELS=1 node tools/scratch/_trailwheelsgrip.mjs
import * as L from '../../src/lab.ts';
import { makeCar, step, setAidsDefault } from '../../src/vehicle.ts';
import { hitchTrailer, stepTrailer, chooseTrailer } from '../../src/physics/trailer.ts';
import * as S from '../../src/world/state.ts';
import { applyGround, getCell, WEAR_CELL } from '../../src/world/wear.ts';
import { SURFACES } from '../../src/world/surfaces.ts';
import * as T from '../../src/physics/trailer.ts';
import { stepTrailerWear } from '../../src/world/trailwear.ts';
import { FIX } from '../../src/core/fixes.ts';

setAidsDefault(true);
const DT = 1 / 120, split = process.env.SPLIT || 'ice';
L.setLevel('lab');
const level = S.LEVEL;
// the strip: +y side (y 34..60) the split surface, -y side (8..34) tarmac
const stripX = 0, wide = 4000;
level.zones.unshift({ x: stripX, y: 21, w: wide, h: 26, rot: 0, surface: SURFACES.tarmac });
if (split === 'ice' || split === 'snow') {
  // (a cover on the wear cells: the +y side's strip, over tarmac)
  level.zones.unshift({ x: stripX, y: 47, w: wide, h: 26, rot: 0, surface: SURFACES.tarmac });
  for (let i = Math.floor(-255 / WEAR_CELL); i < 255 / WEAR_CELL; i++)
    for (let j = Math.floor(34 / WEAR_CELL); j < 60 / WEAR_CELL; j++) {
      const cell = getCell(i, j, true);
      cell.cover = split; cell.current = split; cell.fixed = true; cell.laid = null;
    }
} else level.zones.unshift({ x: stripX, y: 47, w: wide, h: 26, rot: 0, surface: SURFACES[split] });
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));

/**
 * One run.
 * @param {string} scenario 'brake' or 'bend'
 */
function run(scenario) {
  const car = makeCar('scanyah-r450');
  car.x = -240; car.y = 34; car.heading = 0;
  chooseTrailer(car, 'curtain');
  hitchTrailer(car);
  const trailer = car.trailer;
  const speed0 = scenario === 'bend' ? 15 : 20;
  car.vx = speed0; trailer.vx = speed0;
  let peakSlip = 0, peakYaw = 0, peakHitch = 0, peakLat = 0, peakBrake = 0, peakYawMoment = 0, slideSteps = 0;
  const secs = scenario === 'bend' ? 9 : 7;
  for (let n = 0; n < secs / DT; n++) {
    const t = n * DT;
    const speed = Math.hypot(car.vx, car.vy);
    const input = { steer: 0, throttle: 0, brake: 0, handbrake: 0, reverse: 0 };
    const hold = Math.max(0, Math.min(1, (speed0 - speed) * 0.5 + 0.15));
    if (scenario === 'brake') { if (t > 1) input.brake = 1; else input.throttle = hold; }
    else { input.throttle = hold; if (t > 2) input.steer = 0.12; }
    applyGround(car, DT);
    step(car, input, DT);
    applyGround(trailer, DT);
    if (FIX.trailwheels) stepTrailerWear(trailer, DT);
    stepTrailer(car, input.brake, DT);
    if (t > 1.2) {
      peakYaw = Math.max(peakYaw, Math.abs(trailer.yawRate));
      peakHitch = Math.max(peakHitch, Math.abs(wrap(trailer.heading - car.heading)));
      const f = T.TRAILER_FORCES;
      peakLat = Math.max(peakLat, Math.abs(f.lateral)); peakBrake = Math.max(peakBrake, Math.abs(f.braking));
      peakYawMoment = Math.max(peakYawMoment, Math.abs(f.yaw));
      if (trailer.wheelSlip) { const fast = Math.max(...trailer.wheelSlip); peakSlip = Math.max(peakSlip, fast); if (fast > 2.2) slideSteps++; }
    }
    if (car.x > 255) break;
  }
  const dev = wrap(trailer.heading - car.heading);
  console.log(`${FIX.trailwheels ? 'ON ' : 'OFF'} ${split} ${scenario.padEnd(5)} peak trailer yaw ${(peakYaw * 57.3).toFixed(2)} deg/s, peak hitch ${(peakHitch * 57.3).toFixed(2)} deg, end hitch ${(dev * 57.3).toFixed(2)}, peak axle lateral ${(peakLat / 1000).toFixed(1)} kN, brake ${(peakBrake / 1000).toFixed(1)} kN, yaw moment ${(peakYawMoment / 1000).toFixed(1)} kNm, peak wheel slip ${peakSlip.toFixed(2)} m/s, steps past 2.2 ${slideSteps}, end speed ${(Math.hypot(car.vx, car.vy)).toFixed(1)} m/s, x ${car.x.toFixed(0)}`);
}
run('brake');
run('bend');

// _cargostrap.mjs - STRAP WEAR OVER A SCRIPTED LAP (scratch; CARGO=1 CARGOLOOSE=1): the Scanyah and a
// loaded trailer driven round a circuit by the lap driver (ai/autodrive.ts), the game's own rig steps
// (vehicle, trailer, trailroll, ground), physics/cargoloose.ts stepLoad each step; per lap the
// strap health left, the wear each signal took, the pieces lost, and the lap time. ROUGH=1: the same
// driver with the brake never touched and the throttle full (the corners taken too fast, off the road).
// node tools/scratch/_cargostrap.mjs <level> <cargo,...> [laps]
import { makeCar, step, reset, PHYSICS_STEP_SECONDS as dt } from '../../src/vehicle.ts';
import * as L from '../../src/lab.ts';
import { attachTrailer, stepTrailer } from '../../src/physics/trailer.ts';
import { stepTipping } from '../../src/physics/tip.ts';
import { stepRigRoll } from '../../src/physics/trailroll.ts';
import { rolling, stepRoll, tripCheck } from '../../src/roll.ts';
import { hit, hitRoll } from '../../src/damage.ts';
import { stepLoad } from '../../src/physics/cargoloose.ts';
import { createAutoDriver } from '../../src/ai/autodrive.ts';

const [levelId = 'thruston', cargoArg = 'curtain', lapsArg = '1'] = process.argv.slice(2);
const K = Number(process.env.K || 0.55), ROUGH = process.env.ROUGH === '1', LAPS = Number(lapsArg);
L.setLevel(levelId);
const STRAIGHT = Number(process.env.STRAIGHT || 0);   // m/s: held on a straight line, 40 s, on any level
const st = L.LEVEL.subtrack || { totalDist: 1e9, width: 8, pts: [] }, total = st.totalDist;
const HIST = {};
for (const choice of cargoArg.split(',')) {
  const car = makeCar('scanyah-r450');
  reset(car, L.LEVEL.spawn.x, L.LEVEL.spawn.y, L.LEVEL.spawn.heading);
  car.trailerChoice = choice === 'curtain' ? undefined : choice;
  attachTrailer(car);
  const trailer = car.trailer, drv = STRAIGHT ? { state: { travelled: 0, lastDist: 0 }, drive: (c) => ({ steer: 0, throttle: Math.hypot(c.vx, c.vy) < STRAIGHT ? 1 : 0.2, brake: 0, handbrake: 0 }) } : createAutoDriver(st);
  let time = 0, offT = 0;
  while (drv.state.travelled < total * LAPS && time < (STRAIGHT ? 40 : 900 * LAPS)) {
    L.applyGround(car, dt); L.applyGround(trailer, dt);
    const v0x = trailer.vx, v0y = trailer.vy, c0x = car.vx, c0y = car.vy;
    const input = { ...drv.drive(car) };
    if (ROUGH) { input.brake = 0; input.throttle = 1; }
    else if (Math.hypot(car.vx, car.vy) > K * (drv.state.vT || 99)) { input.throttle = 0; input.brake = Math.max(input.brake, 0.15); }
    if (rolling(car)) stepRoll(car, dt, (kind, side, weight) => hitRoll(car, kind, side, weight));
    else { step(car, input, dt); tripCheck(car, dt, () => 0); stepTipping(car, dt); }
    L.barrierClamp(car); L.solidClamp(car); hit(car, c0x, c0y);
    L.barrierClamp(trailer); L.solidClamp(trailer); hit(trailer, v0x, v0y);
    stepRigRoll(car, trailer, { vx: v0x, vy: v0y }, () => stepTrailer(car, input.brake, dt),
      (body) => stepRoll(body, dt, (kind, side, weight) => hitRoll(body, kind, side, weight)), dt);
    stepLoad(car, trailer, dt, Math.random);
    { const gnd = Math.max(Math.abs(trailer.groundVF || 0), Math.abs(trailer.groundVR || 0)), spd = Math.hypot(trailer.vx, trailer.vy);
      if (gnd > 2.5 && gnd < 12 && spd > 8) { const key = (spd < 12 ? '8-12' : spd < 18 ? '12-18' : spd < 24 ? '18-24' : '24+') + ' m/s, ground ' + (gnd < 4 ? '2.5-4' : gnd < 6 ? '4-6' : '6-12'); HIST[key] = (HIST[key] || 0) + 1; } }
    time += dt;
    if (!globalThis.__rolledAt && (trailer.roll || car.roll)) { globalThis.__rolledAt = time.toFixed(1) + ' s at ' + drv.state.travelled.toFixed(0) + ' m, v ' + Math.hypot(car.vx, car.vy).toFixed(1); }
    if (!globalThis.__logged && time > 20) { globalThis.__logged = 1; console.log('t20 v', Math.hypot(car.vx, car.vy).toFixed(1), 'travelled', drv.state.travelled.toFixed(0)); }
    if (drv.state.lastDist - st.width / 2 > 0) offT += dt;
  }
  const load = trailer.load;
console.log(`${levelId} ${choice}${ROUGH ? ' ROUGH' : ''}: ${drv.state.travelled >= total * LAPS ? 'LAP' : 'DNF'} `
    + `${time.toFixed(0)} s, off road ${offT.toFixed(1)} s | strap ${(load.strap * 100).toFixed(1)}% min piece ${(Math.min(...load.pieces.map((p) => p.strap)) * 100).toFixed(1)}% `
    + `wear landing ${load.wear.landing.toFixed(3)} lateral ${load.wear.lateral.toFixed(3)} `
    + `rough ${load.wear.rough.toFixed(3)} | lost ${load.lost}/${load.pieces.length}`
    + (process.env.HIST ? ' HIST ' + JSON.stringify(HIST) : '') + (trailer.roll || car.roll ? ' ROLLED ' + globalThis.__rolledAt : ''));
}

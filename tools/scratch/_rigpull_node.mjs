// _rigpull_node.mjs - headless: does a tractor with a trailer drift to one side with the steering at
// exactly 0? The car physics (vehicle.ts step), the ground (applyGround) and the trailer (physics/
// trailer.ts stepTrailer) as game/sim.ts runs them, on the Lab, a speed held by throttle.
// node tools/scratch/_rigpull_node.mjs <car> <kmh> <trailers,comma> [secs]
// Output: across (m, + = right of the start heading, y down), heading change (deg, + = right).
import * as L from '../../src/lab.ts';
import { makeCar, step } from '../../src/vehicle.ts';
import { hitchTrailer, stepTrailer, chooseTrailer } from '../../src/physics/trailer.ts';
import { addHighwayLevel, resetHighway, roadPose, stepHighway } from '../../src/highway.ts';
import * as S from '../../src/world/state.ts';
import { applyGround } from '../../src/world/wear.ts';
const [carId = 'scanyah-r450', kmh = '60', trailers = 'none,curtain', secs = '20'] = process.argv.slice(2);
const DT = 1 / 120, SETTLE = Number(process.env.SETTLE || 40);
if (process.env.LEVEL === 'highway') { addHighwayLevel(); if (process.env.HWSEED) { const lv = L.LEVELS.find((level) => level.id === 'highway'); lv.seed = Number(process.env.HWSEED); } }
L.setLevel(process.env.LEVEL || 'lab');
if (process.env.LEVEL === 'highway') resetHighway(L.LEVELS.find((level) => level.id === 'highway'));
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
for (const id of trailers.split(',')) {
  const car = makeCar(carId);
  const spawn = S.LEVEL.spawn;
  car.x = spawn.x; car.y = spawn.y; car.heading = spawn.heading;
  const hwLevel = L.LEVELS.find((level) => level.id === 'highway');
  if (process.env.LEVEL === 'highway') {
    // (a lane's centre at distance S0 along the road, heading along it, already at speed)
    const lane = hwLevel._hw.geo.centres[Number(process.env.LANE || 2)];
    const first = roadPose(hwLevel, Number(process.env.S0 || 400), lane);
    stepHighway(hwLevel, { x: first.x, y: first.y });
    const pose = roadPose(hwLevel, Number(process.env.S0 || 400), lane);
    car.x = pose.x; car.y = pose.y; car.heading = pose.h;
    car.vx = Math.cos(pose.h) * Number(kmh) / 3.6; car.vy = Math.sin(pose.h) * Number(kmh) / 3.6;
  }
  chooseTrailer(car, id);
  hitchTrailer(car);
  if (car.trailer && process.env.LEVEL === 'highway') { car.trailer.vx = car.vx; car.trailer.vy = car.vy; }
  const target = Number(kmh) / 3.6;
  const trace = [];
  let start = null;
  for (let n = 0; n < (Number(secs) + SETTLE) / DT; n++) {
    const speed = Math.hypot(car.vx, car.vy);
    const input = { steer: 0, throttle: Math.max(0, Math.min(1, (target - speed) * 0.5 + 0.15)), brake: 0, handbrake: 0, reverse: 0 };
    if (process.env.GROUND) applyGround(car, DT);
    if (process.env.NOSLOPE) { for (const body of [car, car.trailer]) if (body) { if (process.env.NOSLOPE !== "bank") { body.slopeLat = 0; body.slopeYaw = 0; } if (process.env.NOSLOPE !== "slope") body.bankLatForce = 0; } }
    step(car, input, DT);
    if (car.trailer && process.env.GROUND) applyGround(car.trailer, DT);
    if (process.env.NOSLOPE && car.trailer) { car.trailer.slopeLat = 0; car.trailer.slopeYaw = 0; }
    stepTrailer(car, 0, DT);
    if (process.env.TRACE && n % 240 === 0) console.log(id, (n * DT).toFixed(0), 'v', (speed * 3.6).toFixed(0), 'h', (car.heading * 57.3).toFixed(1), 'yaw', car.yawRate.toFixed(4), 'sLat', (car.slopeLat || 0).toFixed(0), 'sLong', (car.slopeLong || 0).toFixed(0), 'sYaw', (car.slopeYaw || 0).toFixed(0), 'x', car.x.toFixed(1), 'y', car.y.toFixed(1), 'surf', car.surface && car.surface.id);
    if (!start && n * DT > SETTLE) start = { x: car.x, y: car.y, h: car.heading };
    if (start && n % 600 === 0) trace.push([+(car.heading - start.h).toFixed(4)]);
  }
  const dx = car.x - start.x, dy = car.y - start.y;
  const across = -dx * Math.sin(start.h) + dy * Math.cos(start.h), along = dx * Math.cos(start.h) + dy * Math.sin(start.h);
  let roadTurn = '';
  if (process.env.LEVEL === 'highway') {
    const lane = L.LEVELS.find((level) => level.id === 'highway')._hw.geo.centres[Number(process.env.LANE || 2)];
    const hw = L.LEVELS.find((level) => level.id === 'highway');
    const a = roadPose(hw, Number(process.env.S0 || 400) + target * SETTLE, lane), b = roadPose(hw, Number(process.env.S0 || 400) + target * (SETTLE + Number(secs)), lane);
    roadTurn = ' road heading change deg ' + (wrap(b.h - a.h) * 57.2958).toFixed(2);
  }
  console.log(carId, kmh, id.padEnd(18), 'along', along.toFixed(0), 'across', across.toFixed(2), 'dHead deg', (wrap(car.heading - start.h) * 57.2958).toFixed(2),
    'kmh', (Math.hypot(car.vx, car.vy) * 3.6).toFixed(1), 'hitch deg', car.trailer ? (wrap(car.trailer.heading - car.heading) * 57.2958).toFixed(2) : '-', roadTurn);
}

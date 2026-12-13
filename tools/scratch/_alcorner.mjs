// _alcorner.mjs - ?airework: ONE lone AI car on a circuit, a trace through a stretch of the track: per
// 0.25 s the distance, speed, plan speed, the car's offset from the road's middle against the half width, the
// line's own offset, the steering demand and the front slip. Shows where and why a car leaves the road.
// node --import ./tools/scratch/_seedrandom.mjs tools/scratch/_alcorner.mjs level car d0 d1 [laps] [diff]
import { makeCar, step, reset, PHYSICS_STEP_SECONDS } from '../../src/vehicle.ts';
import * as L from '../../src/lab.ts';
const { createAIDriver } = await import('../../src/ai/circuit.ts'), { aiTraits } = await import('../../src/ai/traits.ts');
const [lv, carId, d0s, d1s, lapsArg = '2', diff = '2'] = process.argv.slice(2);
const d0 = +d0s, d1 = +d1s, dt = PHYSICS_STEP_SECONDS;
L.setLevel(lv); L.clearWear();
const sub = L.LEVEL.subtrack, total = sub.totalDist, sp = L.LEVEL.spawn, car = makeCar(carId);
const p0 = L.onTrack(sub, total - 15, 0, {}); reset(car, p0.x, p0.y, p0.rot);
const drv = createAIDriver(L.LEVEL, aiTraits(+diff, 0, 1, 7)); car.mods.power *= drv.traits.power ?? 1;
if (!process.env.MIST) drv.traits.mistake = 0;
let t = 0, lap = 0, last = 0, tick = 0;
console.log('lap t dist v vPlan offM halfW  steerDeg slipF aPeakF');
while (lap < +lapsArg && t < 400) {
  L.barrierClamp(car); L.solidClamp(car); L.applyGround(car, dt);
  const u = drv.drive(car, dt, { cars: [], lap: lap + 1, laps: 9 }); step(car, u, dt); t += dt;
  const q = L.querySubtrack(sub, car.x, car.y); if (q.trackDist < last - total / 2) lap++; last = q.trackDist;
  if (lap >= 1 && q.trackDist >= d0 && q.trackDist <= d1 && ++tick % (+process.env.EVERY || 30) === 0) {
    const hold = drv.state.steerHold, pt = hold && hold.path.pts[drv.state.i];
    console.log([lap, t.toFixed(1), q.trackDist.toFixed(0), Math.hypot(car.vx, car.vy).toFixed(1), drv.state.vT.toFixed(1),
      ((q.side === 'left' ? 1 : -1) * q.dist).toFixed(2), (sub.width / 2).toFixed(1), (u.steer * (car.spec.steerMax || 0.56) * 57.3).toFixed(1),
      'brk ' + (u.brake || 0).toFixed(2) + ' thr ' + (u.throttle || 0).toFixed(2), (car.t.slipF || 0).toFixed(3), (car.t.aPeakF || 0).toFixed(3), pt ? 'lineOff ' + pt.off.toFixed(2) + ' R ' + pt.R.toFixed(0) + ' turn ' + pt.turn + ' latT ' + hold.latT.toFixed(2) + ' cross ' + ((car.x - pt.x) * -Math.sin(pt.h) + (car.y - pt.y) * Math.cos(pt.h)).toFixed(2) + ' crossMax ' + hold.crossMax : ''].join('\t'));
  }
}

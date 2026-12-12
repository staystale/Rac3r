// _feltlog.mjs - how often the felt grip is under 1 in a patch-free lap: a lone AI laps LAPS times;
// the share of time under 0.95 and 0.8, the lowest, per lap. FELTGRIP=1 node ... [level] [car] [diff] [laps]
import { makeCar, step, reset, PHYSICS_STEP_SECONDS as DT } from '../../src/vehicle.ts';
import * as L from '../../src/lab.ts';
const { createAIDriver } = await import('../../src/ai/circuit.ts');
const { aiTraits } = await import('../../src/ai/traits.ts');
const [lv = 'thruston', carId = 'hatch-rwd', d = '2', lapsArg = '3', seedArg = '3'] = process.argv.slice(2);
L.setLevel(lv); L.clearWear();
const sub = L.LEVEL.subtrack, sp = L.LEVEL.spawn, car = makeCar(carId);
reset(car, sp.x, sp.y, sp.heading);
const drv = createAIDriver(L.LEVEL, aiTraits(+d, 0, 1, +seedArg));
let t = 0, n = 0, under95 = 0, under80 = 0, low = 1, lap = 0;
while (drv.state.lap < +lapsArg + 1 && t < 600) {
  L.applyGround(car, DT);
  step(car, drv.drive(car, DT, { cars: [], lap: drv.state.lap, laps: 9 }), DT);
  L.barrierClamp(car);
  t += DT;
  const felt = drv.state.feltGrip ?? 1;
  n++; if (felt < 0.95) under95++; if (felt < 0.8) under80++; low = Math.min(low, felt);
}
console.log(`${lv} ${carId} diff ${d}: ${t.toFixed(0)} s, felt<0.95 ${(100 * under95 / n).toFixed(1)} %, <0.8 ${(100 * under80 / n).toFixed(1)} %, lowest ${low.toFixed(2)}`);

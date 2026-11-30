// _hillpull.mjs - PULL AWAY ON A CLIMB: one car put down still at a road distance on a level (as a reset does), then
// driven by the AI (MODE=ai) or by a fixed throttle straight ahead (MODE=fixed THR=1); logs every
// 0.25 s: speed, throttle, brake, steer, gear, the rear slip angle, the driven wheels' speed over
// the ground, the surface. node pullaway.mjs <level> <car> <dist> [secs]
const ROOT = '../../src/';
const { makeCar, step, reset, PHYSICS_STEP_SECONDS } = await import(ROOT + 'vehicle.ts');
const L = await import(ROOT + 'lab.ts');
const { createAIDriver } = await import(ROOT + 'ai/circuit.ts');
const { aiTraits } = await import(ROOT + 'ai/traits.ts');
const [lv, carId, distArg, secsArg = '8'] = process.argv.slice(2);
const MODE = process.env.MODE || 'ai', THR = +(process.env.THR || 1), OFF = +(process.env.OFF || 0);
L.setLevel(lv);
L.clearWear();
const sub = L.LEVEL.subtrack;
const car = makeCar(carId);
const spot = L.onTrack(sub, +distArg, OFF, {});
reset(car, spot.x, spot.y, spot.rot);
// WORN=share: the gravel within WORN_M (default 40) m of the spot worn to sand first, each cell by
// that chance (MEASURED, a race at Sweaty Lamb: 35-46 % of a climb's worn cells were sand by its end)
if (process.env.WORN) {
  const W = await import(ROOT + 'world/wear.ts'), R = +(process.env.WORN_M || 40), C = W.WEAR_CELL;
  for (let i = Math.floor((spot.x - R) / C); i <= (spot.x + R) / C; i++) {
    for (let j = Math.floor((spot.y - R) / C); j <= (spot.y + R) / C; j++) {
      if (Math.hypot((i + 0.5) * C - spot.x, (j + 0.5) * C - spot.y) > R) continue;
      const cell = W.getCell(i, j, true);
      if (cell && cell.base === 'gravel' && Math.random() < +process.env.WORN) cell.base = cell.current = 'sand';
    }
  }
}
const drv = createAIDriver(L.LEVEL, aiTraits(2, 0, 1, +(process.env.SEED || 1)));
car.mods.power *= drv.traits.power ?? 1;
let t = 0, moved = 0, lastLog = -1;
const x0 = car.x, y0 = car.y;
while (t < +secsArg) {
  L.applyGround(car, PHYSICS_STEP_SECONDS);
  let input = MODE !== 'fixed' ? drv.drive(car, PHYSICS_STEP_SECONDS, { cars: [], lap: 1, laps: 3 })
    : { steer: 0, throttle: THR, brake: 0, handbrake: 0 };
  // MODE=feather: the AI's own controls, its throttle held to a small spin at walking pace (an
  // experiment: SPIN0 m/s + SPINK x speed of spin allowed, the foot easing toward it)
  if (MODE === 'feather') {
    const speed = Math.hypot(car.vx, car.vy), spin = car.wheelSpin || 0;
    const allow = +(process.env.SPIN0 || 0.4) + +(process.env.SPINK || 0.15) * speed;
    globalThis.__fk = Math.max(0.05, Math.min(1, (globalThis.__fk ?? 0.5) + (spin > allow ? -1.5 : 0.8) * PHYSICS_STEP_SECONDS));
    input = { ...input, throttle: Math.min(input.throttle, globalThis.__fk) };
  }
  // STEER=k: the AI's steering held to k x its own (0: straight) - an experiment
  if (process.env.STEER != null) input = { ...input, steer: input.steer * +process.env.STEER };
  // STEERCAP=c: the steering held within +-c while the car crawls (under 3 m/s) - an experiment
  if (process.env.STEERCAP != null && Math.hypot(car.vx, car.vy) < 3) {
    input = { ...input, steer: Math.max(-+process.env.STEERCAP, Math.min(+process.env.STEERCAP, input.steer)) };
  }
  step(car, input, PHYSICS_STEP_SECONDS);
  L.barrierClamp(car);
  L.solidClamp(car);
  t += PHYSICS_STEP_SECONDS;
  moved = Math.hypot(car.x - x0, car.y - y0);
  if (Math.floor(t * 4) !== lastLog) {
    lastLog = Math.floor(t * 4);
    const wU = Array.isArray(car.wU) ? car.wU.map((w) => w.toFixed(1)).join('/') : String(car.wU);
    if (process.env.QUIET !== '1' || t > +secsArg - 0.3) {
      console.log(`t=${t.toFixed(2)} v=${Math.hypot(car.vx, car.vy).toFixed(2)} moved=${moved.toFixed(1)} `
        + `thr=${(input.throttle || 0).toFixed(2)} brk=${(input.brake || 0).toFixed(2)} `
        + `steer=${(input.steer || 0).toFixed(2)} gear=${car.gear} slipR=${(car.t.slipR || 0).toFixed(2)} `
        + `wU=${wU} surf=${car.surface && car.surface.id} FzR=${car.t.FzR.toFixed(0)} FzF=${car.t.FzF.toFixed(0)} FxR=${car.t.FxR.toFixed(0)} FxF=${car.t.FxF.toFixed(0)} drive=${(car.t.driveForce || 0).toFixed(0)} rpm=${(car.rpm || 0).toFixed(0)} clutch=${(car.clutch ?? 1).toFixed(2)} hill=${drv.state.hill == null ? "-" : Number(drv.state.hill).toFixed(2)}`);
    }
  }
}
console.log(`${carId} ${MODE}${MODE === 'fixed' ? ' thr ' + THR : ''} at ${lv} ${distArg}: moved ${moved.toFixed(1)} m in ${secsArg} s`);

// cy-lap.mjs - a normal car's AI lap on a circuit with its levels (suspension up): lap time and the
// lock the AI used. UPVARIETY=1 SUSP=10 CAR=saloon-rwd LEVEL=thruston DIFF=4 LAPS=3 node cy-lap.mjs
const { makeCar, step, reset, PHYSICS_STEP_SECONDS: dt } = await import('../../src/vehicle.ts');
const L = await import('../../src/lab.ts');
const CL = await import('../../src/carlevels.ts');
const { levelSpecOf } = await import('../../src/levelspec.ts');
const { createAIDriver } = await import('../../src/ai/circuit.ts');
const { aiTraits } = await import('../../src/ai/traits.ts');
const { racingLine } = await import('../../src/ai/line.ts');
const { clampWorld } = await import('../../src/world/crossings.ts');
const E = process.env, id = E.CAR || 'saloon-rwd';
L.setLevel(E.LEVEL || 'thruston'); L.clearWear();
const level = L.LEVEL, line = racingLine(level), car = makeCar(id);
const levels = { ...CL.stockLevels(id), suspension: Number(E.SUSP ?? 10) };
Object.assign(car.mods, CL.levelMods(id, levels)); Object.assign(car.spec, levelSpecOf(id, levels));
reset(car, line.pts[0].x, line.pts[0].y, line.pts[0].h);
const drv = createAIDriver(level, aiTraits(Number(E.DIFF ?? 4), 0, 1, 3));
let time = 0, lastLap = drv.state.lap, lapStart = 0; const laps = []; let maxSteer = 0;
while (time < 600 && laps.length < Number(E.LAPS ?? 3)) {
  clampWorld(car, dt); L.applyGround(car, dt);
  const input = drv.drive(car, dt, { cars: [], lap: Math.max(2, drv.state.lap), laps: 9 });
  step(car, input, dt); time += dt; maxSteer = Math.max(maxSteer, Math.abs(input.steer));
  if (drv.state.lap !== lastLap) { lastLap = drv.state.lap; laps.push(+(time - lapStart).toFixed(2)); lapStart = time; }
}
console.log(JSON.stringify({ car: id, level: level.id, susp: levels.suspension, steerMax: car.spec.steerMax ?? 0.56, laps, maxSteerInput: +maxSteer.toFixed(2) }));

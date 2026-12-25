// steepclimb.mjs - ONE car up straight constant grades on each surface, the game's own steps.
// Read-only use of rac3r-wt/src. node steepclimb.mjs <carId> [out.jsonl]
// Ground: the endless road's level.climb = grade * distance (as tools/scratch/_hillgrade.mjs), real
// applyGround slope force, FACE clamp (steepground.ts), roll states; the wheel surfaces are then
// OVERWRITTEN each step with the chosen surface (all four wheels) and the per-axle grip rebuilt.
import fs from 'node:fs';
const SRC = new URL('../../src/', import.meta.url).href;
const { makeCar, reset, step, PHYSICS_STEP_SECONDS: DT } = await import(SRC + 'vehicle.ts');
const L = await import(SRC + 'lab.ts');
const hw = await import(SRC + 'highway.ts');
const { createAIDriver } = await import(SRC + 'ai/circuit.ts');
const { aiTraits } = await import(SRC + 'ai/traits.ts');
const { SURFACES } = await import(SRC + 'world/surfaces.ts');
const { axleGroundStep } = await import(SRC + 'physics/axlegrip.ts');
const cars = await import(SRC + 'cars.ts');
const { TYRES, ROSTER, tyreFits, applyTyre } = cars;
const carId = process.argv[2];
const out = process.argv[3];
const GRADES = (process.env.GRADES || '0.1,0.2,0.3,0.4,0.5,0.6,0.7,0.8,1.0,1.5').split(',').map(Number);
const SURFS = (process.env.SURFS || 'tarmac,gravel,dirt,mud,sand,grass,thickMud').split(',');
const GROUP = { tarmac: 'tarmac', gravel: 'gravel', dirt: 'dirt', mud: 'mud', thickMud: 'mud',
  sand: 'sand', grass: 'grass' };
hw.addHighwayLevel();
L.setLevel('highway');
const level = L.LEVEL;
const row = ROSTER.find((r) => r.id === carId);
if (!row) throw new Error('no car ' + carId);

function bestTyre(surf) {
  let best = null;
  for (const tyre of TYRES) {
    if (!tyreFits(tyre, row)) continue;
    const grip = tyre.grip[GROUP[surf]];
    if (!best || grip > best.grip[GROUP[surf]]) best = tyre;
  }
  return best;
}

function run(surf, grade, runUpKph, tyreId) {
  hw.setHighwayPreset(level, 'motorway', 'countryside');
  hw.resetHighway(level);
  level.climb = (dist) => grade * (Number.isFinite(dist) ? dist : 0);
  const lane = level._hw.geo.centres[1] ?? level._hw.geo.centres[0];
  const start = hw.roadPose(level, 400, lane);
  const car = makeCar(carId);
  applyTyre(car.spec, tyreId || '');
  reset(car, start.x, start.y, start.h);
  for (let i = 0; i < 400 && level._hw.q?.s == null; i++) hw.stepHighway(level, car);
  car.tcsOn = !!car.spec.aids?.tcs; car.absOn = !!car.spec.aids?.abs;
  car.tyreT = [60, 60, 60, 60];
  const v0 = runUpKph / 3.6;
  car.vx = Math.cos(start.h) * v0; car.vy = Math.sin(start.h) * v0;
  const driver = createAIDriver(level, aiTraits(4, 0, 1, 99));
  const surface = SURFACES[surf];
  const limit = runUpKph ? 20 : 30;
  let dist = 0, top = 0, still = 0, time = 0, verdict = null, clock = 1e6;
  for (; time < limit; time += DT) {
    const steer = driver.drive(car, DT, { cars: [], vMax: 200, lap: 1, laps: 99,
      road: { middleOff: null, hand: 1 } }).steer;
    L.applyGround(car, DT);
    car.surface = surface;
    car.wheelSurf = [surface, surface, surface, surface]; car.wheelSurfClock = ++clock;
    axleGroundStep(car, 0, clock, () => surface, () => []);
    step(car, { steer, throttle: 1, brake: 0, handbrake: 0, reverse: 0 }, DT);
    hw.stepHighway(level, car);
    const along = car.vx * Math.cos(car.heading) + car.vy * Math.sin(car.heading);
    dist += along * DT; top = Math.max(top, dist);
    if (car.roll && car.roll.phase !== 'none') { verdict = 'FLIP'; break; }
    if (dist >= 50) { verdict = 'CLIMB'; break; }
    if (top - dist > 3) { verdict = 'SLID BACK'; break; }
    still = along < 0.4 ? still + DT : 0;
    if (still > 3) { verdict = 'STUCK'; break; }
  }
  const along = car.vx * Math.cos(car.heading) + car.vy * Math.sin(car.heading);
  return { verdict: verdict || 'SLOW', dist: +dist.toFixed(1), top: +top.toFixed(1),
    kph: +(along * 3.6).toFixed(1), time: +time.toFixed(1) };
}
const lines = [];
for (const surf of SURFS) {
  const tyres = [['stock', ''], ['best', bestTyre(surf)?.id]];
  for (const [label, tyreId] of tyres) for (const runUp of [0, 60]) for (const grade of GRADES) {
    const res = run(surf, grade, runUp, tyreId);
    const rec = { car: carId, surf, tyre: label, tyreId: tyreId || row.stockTyre || 'factory', runUp,
      grade, ...res };
    lines.push(JSON.stringify(rec));
    if (res.verdict !== 'CLIMB') {   // steeper grades only ever worse; keep going to log them
    }
  }
}
if (out) fs.appendFileSync(out, lines.join('\n') + '\n'); else console.log(lines.join('\n'));

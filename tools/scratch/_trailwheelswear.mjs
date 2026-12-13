// _trailwheelswear.mjs - ?trailwheels WEAR PROOF (headless): the same N drives over a strip of the
// Lab's ground (SNOW cover on tarmac, or GRASS), by a car (the tractor alone) and a rig (the tractor
// with its trailer; its trailer's wheels wear only with TRAILWHEELS=1). After each drive the share
// of the strip's cells in each state. COLD=-5 (track C). STRIP=snow|grass|dirt  N=8
// node tools/scratch/_trailwheelswear.mjs ; TRAILWHEELS=1 node tools/scratch/_trailwheelswear.mjs
import * as L from '../../src/lab.ts';
import { makeCar, step, setAidsDefault } from '../../src/vehicle.ts';
import { hitchTrailer, stepTrailer, chooseTrailer } from '../../src/physics/trailer.ts';
import * as S from '../../src/world/state.ts';
import { applyGround, getCell, WEAR_CELL, clearWear, wearMap } from '../../src/world/wear.ts';
import { SURFACES } from '../../src/world/surfaces.ts';
import { stepTrailerWear } from '../../src/world/trailwear.ts';
import { WEATHER, startWeather } from '../../src/world/weather.ts';
import { FIX } from '../../src/core/fixes.ts';

setAidsDefault(true);
startWeather({ mode: 'dry', season: 2, seed: 1 });
const cold = Number(process.env.COLD ?? -5);
WEATHER.trackC = cold; WEATHER.tempC = cold;
const strip = process.env.STRIP || 'snow', passes = Number(process.env.N || 8), DT = 1 / 120;
L.setLevel('lab');
S.LEVEL.zones.unshift({ x: 0, y: 34, w: 4000, h: 30, rot: 0,
  surface: strip === 'snow' ? SURFACES.tarmac : SURFACES[strip] });
const I0 = Math.floor(-150 / WEAR_CELL), I1 = Math.floor(-30 / WEAR_CELL);
const J0 = 21, J1 = 23;   // the rows under the wheels (y 31.5..36)
/** Lays the strip's cells. */
function lay() {
  clearWear();
  if (strip !== 'snow') return;
  for (let i = I0; i <= I1; i++) for (let j = J0; j <= J1; j++) {
    const cell = getCell(i, j, true);
    cell.cover = "snow"; cell.current = 'snow'; cell.fixed = true; cell.laid = null;
  }
}
/** The strip's states: share of cells by current surface. */
function tally() {
  const counts = {}; let total = 0;
  for (let i = I0; i <= I1; i++) for (let j = J0; j <= J1; j++) {
    const cell = getCell(i, j, true);
    counts[cell.current] = (counts[cell.current] || 0) + 1; total++;
  }
  return Object.entries(counts).sort((a, b) => b[1] - a[1])
    .map(([name, n]) => `${name} ${(100 * n / total).toFixed(0)}%`).join(', ');
}
/** One kind of driver over the strip, N times. */
function drive(label, withTrailer) {
  lay();
  const car = makeCar('scanyah-r450');
  chooseTrailer(car, withTrailer ? 'curtain' : 'none');
  hitchTrailer(car);
  console.log(`${label} (${FIX.trailwheels ? 'trailwheels ON' : 'off'}, ${strip}, ${cold} C)`);
  for (let pass = 1; pass <= passes; pass++) {
    car.x = -175; car.y = 34; car.heading = 0; car.vx = 8; car.vy = 0; car.yawRate = 0;
    car.rigReset = true; car.prevWheels = null;
    if (car.trailer) { car.trailer.prevWheels = null; car.trailer.wheelSeen = null; }
    hitchTrailer(car);
    if (car.trailer) { car.trailer.vx = 8; car.trailer.vy = 0; }
    while (car.x < -20) {
      const speed = Math.hypot(car.vx, car.vy);
      applyGround(car, DT);
      step(car, { steer: 0, throttle: Math.max(0, Math.min(1, (8 - speed) * 0.5 + 0.15)), brake: 0, handbrake: 0, reverse: 0 }, DT);
      if (car.trailer) {
        applyGround(car.trailer, DT);
        if (FIX.trailwheels) stepTrailerWear(car.trailer, DT);
        stepTrailer(car, 0, DT);
      }
    }
    console.log(`  after drive ${pass}: ${tally()}`);
  }
}
drive('CAR (tractor alone)', false);
drive('RIG (tractor + trailer)', true);

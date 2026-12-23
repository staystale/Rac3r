// _edgephysics.mjs - ?openedge, the ground and the walls past the old fence (node only):
//  A the ground out to the reset line: the surfaces found (no kerb, no gravel) and the cost of a lookup
//  B a car driven straight out: it passes the old fence line and reaches the reset line
//  C a tree trunk of the countryside stops a car; a hedge is a bush; a lane is tarmac
// OPENEDGE=1 node tools/scratch/_edgephysics.mjs [level]
import * as L from '../../src/lab.ts';
import { makeCar, step, reset, PHYSICS_STEP_SECONDS } from '../../src/vehicle.ts';
import { clampWorld } from '../../src/world/crossings.ts';
import { isPastResetLine, OPEN_EDGE_RESET_M } from '../../src/world/openedge.ts';
import { eachCountryCell } from '../../src/world/countryside.ts';
import { bushAt } from '../../src/world/wear.ts';
import { bandSurfaceAt } from '../../src/world/countryband.ts';

const id = process.argv[2] || 'knobhill';
L.setLevel(id);
const midY = (L.FY0 + L.FY1) / 2;
const GAS = { steer: 0, throttle: 1, brake: 0, handbrake: 0, reverse: 0, shiftUp: false,
  shiftDown: false };
const NONE = { ...GAS, throttle: 0 };

// A the surfaces out to the reset line
const seen = {};
let lookups = 0, microseconds = 0, laidMs = 0;
// (the first pass lays the cells; the second is the lookups alone)
microseconds = Infinity;
for (const pass of ['laying', 'warm', 'warm', 'warm', 'warm', 'warm']) {
  lookups = 0;
  const began = performance.now();
  for (let out = 1; out < OPEN_EDGE_RESET_M; out += 4) {
    for (let along = -100; along <= 100; along += 4) {
      const surface = L.groundAt(L.FX1 + out, midY + along).surface;
      if (pass === 'warm') seen[surface.id] = 1;
      lookups++;
    }
  }
  const took = performance.now() - began;
  if (pass === 'laying') laidMs = took;
  else microseconds = Math.min(microseconds, (took * 1000) / lookups);
}
console.log('A surfaces', JSON.stringify(Object.keys(seen)), 'lookups', lookups, 'first pass ms',
  laidMs.toFixed(0), 'us per lookup (cells laid)', microseconds.toFixed(2));
// (the same lookups on the floor, 300 m in from the east edge, best of 5, for comparison)
let floorBest = Infinity;
for (let repeat = 0; repeat < 5; repeat++) {
  const floorBegan = performance.now();
  let floorLookups = 0;
  for (let out = 1; out < OPEN_EDGE_RESET_M; out += 4) {
    for (let along = -100; along <= 100; along += 4) {
      L.groundAt(L.FX1 - 300 + out * 0.8, midY + along);
      floorLookups++;
    }
  }
  floorBest = Math.min(floorBest, ((performance.now() - floorBegan) * 1000) / floorLookups);
}
console.log('A floor us per lookup (best of 5)', floorBest.toFixed(2));
const forbidden = ['kerb', 'gravel'].filter((name) => Object.keys(seen).some(
  (key) => key.startsWith(name)));
console.log('A box surfaces found past the floor:', forbidden.length ? forbidden.join(',') : 'none');

// B a car driven straight out
const car = makeCar('hatch-rwd');
reset(car, L.FX1 - 40, midY, 0);
car.vx = 20;
let steps = 0, passedOldFence = false, bounced = false, resetAt = null, topSpeed = 0;
while (steps < 120 * 90 && !resetAt) {
  clampWorld(car, PHYSICS_STEP_SECONDS);
  L.applyGround(car, PHYSICS_STEP_SECONDS);
  step(car, GAS, PHYSICS_STEP_SECONDS);
  steps++;
  topSpeed = Math.max(topSpeed, car.vx);
  if (car.x > L.FX1 + 42) passedOldFence = true;
  if (car.vx < -1) bounced = true;
  if (isPastResetLine(car.x, car.y)) resetAt = { x: car.x, seconds: steps * PHYSICS_STEP_SECONDS };
}
console.log('B passed the old fence line:', passedOldFence, 'bounced:', bounced,
  'reset line reached:', JSON.stringify(resetAt), 'top m/s', topSpeed.toFixed(1));

// C a trunk, a hedge, a lane
let trunk = null, hedge = null, lane = null;
eachCountryCell({ x0: L.FX1 + 5, y0: midY - 120, x1: L.FX1 + 250, y1: midY + 120 }, (cell) => {
  if (!trunk && cell.trees.length) trunk = cell.trees[0];
  if (!hedge) hedge = cell.bushes.find((bush) => L.edgeOut(bush.x, bush.y) > 4) || null;
  if (!lane) lane = cell.zones.find((zone) => zone.surface.id === 'tarmac') || null;
});
if (hedge) {
  console.log('C hedge at', hedge.x.toFixed(0), hedge.y.toFixed(0), 'surface',
    L.groundAt(hedge.x, hedge.y).surface.id, 'bushAt', bushAt(hedge.x, hedge.y));
}
if (lane) console.log('C lane surface', L.groundAt(lane.x, lane.y).surface.id);
if (trunk) {
  const driver = makeCar('hatch-rwd');
  reset(driver, trunk.x - 14, trunk.y, 0);
  driver.vx = 12;
  let nearest = Infinity, stepsRun = 0;
  while (stepsRun < 120 * 6) {
    clampWorld(driver, PHYSICS_STEP_SECONDS);
    L.applyGround(driver, PHYSICS_STEP_SECONDS);
    step(driver, NONE, PHYSICS_STEP_SECONDS);
    nearest = Math.min(nearest, Math.hypot(driver.x - trunk.x, driver.y - trunk.y));
    stepsRun++;
  }
  console.log('C trunk at', trunk.x.toFixed(0), trunk.y.toFixed(0), 'nearest the car came, m',
    nearest.toFixed(2), 'car x after 6 s relative to trunk', (driver.x - trunk.x).toFixed(2));
}
// D the band: what is painted (the cells' band zones) is what drives (isBandPoint)
{
  const zones = [];
  eachCountryCell({ x0: L.FX0 - 60, y0: L.FY0 - 60, x1: L.FX1 + 60, y1: L.FY1 + 60 }, (cell) => {
    for (const zone of cell.band) zones.push(zone);
  });
  const zoneAtPoint = (x, y) => zones.find((zone) => Math.abs(x - zone.x) <= zone.w / 2
    && Math.abs(y - zone.y) <= zone.h / 2);
  const inZone = (x, y) => !!zoneAtPoint(x, y);
  let surfaceDiffer = 0;
  let agree = 0, differ = 0, bandPoints = 0;
  for (let x = L.FX0 - 45; x <= L.FX1 + 45; x += 1.7) {
    for (const y of [L.FY0 - 30.37, L.FY1 + 30.37, midY - 33, midY + 11]) {
      if (L.edgeOut(x, y) <= 0) continue;
      const painted = inZone(x, y), drives = bandSurfaceAt(x, y) !== null;
      if (painted === drives) agree++;
      else {
        differ++;
        if (differ <= 6) console.log('  differ at', x.toFixed(1), y.toFixed(1), 'painted', painted);
      }
      if (drives) bandPoints++;
      if (drives && painted && zoneAtPoint(x, y).surface !== bandSurfaceAt(x, y)) surfaceDiffer++;
    }
  }
  console.log('D band zones', zones.length, 'points', agree + differ, 'in band', bandPoints,
    'painted vs driven differ', differ,
    'surface differs', surfaceDiffer);
}
process.exit(0);

// gf2-biomedrive.mjs - the biome countryside is real ground (node only):
// a car driven over a cell of the biome's ground (sand, snow, a wall's stone) and into a rock:
// the surface under each wheel and the car, the grip (the surface's mu and the speed a 1 s hard
// brake sheds), and that a rock stops the car.  Also the ground lookup's cost.
// OPENEDGE=1 node tools/scratch/gf2-biomedrive.mjs   (cases: level:kind, kind sand|snow|wall|rock)
import * as L from '../../src/lab.ts';
import { addStageLevels } from '../../src/stagegen.ts';
import { makeCar, step, reset, PHYSICS_STEP_SECONDS } from '../../src/vehicle.ts';
import { clampWorld } from '../../src/world/crossings.ts';
import { eachCountryCell } from '../../src/world/countryside.ts';
import { bushAt } from '../../src/world/wear.ts';

addStageLevels();
const CASES = (process.argv[2] || 'dakar-1:sand,turini-1:snow,sardinia:wall,dakar-1:rock,'
  + 'stage-col-de-fromage:rock').split(',');
const GAS = { steer: 0, throttle: 1, brake: 0, handbrake: 0, reverse: 0, shiftUp: false,
  shiftDown: false };
const BRAKE = { ...GAS, throttle: 0, brake: 1 };
const COAST = { ...GAS, throttle: 0 };

/** Finds a target of a kind past the floor's east edge: { x, y, what }. */
function find(kind) {
  let hit = null;
  const midY = (L.FY0 + L.FY1) / 2;
  const box = { x0: L.FX1 + 30, y0: midY - 400, x1: L.FX1 + 600, y1: midY + 400 };
  eachCountryCell(box, (cell) => {
    if (hit) return;
    if (kind === 'wall') {
      const stone = cell.bushes.find((bush) => !bush.bush && bush.x > box.x0 && bush.x < box.x1
        && bush.y > box.y0 && bush.y < box.y1);
      if (stone) hit = { x: stone.x, y: stone.y, what: 'stone square' };
    } else if (kind === 'rock') {
      const rock = cell.trees.find((tree) => tree.kind === 'rock' && tree.x > box.x0
        && tree.x < box.x1 && tree.y > box.y0 && tree.y < box.y1);
      if (rock) hit = { x: rock.x, y: rock.y, what: 'rock s ' + rock.s.toFixed(1) };
    } else {
      // (the last laid: the piece on the cell's fill)
      const zone = cell.zones.filter((one) => one.surface.id === kind && one.w > 40
        && one.h > 40 && one.x > box.x0 && one.x < box.x1 && one.y > box.y0
        && one.y < box.y1 && isClear(one.x - 9, one.y, 40)).pop();
      if (zone) hit = { x: zone.x, y: zone.y, what: kind + ' zone ' + zone.w.toFixed(0) + 'x'
        + zone.h.toFixed(0) };
    }
  });
  return hit;
}

/** Whether no tree or rock lies within 6 m of a straight run east of x0 over len m at y. */
function isClear(x0, y, len) {
  let clear = true;
  eachCountryCell({ x0: x0 - 10, y0: y - 10, x1: x0 + len + 10, y1: y + 10 }, (cell) => {
    for (const tree of cell.trees) {
      if (Math.abs(tree.y - y) < 6 + tree.s / 2 && tree.x > x0 - 6 && tree.x < x0 + len + 6) {
        clear = false;
      }
    }
  });
  return clear;
}

/** The surface ids under the four wheels of a car. */
function wheels(car) {
  const cosH = Math.cos(car.heading), sinH = Math.sin(car.heading);
  const ids = [];
  for (const [along, across] of [[1.3, 0.8], [1.3, -0.8], [-1.3, 0.8], [-1.3, -0.8]]) {
    ids.push(L.groundAt(car.x + cosH * along - sinH * across,
      car.y + sinH * along + cosH * across).surface.id);
  }
  return ids;
}

/** Drives; returns what was seen. */
function drive(car, input, seconds, stopAtRock) {
  let nearest = Infinity;
  for (let i = 0; i < seconds * 120; i++) {
    clampWorld(car, PHYSICS_STEP_SECONDS);
    L.applyGround(car, PHYSICS_STEP_SECONDS);
    step(car, input, PHYSICS_STEP_SECONDS);
    if (stopAtRock) nearest = Math.min(nearest, Math.hypot(car.x - stopAtRock.x,
      car.y - stopAtRock.y));
  }
  return nearest;
}

let current = '';
for (const spec of CASES) {
  const [id, kind] = spec.split(':');
  if (current !== id) {
    L.setLevel(id);
    current = id;
  }
  const target = find(kind);
  if (!target) {
    console.log(spec, 'no', kind, 'found in the east 600 m');
    continue;
  }
  const sample = L.groundAt(target.x, target.y);
  const line = [spec, target.what, 'at', target.x.toFixed(0), target.y.toFixed(0),
    'ground there', sample.surface.id, 'mu', sample.surface.mu];
  if (kind === 'wall') line.push('bush?', bushAt(target.x, target.y));
  if (kind === 'rock') {
    // the car aimed through the rock's centre from 14 m, then the same run 15 m to the side
    for (const aside of [0, 15]) {
      const car = makeCar('hatch-rwd');
      reset(car, target.x - 14, target.y + aside, 0);
      car.vx = 18;
      let contact = null, nearest = Infinity;
      for (let tick = 0; tick < 480; tick++) {
        drive(car, GAS, 1 / 120);
        nearest = Math.min(nearest, Math.hypot(car.x - target.x, car.y - target.y));
        if (!contact && car.vx < 12) {
          contact = { at: (tick / 120).toFixed(2), dist: Math.hypot(car.x - target.x,
            car.y - target.y).toFixed(2) };
        }
      }
      line.push('| aside', aside, 'm: speed fell below 12 m/s (18 at start)',
        contact ? 'at ' + contact.at + ' s, ' + contact.dist + ' m from the centre' : 'never',
        'nearest', nearest.toFixed(2), 'speed after 4 s', Math.hypot(car.vx, car.vy).toFixed(1),
        'car x past the rock', (car.x - target.x).toFixed(1));
    }
  } else {
    // (a run-in on the ground, then a hard stop on it; three lines side by side, in case a trunk
    // or a rock is in the way of one)
    for (const across of [0, 12, -12, 25, -25, 40, -40].filter((one) => isClear(target.x - 9,
      target.y + one, 40)).slice(0, 2)) {
      const car = makeCar('hatch-rwd');
      reset(car, target.x - 9, target.y + across, 0);
      car.vx = 15;
      drive(car, GAS, 0.6);
      const ran = Math.hypot(car.vx, car.vy);
      const wheelIds = wheels(car).join('/');
      drive(car, BRAKE, 1);
      line.push('| line ' + across + ': car', car.surface ? car.surface.id : '?', 'wheels', wheelIds,
        'speed', ran.toFixed(1), '-> 1 s hard brake', Math.hypot(car.vx, car.vy).toFixed(1));
    }
  }
  console.log(line.join(' '));
}
// the cost of a ground lookup past the edge
const midY = (L.FY0 + L.FY1) / 2;
let best = Infinity;
for (let pass = 0; pass < 5; pass++) {
  const began = performance.now();
  let count = 0;
  for (let out = 1; out < 240; out += 4) {
    for (let along = -100; along <= 100; along += 4) {
      L.groundAt(L.FX1 + out, midY + along);
      count++;
    }
  }
  best = Math.min(best, (performance.now() - began) * 1000 / count);
}
console.log('lookup us (best of 5)', best.toFixed(2));
process.exit(0);

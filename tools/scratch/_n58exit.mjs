// _n58exit.mjs - CAN EVERY PARKED CAR DRIVE OUT with every place full (?homegarage)? A grid of the
// home (0.5 m), what stands (buildings, the garage, hedges, fountain, benches, lamps, bins, tree
// trunks, fences and every other parked car) grown by the half width of a car and a margin, and a
// flood fill from each car's nose to the lane out. Reports the cars that cannot get out.
// env: HOMEGARAGE=1 HOMEBUY=1 STORYHUB=1 STORY=1 CARSTLE=1
// node tools/scratch/_n58exit.mjs <home id> [cars] [clearance m 1.2]
import { ROSTER } from '../../src/cars.ts';
import { CAR_VALUES } from '../../src/carvalues.ts';
import { parkInYard } from '../../src/story/yardpark.ts';
import { sceneOf } from '../../src/world/levels/homes/scene.ts';

const ID = process.argv[2] || 'detached', COUNT = Number(process.argv[3] || 100);
const GROW = Number(process.argv[4] || 1.2), CELL = 0.5;
const scene = sceneOf(ID), floor = { x0: -140, x1: 140, y0: -110, y1: 110 };
const WIDTH = Math.round((floor.x1 - floor.x0) / CELL), HEIGHT = Math.round((floor.y1 - floor.y0)
  / CELL);
const SOLID = new Set(['house', 'shed', 'greenhouse', 'keep', 'roundtower', 'stonewall', 'fountain',
  'pillar', 'hedge', 'bench', 'bin', 'streetlight', 'flowerbed', 'portico', 'water', 'trampoline',
  'washline', 'binstore']);
const POOL = ROSTER.filter((row) => CAR_VALUES[row.id] && row.len < 5.6);
const cellOf = (x, y) => [Math.floor((x - floor.x0) / CELL), Math.floor((y - floor.y0) / CELL)];

/** Marks a turned box, grown, as blocked in a grid. */
function mark(grid, x, y, w, h, rot, grow) {
  const cos = Math.abs(Math.cos(rot)), sin = Math.abs(Math.sin(rot));
  const halfX = (w * cos + h * sin) / 2 + grow, halfY = (w * sin + h * cos) / 2 + grow;
  const [x0, y0] = cellOf(x - halfX, y - halfY), [x1, y1] = cellOf(x + halfX, y + halfY);
  for (let cy = Math.max(0, y0); cy <= Math.min(HEIGHT - 1, y1); cy++) {
    for (let cx = Math.max(0, x0); cx <= Math.min(WIDTH - 1, x1); cx++) grid[cy * WIDTH + cx] = 1;
  }
}

/** Marks a polyline's cells, grown. */
function markLine(grid, pts, grow) {
  for (let i = 0; i + 1 < pts.length; i++) {
    const [fromX, fromY] = pts[i], [toX, toY] = pts[i + 1];
    const steps = Math.ceil(Math.hypot(toX - fromX, toY - fromY) / (CELL / 2)) + 1;
    for (let step = 0; step <= steps; step++) {
      const at = step / steps;
      mark(grid, fromX + (toX - fromX) * at, fromY + (toY - fromY) * at, 0.1, 0.1, 0, grow);
    }
  }
}

const base = new Uint8Array(WIDTH * HEIGHT);
for (const prop of scene.props()) {
  if (prop.kind === 'tree') mark(base, prop.x, prop.y, 0.8, 0.8, 0, GROW);
  else if (SOLID.has(prop.kind)) mark(base, prop.x, prop.y, prop.w ?? prop.s ?? 1,
    prop.h ?? prop.s ?? 1, prop.rot ?? 0, GROW);
}
for (const lamp of scene.lamps()) mark(base, lamp.x, lamp.y, 0.5, 0.5, 0, GROW);
for (const barrier of scene.barriers()) {
  if (barrier.kind !== 'line') markLine(base, barrier.pts, GROW);
}
// the castle's moat: its water ring, in four strips (the decks are not needed to get out)
if (ID === 'carstle') {
  for (const [x, y, w, h] of [[-45, -30, 8, 78], [45, -30, 8, 78], [0, -63.5, 98, 7],
    [0, 4.7, 98, 7]]) mark(base, x, y, w, h, 0, 0);
}
const goal = [scene.exit.fromX + 8, scene.exit.y];

const pool = (index) => POOL[(index * 17 + 3) % POOL.length];
const cars = Array.from({ length: COUNT }, (unused, i) => ({ lengthM: pool(i).len,
  widthM: pool(i).wid, key: 'c' + i, uses: 1 }));
const spots = parkInYard(cars, scene.yard());
const placed = spots.map((spot, i) => (spot ? { spot, car: cars[i] } : null));

/** Whether the fill from the nose of a car reaches the lane out, every other car standing. */
function reaches(index) {
  const grid = base.slice(), { spot, car } = placed[index];
  placed.forEach((other, at) => {
    if (other && at !== index) mark(grid, other.spot.x, other.spot.y, other.car.widthM,
      other.car.lengthM, other.spot.heading + Math.PI / 2, GROW - 0.4);
  });
  // (nose out, or backed out of its bay: either end may find the way)
  const ends = [-1, 1].map((side) => cellOf(spot.x, spot.y + side * (car.lengthM / 2 + 0.6)));
  const [goalX, goalY] = cellOf(goal[0], goal[1]);
  const seen = new Uint8Array(WIDTH * HEIGHT), queue = ends.map(([cx, cy]) => cy * WIDTH + cx);
  queue.forEach((cell) => { seen[cell] = 1; });
  for (let head = 0; head < queue.length; head++) {
    const here = queue[head], cx = here % WIDTH, cy = Math.floor(here / WIDTH);
    if (Math.abs(cx - goalX) < 3 && Math.abs(cy - goalY) < 3) return true;
    for (const [stepX, stepY] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = cx + stepX, ny = cy + stepY, next = ny * WIDTH + nx;
      if (nx < 0 || ny < 0 || nx >= WIDTH || ny >= HEIGHT || seen[next] || grid[next]) continue;
      seen[next] = 1;
      queue.push(next);
    }
  }
  return false;
}

let stuck = 0, tried = 0;
const stuckAt = [];
placed.forEach((entry, i) => {
  if (!entry) return;
  tried++;
  if (!reaches(i)) {
    stuck++;
    if (stuckAt.length < 8) stuckAt.push(`#${i}@${entry.spot.x.toFixed(0)},${entry.spot.y.toFixed(0)}`);
  }
});
console.log(`${ID}: ${tried} of ${COUNT} placed; cannot drive out: ${stuck} ${stuckAt.join(' ')}`);

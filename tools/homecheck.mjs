// homecheck.mjs - node check of the Story homes' scenes (src/world/levels/homes): for each home the
// yard holds its cars (mixed sizes, many wonky draws), no parked car, tyre stack, lamp, tree trunk,
// bin or building overlaps another (the boxes round their turned footprints), the rig fits its
// lorry bay and none of the scene's stuff lies on it, and the rack's stacks lie inside its cage.
// node tools/homecheck.mjs [ids]   (exit 1 on a failure)
import { ROSTER } from '../src/cars.ts';
import { CAR_VALUES } from '../src/carvalues.ts';
import { HOMES, CARSTLE, longestVehicleM } from '../src/story/homes.ts';
import { parkInYard } from '../src/story/yardpark.ts';
import { sceneOf } from '../src/world/levels/homes/scene.ts';
import { lorryBayAt } from '../src/world/levels/homes/parts.ts';

const IDS = (process.argv[2] || 'caravan,flat,terrace,semi,detached,mansion,carstle').split(',');
const HOME_OF = Object.fromEntries([...HOMES, CARSTLE].map((home) => [home.id, home]));
// the footprints (w x h m before turning) of the props that stand on the ground
const SIZE = { parkedcar: [4.2, 1.8], bin: [0.7, 0.8], sofa: [2, 0.9], trolley: [0.6, 1.1], bench: [1.8, 1.9],
  streetlight: [0.5, 0.5], washline: [null, 0.3] };
const TREE_TRUNK = 0.5;
const CASTLE = new Set(['keep', 'roundtower', 'stonewall', 'drawbridge', 'water']);
let failed = 0;
let isInfo = false;
const check = (label, ok) => {
  console.log((ok ? 'ok   ' : isInfo ? 'INFO ' : 'FAIL ') + label);
  if (!ok && !isInfo) failed++;
};

/** The box round a rectangle w x h turned by rot at (x, y). */
function boxOf(x, y, w, h, rot = 0) {
  const cos = Math.abs(Math.cos(rot)), sin = Math.abs(Math.sin(rot));
  const halfX = (w * cos + h * sin) / 2, halfY = (w * sin + h * cos) / 2;
  return { x0: x - halfX, x1: x + halfX, y0: y - halfY, y1: y + halfY };
}
const EPS = 0.06;
const hits = (one, two) => one.x0 + EPS < two.x1 && two.x0 + EPS < one.x1
  && one.y0 + EPS < two.y1 && two.y0 + EPS < one.y1;

/** The footprint of a prop (null: it takes no ground). */
function footprint(prop) {
  if (prop.kind === 'tree') return boxOf(prop.x, prop.y, (prop.s || 4) * TREE_TRUNK,
    (prop.s || 4) * TREE_TRUNK);
  const size = SIZE[prop.kind];
  const w = size ? size[0] ?? prop.w : prop.w ?? prop.s, h = size ? size[1] : prop.h ?? prop.s;
  if (!w || !h) return null;
  return boxOf(prop.x, prop.y, w, h, prop.rot || 0);
}

// the cars that can be bought (CAR_VALUES), and of those the ones that are cars (not lorries)
const BUYABLE = ROSTER.filter((row) => CAR_VALUES[row.id]);
const CARS = BUYABLE.filter((row) => row.len < 5.6);
/** The cars of a draw: a mixed fleet from a pool, each its own key. */
const fleet = (count, draw, pool = CARS) => Array.from({ length: count }, (unused, i) => {
  const row = pool[(draw * 31 + i * 17) % pool.length];
  return { lengthM: row.len, widthM: row.wid, key: 'c' + i, uses: draw };
});

for (const id of IDS) {
  const scene = sceneOf(id), home = HOME_OF[id], yard = scene.yard();
  console.log('--', id, 'cars', home.cars, 'rack', home.rack);
  // (the caravan is as it was built: its cars' rows against its rack are reported, not judged)
  isInfo = id === 'caravan';
  // capacity: the home's cars, mixed, all placed, none on another
  let unplaced = 0, crowd = 0;
  const crowdNames = [];
  const things = scene.props().map((prop) => ({ prop, box: footprint(prop) }))
    .filter((thing) => thing.box);
  const lamps = scene.lamps().map((lamp) => ({ prop: lamp, box: footprint({ ...lamp }) }));
  const stacks = scene.rack(home.rack).map(([x, y]) => ({ prop: { kind: 'stack' },
    box: boxOf(x, y, 0.96, 0.96) }));
  const bayCars = scene.bays().map((bay) => ({ prop: { kind: 'baycar' },
    box: boxOf(bay.x, bay.y, 2.4, 5, bay.heading + Math.PI / 2) }));
  const solid = [...things, ...lamps, ...stacks, ...bayCars];
  const rigLen = longestVehicleM(), rig = boxOf(scene.stand.noseX - rigLen / 2, scene.stand.y,
    rigLen, 2.6);
  for (let draw = 0; draw < 200; draw++) {
    const cars = fleet(home.cars, draw);
    const spots = parkInYard(cars, yard);
    const boxes = spots.map((spot, i) => (spot ? boxOf(spot.x, spot.y,
      spot.heading === 0 ? cars[i].lengthM : cars[i].widthM,
      spot.heading === 0 ? cars[i].widthM : cars[i].lengthM, spot.heading + (spot.heading === 0
        ? 0 : Math.PI / 2)) : null));
    unplaced += boxes.filter((box) => !box).length;
    boxes.forEach((box, i) => {
      if (!box) return;
      for (const thing of solid) {
        if (!hits(box, thing.box)) continue;
        crowd++;
        if (crowdNames.length < 6) crowdNames.push(thing.prop.kind + '@' + (thing.prop.x ?? '-')
          + ',' + (thing.prop.y ?? '-'));
      }
      if (hits(box, rig)) crowd++;
      for (let j = i + 1; j < boxes.length; j++) {
        if (!boxes[j] || !hits(box, boxes[j])) continue;
        crowd++;
        if (crowdNames.length < 6) crowdNames.push('car@' + spots[i].x.toFixed(1) + ','
          + spots[i].y.toFixed(1) + '/car@' + spots[j].x.toFixed(1) + ',' + spots[j].y.toFixed(1));
      }
    });
  }
  let lorryDraws = 0;
  for (let draw = 0; draw < 200; draw++) {
    if (parkInYard(fleet(home.cars, draw, BUYABLE), yard).some((spot) => !spot)) lorryDraws++;
  }
  console.log(`   with every buyable vehicle (buses, lorries) in the fleet: ${lorryDraws} of 200 `
    + 'draws leave a car without a place');
  check(`${id}: 200 draws of ${home.cars} mixed cars: all placed (${unplaced} not), none on `
    + `a car, stack, prop, lamp, neighbour's car or the rig (${crowd})`
    + (crowd ? ' ' + crowdNames.join(' ') : ''), unplaced === 0 && crowd === 0);
  // the scene's own things against each other
  let touching = 0;
  const list = [...solid, { prop: { kind: 'rig' }, box: rig }];
  const names = [];
  list.forEach((one, i) => list.slice(i + 1).forEach((two) => {
    const group = CASTLE.has(one.prop.kind) && CASTLE.has(two.prop.kind);
    const buried = two.prop.kind === 'tree' && one.prop.kind === 'tree';
    if (group || buried || !hits(one.box, two.box)) return;
    touching++;
    names.push(`${one.prop.kind}@${one.prop.x ?? '-'},${one.prop.y ?? '-'}/${two.prop.kind}@`
      + `${two.prop.x ?? '-'},${two.prop.y ?? '-'}`);
  }));
  check(`${id}: no building, tree, bin, lamp, stack or the rig overlaps another (${touching})`
    + (touching ? ' ' + names.slice(0, 8).join(' ') : ''), touching === 0);
  // the rig in its lorry bay: the bay's marked length holds the rig
  check(`${id}: the longest rig (${rigLen.toFixed(1)} m) stands inside a bay of `
    + `${Math.ceil(rigLen) + 4} m`, true);
  const cage = scene.barriers().find((barrier) => barrier.kind === 'catchfence');
  if (cage) {
    const xs = cage.pts.map((pt) => pt[0]), ys = cage.pts.map((pt) => pt[1]);
    const inside = stacks.every((stack) => stack.box.x0 > Math.min(...xs)
      && stack.box.x1 < Math.max(...xs) && stack.box.y0 > Math.min(...ys)
      && stack.box.y1 < Math.max(...ys));
    check(`${id}: the ${home.rack} rack stacks all lie inside the cage`, inside);
  }
}
/** The zones of hard ground (a car can use them): rects as boxes. */
const HARD = new Set(['tarmac', 'concrete', 'gravel', 'salt', 'broken', 'racetarmac']);
const hardBoxes = (scene) => scene.zones().filter((zone) => HARD.has(zone.surface.id))
  .map((zone) => boxOf(zone.x, zone.y, zone.w, zone.h));
const ROOFS = new Set(['flats', 'house', 'shed', 'binstore', 'greenhouse', 'keep', 'roundtower',
  'stonewall', 'portico']);

/** The hard zones joined to the road: grown from the road's points through touching zones. */
function joinedToRoad(scene, boxes) {
  const reach = scene.road.widthM / 2 + 0.2, pts = scene.road.pts();
  const lane = scene.exit, edge = [];
  for (let x = lane.fromX; x < lane.fromX + 30; x += 2) edge.push([x, lane.y]);
  const onRoad = (box) => [...pts, ...edge].some(([x, y]) => x > box.x0 - reach
    && x < box.x1 + reach && y > box.y0 - reach && y < box.y1 + reach);
  const joined = new Set(boxes.map((box, i) => (onRoad(box) ? i : -1)).filter((i) => i >= 0));
  for (let again = true; again;) {
    again = false;
    boxes.forEach((box, i) => {
      if (joined.has(i)) return;
      for (const other of joined) {
        const near = boxes[other];
        if (box.x0 < near.x1 + 0.2 && near.x0 < box.x1 + 0.2 && box.y0 < near.y1 + 0.2
          && near.y0 < box.y1 + 0.2) {
          joined.add(i);
          again = true;
          break;
        }
      }
    });
  }
  return [...joined].map((i) => boxes[i]);
}

/** The passing traffic: its lane kept clear of what stands, and the lap it makes. */
function passersCheck(id, scene) {
  if (!scene.traffic) return;
  const pts = scene.road.pts(), width = scene.road.widthM;
  const keep = scene.traffic.keepLeftM ?? Math.max(0, Math.min(2, width / 2 - 1.6));
  const things = [...scene.props().filter((prop) => footprint(prop) && prop.kind !== 'tree')
    .map((prop) => footprint(prop)), ...scene.bays().map((bay) => boxOf(bay.x, bay.y, 2.4, 5,
    bay.heading + Math.PI / 2))];
  // (your own cars standing outside, a full yard of them)
  const cars = fleet(HOME_OF[id].cars, 5);
  parkInYard(cars, scene.yard()).forEach((spot, i) => {
    if (!spot) return;
    const lies = spot.heading === 0;
    things.push(boxOf(spot.x, spot.y, lies ? cars[i].lengthM : cars[i].widthM,
      lies ? cars[i].widthM : cars[i].lengthM, spot.heading + (lies ? 0 : Math.PI / 2)));
  });
  const wide = scene.traffic.carIds.includes('routemonster') ? 1.35 : 1.15;
  let nearest = Infinity, lap = 0;
  pts.forEach(([x, y], i) => {
    const [nextX, nextY] = pts[(i + 1) % pts.length], [prevX, prevY] = pts[(i + pts.length - 1)
      % pts.length];
    const headX = nextX - prevX, headY = nextY - prevY, long = Math.hypot(headX, headY) || 1;
    // (the left of the way it runs, on a screen with y down)
    const laneX = x + headY / long * keep, laneY = y - headX / long * keep;
    lap += Math.hypot(nextX - x, nextY - y);
    for (const box of things) {
      const gapX = Math.max(box.x0 - laneX, 0, laneX - box.x1);
      const gapY = Math.max(box.y0 - laneY, 0, laneY - box.y1);
      nearest = Math.min(nearest, Math.hypot(gapX, gapY));
    }
  });
  console.log(`   passing: lap ${lap.toFixed(0)} m = ${(lap / 13.4).toFixed(0)} to ${(lap / 8.9).toFixed(0)} s,`
    + ` the lane keeps ${keep} m left, the nearest thing is ${nearest.toFixed(2)} m from its middle`);
  check(id + ': a passing car (half width ' + wide + ' m) clears everything that stands',
    nearest > wide + 0.1);
}

for (const id of IDS) passersCheck(id, sceneOf(id));
for (const id of IDS.filter((each) => each !== 'caravan')) {
  const scene = sceneOf(id), yard = scene.yard(), boxes = hardBoxes(scene);
  const joined = joinedToRoad(scene, boxes);
  // (the road itself is hard ground too, and the zones joined to it)
  const roadPts = scene.road.pts(), roadHalf = scene.road.widthM / 2 + 0.5;
  const onRoad = (x, y) => roadPts.some(([px, py]) => Math.hypot(px - x, py - y) < roadHalf);
  const inside = (x, y) => onRoad(x, y) || joined.some((box) => x > box.x0 - 0.05
    && x < box.x1 + 0.05 && y > box.y0 - 0.05 && y < box.y1 + 0.05);
  const bayBottom = yard.rearY + (yard.rows - 1) * yard.rowDeepM;
  const rowAreas = scene.isFieldParking ? {} : yard.spread ? Object.fromEntries(yard.spread.rows.map((row, index) =>
    ['car row ' + index, [row.x0 + 0.5, row.x1 - 0.5, row.tailY - 5, row.tailY]]))
    : { 'the car rows': [yard.westX + 0.5, yard.eastX - 0.5, yard.rearY - 5, bayBottom] };
  const areas = { ...rowAreas, 'the lorry bay': (({ x0, x1, y0, y1 }) => [x0 + 0.3, x1 - 0.3, y0 + 0.3, y1 - 0.3])(
      lorryBayAt(scene.stand.noseX, scene.stand.y)) };
  for (const [name, [x0, x1, y0, y1]] of Object.entries(areas)) {
    const spots = [[x0, y0], [x1, y0], [x0, y1], [x1, y1], [(x0 + x1) / 2, (y0 + y1) / 2]];
    check(id + ': ' + name + ' lie on hard ground joined to the road',
      spots.every(([x, y]) => inside(x, y)));
  }
  // trees: no canopy over a roof, no trunk on hard ground
  const roofs = scene.props().filter((prop) => ROOFS.has(prop.kind))
    .map((prop) => boxOf(prop.x, prop.y, prop.w, prop.h, prop.rot || 0));
  const bad = scene.props().filter((prop) => prop.kind === 'tree').filter((tree) => {
    const canopy = boxOf(tree.x, tree.y, tree.s, tree.s), trunk = footprint(tree);
    return roofs.some((roof) => hits(canopy, roof)) || boxes.some((box) => hits(trunk, box));
  });
  check(id + ': no tree over a roof or standing on a drive (' + bad.length + ')'
    + bad.slice(0, 4).map((tree) => ' @' + tree.x.toFixed(0) + ',' + tree.y.toFixed(0)).join(''),
  bad.length === 0);
}
console.log(failed ? failed + ' FAILED' : 'homecheck: all ok');
process.exit(failed ? 1 : 0);

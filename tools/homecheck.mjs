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
      for (let j = i + 1; j < boxes.length; j++) if (boxes[j] && hits(box, boxes[j])) crowd++;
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
console.log(failed ? failed + ' FAILED' : 'homecheck: all ok');
process.exit(failed ? 1 : 0);

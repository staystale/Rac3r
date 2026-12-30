// homeclear.mjs - THE ROOM AT EVERY HOME (?homestreets): each Story home is filled with its full
// number of the largest cars it lets you own and its full rack, then its passing traffic - the
// longest vehicles of its list - drives its roads for SECONDS of game time (the visitors park,
// reverse out, leave). Printed per home: the places left for ordinary cars and stacks, the least
// gap from a visitor's outline to a parked car, a stack, a prop or lamp and a wall or fence, and
// whether your own car's drive-out and the lorry's bay stay clear; at the semi also the visits one
// by one (model, laps of the ring, whether it parked, least gap).
// node tools/homeclear.mjs [ids] [seconds=900]    env: HOMESTREETS=1 (the switch), VISITS=20 (the
// semi's visit table; the rest between visits is cut to 6 s so they come quickly)
for (const [name, value] of Object.entries({ STORYHUB: '1', STORY: '1', HOMEPASS: '1' })) {
  process.env[name] ??= value;
}
const { ROSTER } = await import('../src/cars.ts');
const { CAR_VALUES } = await import('../src/carvalues.ts');
const { HOMES, longestVehicleM } = await import('../src/story/homes.ts');
const { parkInYard } = await import('../src/story/yardpark.ts');
const { sceneOf } = await import('../src/world/levels/homes/scene.ts');
const { lorryBayAt } = await import('../src/world/levels/homes/parts.ts');
const { makeCar, reset, step, PHYSICS_STEP_SECONDS: DT } = await import('../src/vehicle.ts');
const L = await import('../src/lab.ts');
const { createTraffic } = await import('../src/traffic.ts');
const { parkMiller } = await import('../src/core/random.ts');
const { parkStateOf } = await import('../src/ai/driverPark.ts');

const IDS = (process.argv[2] || 'caravan,flat,terrace,semi,detached,mansion,carstle').split(',');
const SECONDS = Number(process.argv[3]) || 900;
const VISITS = Number(process.env.VISITS) || 0;
const HOME_OF = Object.fromEntries(HOMES.map((home) => [home.id, home]));
// the footprints (w x h m) of props that stand on the ground, as homecheck.mjs
const SIZE = { parkedcar: [4.2, 1.8], bin: [0.7, 0.8], sofa: [2, 0.9], trolley: [0.6, 1.1],
  bench: [1.8, 1.9], streetlight: [0.5, 0.5], washline: [null, 0.3] };
const SOLID = new Set(['house', 'flats', 'shed', 'greenhouse', 'binstore', 'static', 'keep',
  'roundtower', 'stonewall', 'pillar', 'portico', 'fountain', 'trampoline', 'bin', 'sofa',
  'bench', 'trolley', 'streetlight', 'parkedcar', 'tree']);
const BUYABLE = ROSTER.filter((row) => CAR_VALUES[row.id]);
// the largest cars a player can own: the longest that stand nose out (a monster truck is a toy)
const LARGEST = BUYABLE.filter((row) => row.len < 5.6 && row.wid < 3).sort((one, two) => two.len
  * two.wid - one.len * one.wid);
const ORDINARY = BUYABLE.filter((row) => row.len < 5.6 && row.wid < 2.2);

/** The box round a w x h rectangle turned by rot at (x, y). */
function boxOf(x, y, w, h, rot = 0) {
  const cos = Math.abs(Math.cos(rot)), sin = Math.abs(Math.sin(rot));
  const halfX = (w * cos + h * sin) / 2, halfY = (w * sin + h * cos) / 2;
  return { x0: x - halfX, x1: x + halfX, y0: y - halfY, y1: y + halfY };
}

/** The footprint box of a prop (null: none). */
function footprint(prop) {
  if (!SOLID.has(prop.kind)) return null;
  if (prop.kind === 'tree') return boxOf(prop.x, prop.y, (prop.s || 4) * 0.5, (prop.s || 4) * 0.5);
  const size = SIZE[prop.kind];
  const w = size ? size[0] ?? prop.w : prop.w ?? prop.s, h = size ? size[1] : prop.h ?? prop.s;
  return w && h ? boxOf(prop.x, prop.y, w, h, prop.rot || 0) : null;
}

/** The distance from a point to a box (0 inside). */
const gapToBox = (x, y, box) => Math.hypot(Math.max(box.x0 - x, 0, x - box.x1),
  Math.max(box.y0 - y, 0, y - box.y1));

/** The distance from a point to a segment. */
function gapToSegment(x, y, [ax, ay], [bx, by]) {
  const dx = bx - ax, dy = by - ay, long = dx * dx + dy * dy || 1;
  const along = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / long));
  return Math.hypot(x - (ax + along * dx), y - (ay + along * dy));
}

/** The points round a car's outline (every 0.4 m), the corners among them. */
function outlineOf(car) {
  const half = (car.spec.len || 4.3) / 2, side = (car.spec.wid || 1.8) / 2;
  const cos = Math.cos(car.heading), sin = Math.sin(car.heading), out = [];
  for (let along = -half; along <= half + 1e-6; along += 0.4) {
    for (const across of [-side, side]) out.push([car.x + along * cos - across * sin,
      car.y + along * sin + across * cos]);
  }
  for (let across = -side; across <= side; across += 0.4) {
    for (const along of [-half, half]) out.push([car.x + along * cos - across * sin,
      car.y + along * sin + across * cos]);
  }
  return out;
}

/** Fills the yard with cars of a pool, the largest first; the boxes and the cars not placed. */
function fillYard(scene, count, pool) {
  const cars = Array.from({ length: count }, (unused, i) => ({ lengthM: pool[i % pool.length].len,
    widthM: pool[i % pool.length].wid, key: 'c' + i, uses: 3, carId: pool[i % pool.length].id }));
  const spots = parkInYard(cars, scene.yard());
  const placed = [];
  spots.forEach((spot, i) => {
    if (!spot) return;
    const lies = spot.heading === 0;
    placed.push({ spot, car: cars[i], box: boxOf(spot.x, spot.y, lies ? cars[i].lengthM
      : cars[i].widthM, lies ? cars[i].widthM : cars[i].lengthM, spot.heading
      + (lies ? 0 : Math.PI / 2)) });
  });
  return { placed, missing: spots.filter((spot) => !spot).length };
}

/** How many more ordinary cars stand in the yard after the full count of the largest. */
function spareCars(scene, home) {
  const big = fillYard(scene, home.cars, LARGEST).placed.length;
  const all = Array.from({ length: home.cars + 40 }, (unused, i) => ({ lengthM: i < big
    ? LARGEST[i % LARGEST.length].len : 4.3, widthM: i < big ? LARGEST[i % LARGEST.length].wid
    : 1.8, key: 'c' + i, uses: 3 }));
  return parkInYard(all, scene.yard()).filter((spot) => spot).length - big;
}

/** What a visitor must keep clear of, by kind: boxes (and segments for walls and fences). */
function obstaclesOf(scene, home, level) {
  const yard = fillYard(scene, home.cars, LARGEST);
  const propBoxes = [...scene.props(), ...scene.lamps()].map((prop) => {
    const box = footprint(prop);
    return box && Object.assign(box, { label: prop.kind + '@' + prop.x.toFixed(1) + ',' + prop.y.toFixed(1) });
  }).filter((box) => box);
  const rigLen = longestVehicleM();
  const kinds = { 'your cars': yard.placed.map((one) => one.box),
    'neighbour cars': scene.bays().filter((bay) => bay.carId).map((bay) => boxOf(bay.x, bay.y, 2.4, 5, bay.heading
      + Math.PI / 2)),
    stacks: scene.rack(home.rack).map(([x, y]) => boxOf(x, y, 0.96, 0.96)),
    'props and lamps': propBoxes,
    'the lorry': [boxOf(scene.stand.noseX - rigLen / 2, scene.stand.y, rigLen, 2.6)] };
  const walls = (level.barriers ?? []).filter((one) => one.pts && one.pts.length > 1);
  return { kinds, walls, yard };
}

/** The props and lamps a visitor's outline has touched (kind and place). */
const touched = new Set();

/** The least gap from a visitor's outline to each kind, updated in place. */
function noteGaps(least, car, obstacles) {
  const outline = outlineOf(car);
  for (const [kind, boxes] of Object.entries(obstacles.kinds)) {
    for (const [x, y] of outline) {
      for (const box of boxes) {
        const gap = gapToBox(x, y, box);
        if (box.label && gap < 0.3) touched.add(box.label);
        least[kind] = Math.min(least[kind], gap);
      }
    }
  }
  for (const wall of obstacles.walls) {
    for (let i = 1; i < wall.pts.length; i++) {
      for (const [x, y] of outline) {
        least['walls and fences'] = Math.min(least['walls and fences'],
          gapToSegment(x, y, wall.pts[i - 1], wall.pts[i]));
      }
    }
  }
}

/** How far a point is beyond the edge of the nearest road (negative: on it), m. */
function beyondRoadM(roads, x, y) {
  let best = Infinity;
  for (const road of roads) {
    for (let i = 1; i < road.pts.length; i++) {
      best = Math.min(best, gapToSegment(x, y, road.pts[i - 1], road.pts[i]) - road.half);
    }
  }
  return best;
}

/** The longest vehicles of a home's list. */
const longestOf = (carIds, count) => [...new Set(carIds)].map((id) => ROSTER.find((row) => row.id
  === id)).filter((row) => row).sort((one, two) => two.len - one.len).slice(0, count)
  .map((row) => row.id);

/**
 * Runs the visitors on the level: the least gaps, the visits. The cars standing outside are real
 * parked cars of the traffic, as at home.
 */
function runTraffic(scene, home, level, obstacles) {
  const learners = level.learners;
  if (!VISITS) learners.carIds = longestOf(scene.traffic.carIds, 3);
  if (VISITS && learners.visitGapS) learners.visitGapS = [4, 8];
  const traffic = createTraffic({ rnd: parkMiller(7919) });
  traffic.reset(null, 0);
  traffic.parkBays(level.bays);
  traffic.parkHome(obstacles.yard.placed.map((one, i) => ({ livery: null, bay: {
    x: one.spot.x, y: one.spot.y, heading: one.spot.heading, len: one.car.lengthM,
    wid: one.car.widthM, kind: 'forward', lot: 'home', carId: one.car.carId || LARGEST[i
      % LARGEST.length].id } })));
  traffic.startRoam(level);
  const world = traffic.roamWorld();
  const player = makeCar('hatch-fwd');
  player.spec = { ...player.spec, id: 'player' };
  reset(player, scene.stand.noseX - 3, scene.stand.y, 0);
  const view = scene.view, zoom = Math.min(844 / view.wantW, 390 / view.wantH);
  const halfW = 422 / zoom + 3, halfH = 195 / zoom + 3;
  const visible = (x, y) => Math.abs(x - view.x) < halfW && Math.abs(y - view.y) < halfH;
  const least = Object.fromEntries([...Object.keys(obstacles.kinds), 'walls and fences']
    .map((kind) => [kind, Infinity]));
  const visits = [], live = new Map();
  const roads = [{ pts: [...scene.road.pts(), scene.road.pts()[0]], half: scene.road.widthM / 2 },
    ...level.lanes.map((lane) => ({ pts: lane.pts, half: lane.width / 2 }))];
  // (a car of your own home must never roam, and two of your cars never stand under 2 m apart)
  const ownBodies = traffic.parked.filter((entry) => entry.isHome).map((entry) => entry.car);
  const failures = new Set();
  let ownRoadM = Infinity, steps = 0, contacts = 0, offRoadM = -Infinity, islandSteps = 0;
  for (let time = 0; time < SECONDS * (VISITS ? 4 : 1) && visits.length < (VISITS || 1e9);
    time += DT, steps++) {
    traffic.step(DT, { player, others: [], visible, held: false });
    step(player, { steer: 0, throttle: 0, brake: 1, handbrake: 1, reverse: 0 }, DT);
    if (steps % 12) continue;
    for (const roam of world.cars) {
      if (ownBodies.includes(roam.car)) failures.add('a car of your own home roams');
      if (roam.isCop) continue;
      noteGaps(least, roam.car, obstacles);
      const phase = parkStateOf(roam.host).phase;
      if (phase === 'ring') {
        offRoadM = Math.max(offRoadM, beyondRoadM(roads, roam.car.x, roam.car.y));
      }
      if (scene.id === 'semi' && Math.abs(roam.car.x) < 20 && Math.abs(roam.car.y) < 12) {
        islandSteps++;
      }
      ownRoadM = Math.min(ownRoadM, Math.hypot(roam.car.x - player.x, roam.car.y - player.y));
      trackVisit(live, visits, roam, visible, scene, least, obstacles);
    }
    ownBodies.forEach((one, i) => ownBodies.slice(i + 1).forEach((two) => {
      if (Math.hypot(one.x - two.x, one.y - two.y) < 2) failures.add('two of your cars under 2 m apart');
    }));
    for (const [roam, record] of [...live]) {
      if (!world.cars.includes(roam)) {
        visits.push(record);
        live.delete(roam);
      }
    }
  }
  return { failures: [...failures], least, visits, offRoadM, islandSteps, ownRoadM, fresh: world.stats.fresh,
    parks: world.stats.parkLegs,
    putBacks: world.stats.stuckPutBacks, contacts };
}

/** One visitor's record while it is in view and until it is made over. */
function trackVisit(live, visits, roam, visible, scene, least, obstacles) {
  const ring = scene.road.pts();
  const middleX = ring.reduce((sum, pt) => sum + pt[0], 0) / ring.length;
  const middleY = ring.reduce((sum, pt) => sum + pt[1], 0) / ring.length;
  let record = live.get(roam);
  if (!record) {
    record = { model: roam.car.spec.id, turned: 0, last: null, parked: false, least: Infinity };
    live.set(roam, record);
  }
  const angle = Math.atan2(roam.car.y - middleY, roam.car.x - middleX);
  if (record.last !== null && Math.hypot(roam.car.x - middleX, roam.car.y - middleY) < 40) {
    let delta = angle - record.last;
    if (delta > Math.PI) delta -= 2 * Math.PI;
    if (delta < -Math.PI) delta += 2 * Math.PI;
    record.turned += delta;
  }
  record.last = angle;
  if (parkStateOf(roam.host).phase === 'stand') record.parked = true;
  const own = { 'your cars': Infinity };
  for (const [x, y] of outlineOf(roam.car)) {
    for (const box of obstacles.kinds['your cars']) own['your cars'] = Math.min(own['your cars'],
      gapToBox(x, y, box));
  }
  record.least = Math.min(record.least, own['your cars'], least['neighbour cars'] ?? Infinity);
  record.inView = visible(roam.car.x, roam.car.y);
}

/** The least gap from the lorry's bay to anything else that stands (your cars, stacks, props). */
function lorryGap(scene, home) {
  const level = { barriers: [] };
  const { kinds } = obstaclesOf(scene, home, level);
  const rig = kinds['the lorry'][0];
  let least = Infinity;
  for (const [kind, boxes] of Object.entries(kinds)) {
    if (kind === 'the lorry') continue;
    for (const box of boxes) {
      const gapX = Math.max(box.x0 - rig.x1, rig.x0 - box.x1, 0);
      const gapY = Math.max(box.y0 - rig.y1, rig.y0 - box.y1, 0);
      least = Math.min(least, Math.hypot(gapX, gapY));
    }
  }
  return +least.toFixed(2);
}

/**
 * The car at home is the live car: reset into its place it is pushed out of any solid the level
 * holds there (a hoarding block, a bin, a wall). So at the fewest and at the full number of cars
 * every place must be clear of every solid; the ones that are not are returned.
 */
function placesInSolids(scene, home, level) {
  const found = new Set();
  const solids = (level.solids || []).map((solid) => ({ solid, box: boxOf(solid.x, solid.y,
    solid.w, solid.h, solid.rot || 0) }));
  for (const count of [1, home.cars]) {
    for (const one of fillYard(scene, count, LARGEST).placed) {
      for (const { solid, box } of solids) {
        const overlaps = one.box.x0 + 0.06 < box.x1 && box.x0 + 0.06 < one.box.x1
          && one.box.y0 + 0.06 < box.y1 && box.y0 + 0.06 < one.box.y1;
        if (overlaps) found.add(`${solid.kind}@${solid.x.toFixed(1)},${solid.y.toFixed(1)}`);
      }
    }
  }
  return [...found];
}

const rows = [];
for (const id of IDS) {
  const scene = sceneOf(id), home = HOME_OF[id] ?? { id, cars: 100, rack: 150 };
  const filled = fillYard(scene, home.cars, LARGEST);
  const rack = scene.rack(home.rack);
  const rackMore = scene.rack(home.rack + 30).length - rack.length;
  const row = { id, lorryBayGapM: lorryGap(scene, home), cars: home.cars,
    placed: filled.placed.length, spareOrdinaryCars: spareCars(
    scene, home), rack: home.rack, stacksPlaced: rack.length, spareStacks: rackMore,
  ordinarySizes: ORDINARY.length };
  let stuck = [];
  try {
    L.setLevel(scene.levelId);
    stuck = placesInSolids(scene, home, L.LEVEL);
  } catch (err) {
    row.levelNotBuilt = String(err).slice(0, 80);
  }
  if (stuck.length) {
    row.FAILED = [...(row.FAILED || []), 'a car at home stands in a solid: ' + stuck.join(' ')];
    process.exitCode = 1;
  }
  if (scene.traffic) {
    const level = L.LEVEL;
    const obstacles = obstaclesOf(scene, home, level);
    const ran = runTraffic(scene, home, level, obstacles);
    if (ran.failures.length) {
      row.FAILED = [...(row.FAILED || []), ...ran.failures];
      process.exitCode = 1;
    }
    row.propsTouched = [...touched];
    touched.clear();
    Object.assign(row, { gaps: Object.fromEntries(Object.entries(ran.least).map(([key, value]) =>
      [key, value === Infinity ? 'never near' : +value.toFixed(2)])), roamed: ran.fresh,
    parksDone: ran.parks, putBacks: ran.putBacks,
    mostOffRoadWhileDrivingM: +ran.offRoadM.toFixed(2), samplesOnTheIsland: ran.islandSteps,
    visitorToYourCarM: +ran.ownRoadM.toFixed(1) });
    if (VISITS && id === 'semi') row.visits = ran.visits.map((visit, i) => `${i + 1} ${visit.model}`
      + ` laps ${(Math.abs(visit.turned) / (2 * Math.PI)).toFixed(2)}`
      + `${visit.parked ? ' parked' : ''} least ${visit.least.toFixed(2)} m`);
  } else row.traffic = 'none';
  rows.push(row);
  console.log(JSON.stringify(row, null, 1));
}
process.exit(process.exitCode || 0);

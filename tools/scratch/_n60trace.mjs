// _n60trace.mjs - one semi visitor traced (?homestreets): every INTERVAL s of game time the roaming
// cars' model, place, speed, phase, hold and rest; and the road graph's size by road.
// HOMESTREETS=1 node tools/scratch/_n60trace.mjs [seconds 300] [interval 5]
for (const [name, value] of Object.entries({ STORYHUB: '1', STORY: '1', HOMEPASS: '1' })) {
  process.env[name] ??= value;
}
const { makeCar, reset, step, PHYSICS_STEP_SECONDS: DT } = await import('../../src/vehicle.ts');
const L = await import('../../src/lab.ts');
const { createTraffic } = await import('../../src/traffic.ts');
const { parkMiller } = await import('../../src/core/random.ts');
const { parkStateOf } = await import('../../src/ai/driverPark.ts');
const { sceneOf } = await import('../../src/world/levels/homes/scene.ts');
const SECONDS = Number(process.argv[2]) || 300, EVERY = Number(process.argv[3]) || 5;
const scene = sceneOf(process.env.HOME_ID || 'semi');
L.setLevel(scene.levelId);
const level = L.LEVEL;
// VARIANT=lot: the visitor's bay is a lot of its own; VISITX=m moves it along the drive
const visitor = level.bays.find((bay) => !bay.carId && !bay.reserved);
if (visitor && process.env.VARIANT === 'lot') visitor.lot = 'visit';
if (visitor && process.env.VISITX) visitor.x = Number(process.env.VISITX);
// BAYSPEC=x,y,heading[,kind]: the visitor's bay put there, the other visitor bays taken away
if (visitor && process.env.BAYSPEC) {
  const [bayX, bayY, bayHeading, bayKind, bayFlow] = process.env.BAYSPEC.split(',');
  Object.assign(visitor, { x: Number(bayX), y: Number(bayY), heading: Number(bayHeading), lot: 'visit',
    kind: bayKind || 'forward', ...(bayFlow ? { flowRad: Number(bayFlow) } : {}) });
  level.bays.splice(0, level.bays.length, ...level.bays.filter((bay) => bay.carId || bay.reserved || bay === visitor));
}
if (process.env.GAP) level.learners.visitGapS = process.env.GAP.split(',').map(Number);
const traffic = createTraffic({ rnd: parkMiller(7919) });
traffic.reset(null, 0);
traffic.parkBays(level.bays);
traffic.startRoam(level);
const world = traffic.roamWorld();
const byRoad = {};
world.graph.nodes.forEach((node) => { byRoad[node.road] = (byRoad[node.road] || 0) + 1; });
console.log('graph nodes by road', JSON.stringify(byRoad), 'roads', world.graph.roads.length);
const view = scene.view, zoom = Math.min(844 / view.wantW, 390 / view.wantH);
const halfW = 422 / zoom + 3, halfH = 195 / zoom + 3;
const visible = (x, y) => Math.abs(x - view.x) < halfW && Math.abs(y - view.y) < halfH;
const player = makeCar('hatch-fwd');
reset(player, scene.stand.noseX - 3, scene.stand.y, 0);
/** m a point lies beyond the edge of the nearest road (negative: on it). */
function beyondRoadM(x, y) {
  const roads = [{ pts: [...scene.road.pts(), scene.road.pts()[0]], half: scene.road.widthM / 2 },
    ...level.lanes.map((lane) => ({ pts: lane.pts, half: lane.width / 2 }))];
  let best = Infinity;
  for (const road of roads) {
    for (let i = 1; i < road.pts.length; i++) {
      const [ax, ay] = road.pts[i - 1], [bx, by] = road.pts[i];
      const dx = bx - ax, dy = by - ay, long = dx * dx + dy * dy || 1;
      const along = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / long));
      best = Math.min(best, Math.hypot(x - ax - along * dx, y - ay - along * dy) - road.half);
    }
  }
  return best;
}
let next = 0, steps = 0, worst = -9, worstAt = '', islandSamples = 0, worstLeaving = -9;
for (let time = 0; time < SECONDS; time += DT, steps++) {
  traffic.step(DT, { player, others: [], visible, held: false });
  step(player, { steer: 0, throttle: 0, brake: 1, handbrake: 1, reverse: 0 }, DT);
  if (steps % 12 === 0) {
    for (const roam of world.cars) {
      const phase = parkStateOf(roam.host).phase;
      if (Math.abs(roam.car.x) < 21 && Math.abs(roam.car.y) < 13) islandSamples++;
      if (phase !== 'ring') {
        if (phase !== 'stand') {
          worstLeaving = Math.max(worstLeaving, beyondRoadM(roam.car.x, roam.car.y));
        }
        continue;
      }
      const beyond = beyondRoadM(roam.car.x, roam.car.y);
      if (beyond > worst) {
        worst = beyond;
        worstAt = `${time.toFixed(0)}s ${roam.car.x.toFixed(1)},${roam.car.y.toFixed(1)}`;
      }
    }
  }
  if (time >= next) {
    next += EVERY;
    console.log(time.toFixed(0).padStart(4), world.cars.map((roam) => [roam.car.spec.id,
      roam.car.x.toFixed(0), roam.car.y.toFixed(0), Math.hypot(roam.car.vx, roam.car.vy).toFixed(1),
      parkStateOf(roam.host).phase + (roam.isLeaving ? '-leaving' : ''), roam.holding ? 'H' + roam.holdS.toFixed(0) : '',
      roam.parkedAt ? 'P' : '', visible(roam.car.x, roam.car.y) ? 'in' : 'out',
      Math.max(0, roam.restUntil - world.clock).toFixed(0), roam.route ? roam.route.n - roam.at
        : '-'].join(' ')).join(' | '));
  }
}
console.log('most beyond the road edge while driving', worst.toFixed(2), 'm at', worstAt);
console.log('samples on the island', islandSamples, 'most beyond the road edge parking or leaving',
  worstLeaving.toFixed(2), 'm');
console.log('fresh', world.stats.fresh, 'legs', world.stats.legs, 'parkLegs', world.stats.parkLegs,
  'noBay', world.stats.noBay, 'putBacks', world.stats.stuckPutBacks);
process.exit(0);

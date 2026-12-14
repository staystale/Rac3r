// _parkedhw.mjs - ?parkedsys on the endless road (docs/specs/parked-vehicles.md), headless as
// tools/scratch/_parkedpolice.mjs (you carried along the left lane at SPEED km/h, the traffic and
// the heats stepped as the game does). Per run: the FUEL stops (how many pulled in, stood, left;
// seconds at the pump: from standing still to its stop.out, then to the lane), the BREAKDOWNS
// (stopped, engine off, hazards on), the WAITING POLICE (engine off), WRECKS (engine off), and
// any car with its engine off that moves faster than 1 m/s (none may). Same dice on and off.
// [KM=6] [SEEDS=4242,7] [ROADS=motorway] [SCENERIES=countryside] [SPEED=100] [PARKEDSYS=1]
//   node tools/scratch/_parkedhw.mjs
process.env.POLICE = '1';
const { makeCar, reset, PHYSICS_STEP_SECONDS: DT } = await import('../../src/vehicle.ts');
const L = await import('../../src/lab.ts');
const hw = await import('../../src/highway.ts');
const { createTraffic } = await import('../../src/traffic.ts');
const { createHeat, stepHeats } = await import('../../src/ai/policeHeat.ts');
const { carContacts } = await import('../../src/contact.ts');
const { hit } = await import('../../src/damage.ts');
const KM = +(process.env.KM || 8);
const SEEDS = (process.env.SEEDS || '4242,7').split(',').map(Number);
const ROADS = (process.env.ROADS || 'motorway,dual').split(',');
const SCENERIES = (process.env.SCENERIES || 'countryside,canyon').split(',');
// m: within this of you a waiting car is "being passed" (its closest is read); the sight the wake
// is measured from
const PASS_M = 60, SIGHT_M = 200;
hw.addHighwayLevel();
L.setLevel('highway');
const level = L.LEVEL;

/** A seeded random source (the traffic's dice the same each run). */
function mulberry(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let mix = Math.imul(state ^ (state >>> 15), 1 | state);
    mix = (mix + Math.imul(mix ^ (mix >>> 7), 61 | mix)) ^ mix;
    return ((mix ^ (mix >>> 14)) >>> 0) / 4294967296;
  };
}

/** A fresh road and traffic, you at the spawn. */
function newWorld(road, scenery, seed) {
  // (the game's other dice - the cones, the AI - seeded too: a run repeats)
  Math.random = mulberry(seed + 1);
  level.seed = seed;
  level.roadType = null;
  hw.setHighwayPreset(level, road, scenery);
  hw.resetHighway(level);
  const traffic = createTraffic({ rnd: mulberry(seed) });
  traffic.reset(level, 0.6);
  const you = makeCar('hatch-rwd');
  reset(you, level.spawn.x, level.spawn.y, level.spawn.heading);
  const world = { traffic, you, time: 0, carry: 0, orders: traffic.police(), heat: createHeat() };
  world.orders.heats.set(you, world.heat);
  return world;
}

/** You carried along the left lane at world.carry m/s. */
function carryYou(world) {
  const { you } = world, here = level._hw.q;
  if (!here) return;
  const pose = hw.roadPose(level, here.s + world.carry * DT, level._hw.geo.centres[+(process.env.LANE ?? 0)]);
  Object.assign(you, { x: pose.x, y: pose.y, heading: pose.h, yawRate: 0,
    vx: Math.cos(pose.h) * world.carry, vy: Math.sin(pose.h) * world.carry });
}

/** One physics step of the world, as the game's (you carried). */
function stepWorld(world) {
  const { you, traffic } = world;
  carryYou(world);
  hw.stepHighway(level, you);
  const cam = hw.speedCamera(level, you);
  // (no screen test given: the traffic's own - the road from 90 m behind you to 270 m ahead)
  traffic.step(DT, { player: you, others: [] });
  const all = [you, ...traffic.cars], startVel = all.map((car) => [car.vx, car.vy]);
  carContacts(all);
  all.forEach((car, i) => hit(car, startVel[i][0], startVel[i][1]));
  const drivers = [{ car: you, frame: level._hw.q, isYou: true, camera: !!cam, kind: 'you',
    touched: false }, ...traffic.list.filter((slot) => !slot.parked && !slot.police).map((slot) =>
    ({ car: slot.car, frame: slot, isYou: false, camera: false, kind: 'traffic', owner: slot,
      touched: false }))];
  stepHeats(world.orders, drivers, { dt: DT, level, slots: traffic.list, cars: traffic.cars });
  world.time += DT;
}


const SPEED = +(process.env.SPEED || 100);
const mean = (list) => list.length ? (list.reduce((sum, val) => sum + val, 0) / list.length).toFixed(1) : '-';

function run(road, scenery, seed) {
  const world = newWorld(road, scenery, seed);
  world.carry = SPEED / 3.6;
  world.heat.stars = 0;
  const pumps = new Map(), breaks = new Set(), polices = new Set(), wrecks = new Set();
  let movedOff = 0, brokeOff = 0, brokeHaz = 0, policeOff = 0, wreckOff = 0;
  while ((level._hw.driven || 0) < KM * 1000 && world.time < (+process.env.TIMECAP || KM * 60)) {
    world.heat.stars = 0;
    stepWorld(world);
    for (const slot of world.traffic.list) {
      if (slot.parked) continue;
      const car = slot.car, stop = slot.broke;
      if (car.engineOff && Math.hypot(car.vx, car.vy) > 1 && !slot.wreck) movedOff++;
      if (stop && stop.at != null) {
        const rec = pumps.get(slot) || { wait: stop.wait, stood: null, left: null, off: false, back: null, in: world.time };
        if (stop.stopped && rec.stood == null) rec.stood = world.time;
        if (stop.stopped && car.engineOff) rec.off = true;
        if (stop.out && rec.left == null) rec.left = world.time;
        pumps.set(slot, rec);
      } else if (pumps.has(slot) && !slot.broke) {
        const rec = pumps.get(slot);
        if (rec.back == null) rec.back = world.time;
      }
      if (stop && stop.at == null && stop.stopped && !breaks.has(slot)) {
        breaks.add(slot);
        if (car.engineOff) brokeOff++;
        if (car.hazard) brokeHaz++;
      }
      if (slot.police?.mode === 'wait' && !polices.has(slot)) {
        polices.add(slot);
        if (car.engineOff) policeOff++;
      }
      if (slot.wreck && !wrecks.has(slot)) {
        wrecks.add(slot);
        if (car.engineOff) wreckOff++;
      }
    }
  }
  const stands = [], outs = [], excess = [];
  let pulled = 0, left = 0, off = 0;
  for (const rec of pumps.values()) {
    pulled++;
    if (rec.stood != null) stands.push(rec.stood);
    if (rec.off) off++;
    if (rec.left != null) {
      left++;
      outs.push(rec.left - rec.stood);
      excess.push(rec.left - rec.stood - rec.wait);
    }
  }
  const total = [...pumps.values()].filter((rec) => rec.back != null && rec.stood != null)
    .map((rec) => rec.back - rec.stood);
  return `${road}/${scenery}/${seed}: FUEL pulled ${pulled} stood ${stands.length} left ${left}`
    + ` engine-off at pump ${off}; stood-to-out mean ${mean(outs)} s (over its drawn wait: ${mean(excess)} s); stood-to-lane mean ${mean(total)} s`
    + ` | BREAKDOWN ${breaks.size} engineOff ${brokeOff} hazards ${brokeHaz}`
    + ` | POLICE waiting ${polices.size} engineOff ${policeOff}`
    + ` | WRECK ${wrecks.size} engineOff ${wreckOff} | off-and-moving steps ${movedOff}`;
}
for (const road of ROADS) for (const scenery of SCENERIES) for (const seed of SEEDS)
  console.log(run(road, scenery, seed));

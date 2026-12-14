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


const SPEED = +(process.env.SPEED || 95);
const { FIX } = await import('../../src/core/fixes.ts');
// _parkedwake.mjs: a waiting police car met on the road; when you are within SIGHT_M of it your
// heat is set to one star (none owed), you carry on at SPEED past it: the seconds from you drawing
// level to its mode turning 'chase', its engine state on the way. ON and OFF in one process.
function run(road, scenery, seed, flag) {
  FIX.parkedsys = flag;
  const world = newWorld(road, scenery, seed);
  world.carry = SPEED / 3.6;
  let target = null, passT = null, started = null, offAtPass = null;
  const trace = [];
  while ((level._hw.driven || 0) < KM * 1000 && world.time < KM * 60) {
    if (!target) world.heat.stars = 0;
    else { world.heat.stars = world.heat.sent = 1; world.heat.escapeT = 0; world.orders.owed = 0; }
    stepWorld(world);
    const youS = level._hw.q.s;
    if (!target) {
      for (const sl of world.traffic.list) if (!sl.parked && sl.police?.mode === 'wait' && !sl._seenW) { sl._seenW = 1; console.log('  waiting seen: dir', sl.dir, 's-youS', (sl.s - youS).toFixed(0), 'at', world.time.toFixed(0)); }
      target = world.traffic.list.find((slot) => !slot.parked && slot.police?.mode === 'wait'
        && (slot.dir ?? 1) > 0 && slot.s > youS && slot.s - youS < SIGHT_M) || null;
      if (target) started = world.time;
      continue;
    }
    if (passT == null && youS >= target.s - 4) { passT = world.time; offAtPass = !!target.car.engineOff; }
    const eng = target.car.engineOff ? 'off' : 'on';
    if (!trace.length || trace.at(-1)[1] !== eng + '/' + target.police.mode)
      trace.push([(world.time - (passT ?? world.time)).toFixed(2), eng + '/' + target.police.mode]);
    if (target.police.mode === 'chase') break;
  }
  return target ? `seed ${seed} flag ${flag}: met at ${started.toFixed(1)} s; passed at ${passT?.toFixed(1)}`
    + ` s (engine off then: ${offAtPass}); timeline (s from passing: engine/mode) `
    + trace.map((row) => row.join(' ')).join(' > ') : `seed ${seed} flag ${flag}: no waiting car met`;
}
for (const seed of SEEDS) for (const flag of [false, true])
  console.log(run(ROADS[0], SCENERIES[0], seed, flag));

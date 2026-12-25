// _police.mjs - POLICE ON THE HIGHWAYS (?police=1: ai/trafficPolice.ts, ai/policeHeat.ts), headless:
// the endless road with traffic, you driven by the autopilot (held to a speed) or carried along a
// lane, the traffic, the contacts and the heat stepped as the game does (game/police.ts).
//   survey    every road type, both sceneries: KM km at 95 km/h (legal) - police cars met (within
//             150 m) waiting / cruising each way, km a police car; stars earned (none expected)
//   scenarios (motorway): a speed camera at 140 km/h; speeding past a police car (130 / 175 km/h);
//             an unsignalled lane change beside one and a signalled one; flashing the lights by
//             one; chasers per star (1-3, 30 s each); BUSTED when you stop with 2 stars; an escape
//             (you at 260 km/h); a chaser wrecked.
//   mirror    (?keepright, round 2) GETAWAY STOCKHOLM driven left-hand then right-hand on the same
//             dice (MIRROR_S s, you on the racing driver at KMH): every second you and the traffic
//             recorded (you carried along the offside lane); how long the right-hand run stays the
//             left's exact mirror image (x -> -x),
//             and over the whole run which side of the road our way's traffic keeps to, world side
//             and road side; MIRROR_RIVALS racers (3) reading by the road as the game's
//             (STOCKHOLM=1)
// [PART=survey|scenarios|all|mirror] [KM=6] [SEEDS=4242,7] node tools/scratch/_police.mjs
process.env.POLICE = '1';
const { makeCar, reset, step, PHYSICS_STEP_SECONDS: DT } = await import('../../src/vehicle.ts');
const L = await import('../../src/lab.ts');
const hw = await import('../../src/highway.ts');
const { createAIDriver } = await import('../../src/ai/circuit.ts');
const { aiTraits } = await import('../../src/ai/traits.ts');
const { clampWorld } = await import('../../src/world/crossings.ts');
const { createTraffic } = await import('../../src/traffic.ts');
const { hwFrames: hwFramesOf } = await import('../../src/highwayrace.ts');
const { createHeat, stepHeats, boxGap, heatOf } = await import('../../src/ai/policeHeat.ts');
const { makeSpeeder } = await import('../../src/ai/trafficSpeeder.ts');
const { makePolice } = await import('../../src/ai/trafficPolice.ts');
const { carContacts } = await import('../../src/contact.ts');
const { hit, damageInit } = await import('../../src/damage.ts');
const PART = process.env.PART || 'all', KM = +(process.env.KM || 6);
const SEEDS = (process.env.SEEDS || '4242,7').split(',').map(Number);
hw.addHighwayLevel();
L.setLevel('highway');
const level = L.LEVEL;

/** A fresh road and traffic, you at the spawn. */
function newWorld(road, scenery, seed, density = 0.6, rightHand = undefined) {
  level.seed = seed;
  level.roadType = null;
  hw.setHighwayPreset(level, road, scenery);
  // (the mirror test: the same road left- or right-hand - its config's rightHand; GETAWAY
  // STOCKHOLM's own is right-hand)
  if (rightHand !== undefined) level._cfg = { ...level._cfg, rightHand };
  hw.resetHighway(level);
  const traffic = createTraffic({ rnd: mulberry(seed) });
  traffic.reset(level, density);
  const you = makeCar('hatch-rwd');
  reset(you, level.spawn.x, level.spawn.y, level.spawn.heading);
  // (you: the racing driver at the wheel, as the game's ?autopilot=1 - game/order.ts armStart)
  const world = { traffic, you, heat: null, sub: level.subtrack,
    driver: createAIDriver(level, aiTraits(4, 0, 1)),
    time: 0, want: 95 / 3.6, carry: 0, input: null, lane: null, results: [] };
  world.orders = traffic.police();
  world.heat = createHeat();
  world.orders.heats.set(you, world.heat);
  world.rivals = [];
  world.busts = [];
  return world;
}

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

/** One physics step of the world, as the game's. */
function stepWorld(world) {
  const { you, traffic } = world;
  if (world.carry > 0) carryYou(world);
  else {
    const speed = Math.hypot(you.vx, you.vy);
    const input = world.input ? world.input(world) : { ...world.driver.drive(you, DT,
      { cars: traffic.cars, vMax: Math.max(1, world.want), lap: 1, laps: 99 }) };
    if (!world.input) {
      if (speed > world.want) input.throttle = 0;
      if (speed > world.want + 2) input.brake = Math.max(input.brake, 0.4);
      if (world.want < 0.5) Object.assign(input, { throttle: 0, brake: 1 });
    }
    const v0x = you.vx, v0y = you.vy;
    clampWorld(you, DT);
    hit(you, v0x, v0y);
    L.applyGround(you, DT);
    step(you, input, DT);
  }
  // (world.byRoad: every car's road frame each step, as the game's - highwayrace.ts hwFrames)
  if (world.byRoad) hwFramesOf(level, [you, ...world.rivals.map((rival) => rival.car),
    ...traffic.cars]);
  for (const rival of world.rivals) stepRival(world, rival);
  hw.stepHighway(level, you);
  const cam = hw.speedCamera(level, you);
  traffic.step(DT, { player: you, others: world.rivals.map((rival) => rival.car),
    visible: world.vis });
  const all = [you, ...world.rivals.map((rival) => rival.car), ...traffic.cars];
  const startVel = all.map((car) => [car.vx, car.vy]);
  carContacts(all);
  const touched = new Set(all.filter((car, i) => car._hitKind === 'car' && Math.hypot(car.vx
    - startVel[i][0], car.vy - startVel[i][1]) > 1.5));
  all.forEach((car, i) => hit(car, startVel[i][0], startVel[i][1]));
  const events = stepHeats(world.orders, driversOf(world, cam, touched), { dt: DT, level,
    slots: traffic.list, cars: traffic.cars });
  world.time += DT;
  if (cam) world.results.push(`camera at ${(cam.kmh)} km/h, t ${world.time.toFixed(1)} s`);
  let result = null;
  for (const { driver, result: what } of events) {
    if (!driver.isYou) {
      noteOther(world, driver, what);
      continue;
    }
    result = what;
    if (what === 'busted') {
      world.busted = world.time;
      traffic.clearPolice(you);
      world.heat.stars = 0;
    }
    if (what === 'escaped') world.escaped = world.time;
  }
  return result;
}

/** Every driver, as game/police.ts collectDrivers: you, the rivals, the traffic but the police. */
function driversOf(world, cam, touched) {
  const { you, traffic } = world;
  const drivers = [{ car: you, frame: level._hw.q, isYou: true, camera: !!cam, kind: 'you' },
    ...world.rivals.map((rival) => ({ car: rival.car, frame: rival.frame, isYou: false,
      camera: false, kind: 'ai', owner: rival })),
    ...traffic.list.filter((slot) => !slot.parked && !slot.police).map((slot) => ({
      car: slot.car, frame: slot, isYou: false, camera: false, kind: 'traffic', owner: slot }))];
  for (const driver of drivers) driver.touched = touched.has(driver.car);
  return drivers;
}

/** Another driver's escape or bust: a traffic one put away, a rival held (as the game's). */
function noteOther(world, driver, what) {
  world.busts.push({ kind: driver.kind + ' ' + what, at: world.time, car: driver.car });
  if (what !== 'busted') return;
  if (driver.kind === 'traffic') world.traffic.putAway(driver.car);
  else driver.owner.heldT = 6;
}

/** A racing AI rival, stepped as you are (held after a bust: on the brakes). */
function stepRival(world, rival) {
  const car = rival.car;
  // (world.byRoad: read by the road, as the game's racers - game/ai.ts roadCtx)
  const geo = level._hw.geo, road = world.byRoad ? { road: { middleOff: geo.median == null
    && geo.oncoming.length ? geo.oppL : null, hand: level._hw.hand ?? 1 } } : {};
  const input = { ...rival.driver.drive(car, DT, { cars: [world.you, ...world.traffic.cars],
    vMax: Math.max(1, rival.want), lap: 1, laps: 99, ...road }) };
  if (Math.hypot(car.vx, car.vy) > rival.want) input.throttle = 0;
  if (rival.heldT > 0 || rival.want < 0.5) Object.assign(input, { throttle: 0, brake: 1 });
  rival.heldT = Math.max(0, (rival.heldT || 0) - DT);
  const v0x = car.vx, v0y = car.vy;
  clampWorld(car, DT);
  hit(car, v0x, v0y);
  L.applyGround(car, DT);
  step(car, input, DT);
  rival.frame = hw.roadFrame(level, car.x, car.y, rival.frame ? rival.frame.s : null);
  car._hwS = rival.frame ? rival.frame.s : car._hwS;
}

/** A rival ahead m ahead of you in a lane, at kmh and driven at wantKmh. */
function addRival(world, ahead, laneIdx, kmh, wantKmh) {
  const here = level._hw.q, lanes = level._hw.geo.own;
  const pose = hw.roadPose(level, here.s + ahead, lanes[laneIdx]);
  const car = makeCar('saloon-rwd');
  reset(car, pose.x, pose.y, pose.h);
  car.vx = Math.cos(pose.h) * kmh / 3.6;
  car.vy = Math.sin(pose.h) * kmh / 3.6;
  const rival = { car, driver: createAIDriver(level, aiTraits(4, 0, 1, 99)), want: wantKmh / 3.6,
    heldT: 0, frame: hw.roadFrame(level, pose.x, pose.y, here.s + ahead) };
  world.rivals.push(rival);
  return rival;
}

/** You carried along your lane at world.carry m/s (faster than any car could be driven here). */
function carryYou(world) {
  const { you } = world, here = level._hw.q;
  if (!here) return;
  const off = world.carryOff ?? level._hw.geo.centres[0];
  const pose = hw.roadPose(level, here.s + world.carry * DT, off);
  you.x = pose.x;
  you.y = pose.y;
  you.heading = pose.h;
  you.vx = Math.cos(pose.h) * world.carry;
  you.vy = Math.sin(pose.h) * world.carry;
  you.yawRate = 0;
}

const policeSlots = (world) => world.traffic.list.filter((slot) => !slot.parked && slot.police);
const chasers = (world) => policeSlots(world).filter((slot) => slot.police.mode === 'chase');
const near = (world, car, metres) => Math.hypot(car.x - world.you.x, car.y - world.you.y) < metres;
const run = (world, seconds, each) => {
  for (let time = 0; time < seconds; time += DT) {
    const result = stepWorld(world);
    if (each && each(world, result) === false) return;
  }
};

/** The survey: police met on each road. */
function survey() {
  // [KMH=95] [SCENERIES=countryside,canyon] [ROADS=motorway,...]: over 70 mph the police are due
  const kmh = +(process.env.KMH || 95);
  console.log(`SURVEY: ${KM} km at ${kmh} km/h${kmh > 112 ? ' (speeding: police due)' : ' (legal)'}`
    + `, traffic 0.6`);
  for (const scenery of (process.env.SCENERIES || 'countryside,canyon').split(','))
    for (const road of (process.env.ROADS || 'motorway,interstate,dual,walled,twisty').split(','))
      for (const seed of SEEDS) {
        const world = newWorld(road, scenery, seed);
        world.want = kmh / 3.6;
        const met = new Map(), starsAt = [];
        let lastStars = 0;
        while ((level._hw.driven || 0) < KM * 1000 && world.time < KM * 120) {
          stepWorld(world);
          for (const slot of policeSlots(world))
            if (!met.has(slot.car) && near(world, slot.car, 150))
              met.set(slot.car, `${slot.police.mode}${(slot.dir ?? 1) < 0 ? '-oncoming' : ''}`
                + `${slot.police.mode === 'wait' ? '@' + waitWhere(slot) : ''}`);
          if (world.heat.stars !== lastStars) {
            starsAt.push(`${world.heat.stars}* at ${world.time.toFixed(0)} s (`
              + `${world.heat.stars < lastStars ? 'lost them'
                : world.heat.offences.slice(-1)[0]})`);
            lastStars = world.heat.stars;
          }
        }
        const kinds = {};
        for (const kind of met.values()) kinds[kind] = (kinds[kind] || 0) + 1;
        const km = (level._hw.driven || 0) / 1000;
        console.log(`  ${scenery.padEnd(11)} ${road.padEnd(10)} ${String(seed).padEnd(5)}`
          + ` ${km.toFixed(1)} km: ${met.size} police met (${JSON.stringify(kinds)}),`
          + ` ${met.size ? (km / met.size).toFixed(2) : '-'} km each; dealt ${world.orders.dealt}`
          + `, placed ahead ${world.orders.placed}, put waiting ${world.orders.waiting};`
          + ` heat: ${starsAt.join(', ') || 'none'}`);
      }
}

/** Where a waiting police car waits: a forecourt (concrete), a lay-by or the shoulder / verge. */
function waitWhere(slot) {
  const half = level._hw.geo.hw;
  const out = -slot.off - half;
  return out > 6 ? 'forecourt' : out > 0 ? 'layby-or-verge' : 'shoulder';
}

/** A police car of our way cruising in our left lane `ahead` m ahead of you, at `kmh`. */
function placePolice(world, ahead, kmh, laneIdx = 0, avoid = null) {
  const slot = world.traffic.list.find((each) => !each.parked && (each.dir ?? 1) > 0
    && !each.police && !each.broke && each !== avoid);
  const here = level._hw.q, lanes = level._hw.geo.own;
  const pose = hw.roadPose(level, here.s + ahead, lanes[laneIdx]);
  reset(slot.car, pose.x, pose.y, pose.h);
  Object.assign(slot, { s: here.s + ahead, off: lanes[laneIdx], lane: laneIdx, laneT: laneIdx,
    laneOff: lanes[laneIdx], kOff: null, vAl: kmh / 3.6, vWant: kmh / 3.6, racer: null,
    quick: true });
  slot.car.vx = Math.cos(pose.h) * kmh / 3.6;
  slot.car.vy = Math.sin(pose.h) * kmh / 3.6;
  makePolice(ctxOf(world), slot);
  slot.vWant = kmh / 3.6;
  slot.quick = true;
  return slot;
}
// the traffic's context as makePolice reads it (its dice and its police orders)
const ctxOf = (world) => ({ rnd: (world.dice ||= mulberry(99)), police: world.orders, level });

/** Drive legally for a while from a fresh motorway, to get going. */
function warm(seed = 4242, road = 'motorway', kmh = 95, density = 0.6) {
  const world = newWorld(road, 'countryside', seed, density);
  world.want = kmh / 3.6;
  run(world, 20);
  world.heat.offences.length = 0;
  return world;
}

/** Report one scenario's line. */
const say = (name, text) => console.log(`  ${name.padEnd(22)} ${text}`);

function scenarioCamera() {
  const world = warm();
  world.carry = 140 / 3.6;
  let caughtAt = null, seenAt = null, closeAt = null;
  run(world, 150, (each) => {
    // (no police car by you before the camera: the camera alone)
    if (caughtAt == null && !each.results.length) {
      each.traffic.clearPolice();
      each.heat.stars = 0;
      each.heat.offences.length = 0;
    }
    if (caughtAt == null && each.heat.stars > 0) {
      caughtAt = each.time;
      // (then on at 95 km/h, driven: the chaser comes)
      each.carry = 0;
    }
    if (caughtAt != null && seenAt == null && each.heat.sees) seenAt = each.time;
    if (caughtAt != null && closeAt == null && chasers(each).some((slot) => near(each, slot.car,
      30))) closeAt = each.time;
    return closeAt == null;
  });
  say('speed camera', caughtAt == null ? 'NO CAMERA PASSED in 150 s'
    : `${world.results[0]}: ${world.heat.stars} star(s) (${world.heat.offences.join(', ')}),`
    + ` police due to ${Math.round(world.orders.dueUntil - level._hw.q.s)} m ahead;`
    + ` a chaser sees you ${seenAt ? (seenAt - caughtAt).toFixed(1) + ' s' : 'never'} later,`
    + ` within 30 m ${closeAt ? (closeAt - caughtAt).toFixed(1) + ' s' : 'never'} later;`
    + ` sent ${world.orders.sent}, joined ${world.orders.joined}`);
}

function scenarioSpeeding(kmh) {
  const world = warm();
  const slot = placePolice(world, 80, 95, 1);
  world.carry = kmh / 3.6;
  let passedAt = null, closest = 99, firstStars = 0;
  run(world, 20, (each) => {
    closest = Math.min(closest, Math.hypot(slot.car.x - each.you.x, slot.car.y - each.you.y));
    if (passedAt == null && each.heat.stars) {
      passedAt = each.time;
      firstStars = each.heat.stars;
    }
  });
  say(`speeding ${kmh} km/h`, `past a police car (closest ${closest.toFixed(1)} m):`
    + ` ${firstStars} star(s) from ${world.heat.offences[0] || 'nothing'}`
    + ` (then ${world.heat.stars}: ${world.heat.offences.join(', ')})`);
}

function scenarioLane(signal) {
  const world = warm(4242, 'motorway', 95);
  const lanes = level._hw.geo.centres;
  world.carry = 95 / 3.6;
  world.carryOff = lanes[0];
  run(world, 2);
  const slot = placePolice(world, 15, 95, 2);
  const startOff = level._hw.q.off;
  if (signal) world.you.indicator = 1;
  let maxOff = startOff;
  // across one lane in 3 s
  run(world, 6, (each) => {
    each.carryOff = Math.min(lanes[1], each.carryOff + (lanes[1] - lanes[0]) / 3 * DT);
    maxOff = Math.max(maxOff, level._hw.q.off);
  });
  say(`lane change ${signal ? 'signalled' : 'unsignalled'}`, `moved ${(maxOff - startOff)
    .toFixed(1)} m across beside a police car ${Math.hypot(slot.car.x - world.you.x,
    slot.car.y - world.you.y).toFixed(0)} m away: ${world.heat.stars} star(s)`
    + ` [${world.heat.offences.join(', ')}]`);
}

function scenarioFlash() {
  const world = warm();
  world.carry = 95 / 3.6;
  placePolice(world, 30, 95, 1);
  world.you.lightsOn = false;
  run(world, 1);
  world.you.lightsOn = true;
  run(world, 0.4);
  world.you.lightsOn = false;
  run(world, 1);
  const flashed = world.heat.stars;
  // control: on, then off 3 s later (not a flash)
  const control = warm();
  control.carry = 95 / 3.6;
  placePolice(control, 30, 95, 1);
  control.you.lightsOn = true;
  run(control, 3);
  control.you.lightsOn = false;
  run(control, 1);
  say('flashing the lights', `on and off in 0.4 s by a police car: ${flashed} star(s)`
    + ` [${world.heat.offences.join(', ')}]; on, then off 3 s later: ${control.heat.stars}`);
}

function scenarioStars() {
  for (const stars of [1, 2, 3]) {
    const world = warm(4242, 'motorway', 95);
    world.heat.stars = stars;
    let maxChasers = 0, closeAt = null;
    let maxStars = stars;
    run(world, 30, (each) => {
      // (held: no escape while counting)
      each.heat.escapeT = 0;
      maxStars = Math.max(maxStars, each.heat.stars);
      maxChasers = Math.max(maxChasers, chasers(each).length);
      if (closeAt == null && chasers(each).length >= stars && chasers(each).every((slot) =>
        near(each, slot.car, 40))) closeAt = each.time - 20;
    });
    const hits = world.you.dmgHits || 0;
    const gaps = chasers(world).map((slot) => Math.hypot(slot.car.x - world.you.x,
      slot.car.y - world.you.y).toFixed(0)).join('/');
    say(`chase at ${stars} star(s)`, `(stars after offences in it ${maxStars}: ${world.heat.offences.join(', ') || 'none'}) ${maxChasers} chasers (sent ${world.orders.sent}, joined`
      + ` ${world.orders.joined}); all within 40 m at ${closeAt ? closeAt.toFixed(1) + ' s'
      : 'never'}, at 30 s ${gaps} m away; your damaging hits ${hits}, damage ${hurt(world.you).toFixed(2)}`);
  }
}
const hurt = (car) => (car.dmg ? (car.dmg[0] + car.dmg[1] + car.dmg[2] + car.dmg[3]) / 4 : 0);

function scenarioBust(kmh = 95, stars = 2) {
  const world = warm(4242, 'motorway', kmh);
  world.heat.stars = stars;
  run(world, 8, (each) => { each.heat.escapeT = 0; });
  world.want = 0;
  let stoppedAt = null, gap = 99;
  let tick = 0;
  run(world, 90, (each) => {
    each.heat.escapeT = 0;
    if (process.env.TRACE && !((tick++) % 120)) console.log(each.time.toFixed(0), (Math.hypot(
      each.you.vx, each.you.vy) * 3.6).toFixed(0), chasers(each).map((slot) => `${(slot.s
      - level._hw.q.s).toFixed(0)}m ${(Math.hypot(slot.car.vx, slot.car.vy) * 3.6).toFixed(0)}`
      + ` gap ${boxGap(slot.car, each.you).toFixed(1)}${slot.wreck ? ' W' : ''}`).join(' | '));
    if (stoppedAt == null && Math.hypot(each.you.vx, each.you.vy) < 2) stoppedAt = each.time;
    for (const slot of chasers(each)) gap = Math.min(gap, boxGap(slot.car, each.you));
    return each.busted == null;
  });
  say(`busted (${kmh} km/h, ${stars}*)`, world.busted ? `stopped at ${stoppedAt.toFixed(1)} s, BUSTED at`
    + ` ${world.busted.toFixed(1)} s (${(world.busted - stoppedAt).toFixed(1)} s after), the police`
    + ` cleared: ${policeSlots(world).length} police left, stars ${world.heat.stars}`
    : `NOT BUSTED in 90 s (closest box gap ${gap.toFixed(2)} m, chasers ${chasers(world).length})`);
}

function scenarioEscape() {
  const world = warm(4242, 'motorway', 95);
  world.heat.stars = 1;
  let firstSeen = null;
  run(world, 30, (each) => {
    if (each.heat.sees && firstSeen == null) firstSeen = each.time;
    each.heat.escapeT = 0;
    return !chasers(each).some((slot) => near(each, slot.car, 40));
  });
  // (along the hard shoulder: carried, you would go through the traffic)
  world.carryOff = -level._hw.geo.hw + level._cfg.shoulder / 2;
  world.carry = 260 / 3.6;
  const fromT = world.time;
  let lastSeen = null;
  run(world, 60, (each) => {
    if (each.heat.sees) lastSeen = each.time;
    return each.escaped == null;
  });
  say('escape', world.escaped ? `carried at 260 km/h up the hard shoulder from ${fromT.toFixed(0)} s: last seen`
    + ` ${(lastSeen - fromT).toFixed(1)} s later, LOST THEM ${(world.escaped - lastSeen).toFixed(1)}`
    + ` s after that; stars ${world.heat.stars}, chasers ${chasers(world).length}`
    : `NO ESCAPE in 60 s (chasers ${chasers(world).length}, stars ${world.heat.stars},`
    + ` offences ${world.heat.offences.join(', ')})`);
}

function scenarioWreck() {
  const world = warm(4242, 'motorway', 95);
  world.heat.stars = 1;
  run(world, 30, (each) => {
    each.heat.escapeT = 0;
    return !chasers(each).some((slot) => near(each, slot.car, 60));
  });
  const slot = chasers(world)[0];
  if (!slot) return say('wreck', 'no chaser came');
  if (!slot.car.dmg) damageInit(slot.car);
  slot.car.dmg = [0.9, 0.9, 0.9, 0.9];
  const from = world.time, before = world.orders.vanished;
  let goneAt = null;
  run(world, 6, (each) => {
    each.heat.escapeT = 0;
    if (goneAt == null && (slot.parked || !slot.police)) goneAt = each.time;
  });
  say('wreck', `a chaser wrecked: gone ${goneAt ? (goneAt - from).toFixed(2) + ' s' : 'NOT'} later`
    + ` (vanished ${world.orders.vanished - before}); chasers now ${chasers(world).length}`);
}

/** A traffic car of our way made a speeder (the racing driver at its wheel) at kmh. */
function placeSpeeder(world, ahead, kmh, laneIdx) {
  const slot = world.traffic.list.find((each) => !each.parked && (each.dir ?? 1) > 0
    && !each.police && !each.broke && !each.racer);
  const here = level._hw.q, lanes = level._hw.geo.own;
  const pose = hw.roadPose(level, here.s + ahead, lanes[laneIdx]);
  reset(slot.car, pose.x, pose.y, pose.h);
  Object.assign(slot, { s: here.s + ahead, off: lanes[laneIdx], lane: laneIdx, laneT: laneIdx,
    laneOff: lanes[laneIdx], kOff: null, vAl: kmh / 3.6 });
  makeSpeeder(ctxOf(world), slot);
  slot.vWant = kmh / 3.6;
  slot.car.vx = Math.cos(pose.h) * kmh / 3.6;
  slot.car.vy = Math.sin(pose.h) * kmh / 3.6;
  return slot;
}

/** Who the chasers are after: counts by target (you, the rival, the speeder, another). */
function targetsOf(world, named) {
  const counts = {};
  for (const slot of chasers(world)) {
    const target = slot.police.target;
    const name = Object.keys(named).find((key) => named[key] === target) || (target ? 'other'
      : 'none');
    counts[name] = (counts[name] || 0) + 1;
  }
  return JSON.stringify(counts);
}

/** Every driver's heat but these held at none (one offender's check against yours). */
function quietOthers(world, keep) {
  for (const [car, heat] of world.orders.heats) if (!keep.includes(car)) heat.stars = 0;
  const kept = world.orders.suspects.filter((each) => keep.includes(each.car));
  world.orders.suspects.length = 0;
  world.orders.suspects.push(...kept);
}

/** You carried at 95 km/h up the hard shoulder: legal, clear of the traffic (no offence). */
function keepClean(world) {
  world.carryOff = -level._hw.geo.hw + level._cfg.shoulder / 2;
  world.carry = 95 / 3.6;
}

/** OTHERS: a rival / a speeder offends by a police car and you do not; two offenders. */
function scenarioOthers() {
  // a rival AI past a police car at 150 km/h, you legal behind
  {
    const world = warm(4242, 'motorway', 95);
    keepClean(world);
    placePolice(world, 60, 95, 1);
    const rival = addRival(world, 15, 2, 140, 150);
    let rivalMax = 0, youMax = 0, seen = '';
    run(world, 40, (each) => {
      quietOthers(each, [each.you, rival.car]);
      rivalMax = Math.max(rivalMax, heatOf(each.orders, rival.car)?.stars || 0);
      youMax = Math.max(youMax, each.heat.stars);
      heatOf(each.orders, rival.car) && (heatOf(each.orders, rival.car).escapeT = 0);
      if (chasers(each).length) seen = targetsOf(each, { you: each.you, rival: rival.car });
    });
    if (process.env.DEBUG) console.log('suspects', world.orders.suspects.map((each) => each.car
      === rival.car ? 'rival' : each.car.spec.id + ' ' + each.stars), world.busts.map((entry) =>
      entry.kind + ' ' + (entry.car === rival.car)));
    // (then the rival stops; yours held at none - carried, you go through the traffic)
    rival.want = 0;
    // (it pulls over: put stopped on the hard shoulder 60 m ahead of you - stopped in a live lane
    // the traffic queued behind it, the chasers in the queue; and the chase stays round you: far
    // from you a chaser is put back - and you stop on the shoulder)
    {
      const at = level._hw.q.s + 60, pose = hw.roadPose(level, at, -level._hw.geo.hw
        + level._cfg.shoulder / 2);
      reset(rival.car, pose.x, pose.y, pose.h);
      rival.frame = hw.roadFrame(level, pose.x, pose.y, at);
    }
    world.carry = 0.01;
    // (a chaser lost is not replaced until a new star: one owed while none is after it; the screen
    // as a phone's, 40 m behind you to 120 m ahead - the headless default sees to 270 m)
    world.vis = (x, y, dist) => dist - level._hw.q.s > -40 && dist - level._hw.q.s < 120;
    const oweOne = (each) => {
      if (!chasers(each).some((slot) => slot.police.target === rival.car))
        each.orders.owed = Math.max(each.orders.owed, 1);
    };
    const youAfter = world.heat.stars;
    let bustAt = null;
    let tick = 0;
    run(world, 60, (each) => {
      quietOthers(each, [rival.car]);
      oweOne(each);
      if (process.env.DEBUG && !(tick++ % 600)) console.log(each.time.toFixed(0), 'rival',
        (Math.hypot(rival.car.vx, rival.car.vy) * 3.6).toFixed(0), chasers(each).map((slot) =>
          (slot.police.target === rival.car ? 'R ' : '? ') + boxGap(slot.car, rival.car)
            .toFixed(1) + ' ' + (Math.hypot(slot.car.vx, slot.car.vy) * 3.6).toFixed(0)
            + (slot.phys ? '' : ' kin') + ' ds ' + (slot.s - level._hw.q.s).toFixed(0) + ' lane ' + slot.lane + '/' + slot.off.toFixed(1)).join(' | '), 'stars', heatOf(each.orders,
          rival.car)?.stars, 'owed', each.orders.owed, 'total', each.orders.stars, 'sus', each.orders.suspects.length, 'ds', ((rival.frame?.s ?? 0) - level._hw.q.s).toFixed(0));
      const heat = heatOf(each.orders, rival.car);
      if (heat && heat.stars) heat.escapeT = 0;
      const bust = each.busts.find((entry) => entry.car === rival.car
        && entry.kind.endsWith('busted'));
      if (bust) bustAt = bust.at;
      return !bust;
    });
    say('rival offends', `rival past a police car at 140-150 km/h: its stars ${rivalMax}, yours`
      + ` ${youMax}; chasers after ${seen || 'none'}; the rival stopped: ${bustAt ? 'BUSTED at '
      + bustAt.toFixed(1) + ' s, held ' + (rival.heldT > 0 ? 'yes' : 'no') : 'not busted in 60 s'}`
      + `; your stars before it stopped ${youAfter}`);
  }
  // a speeder past a police car at 170 km/h
  {
    const world = warm(4242, 'motorway', 95);
    keepClean(world);
    placePolice(world, 60, 95, 1);
    const speeder = placeSpeeder(world, 20, 170, 2);
    const car = speeder.car;
    let max = 0, youMax = 0, seen = '';
    run(world, 30, (each) => {
      quietOthers(each, [each.you, car]);
      max = Math.max(max, heatOf(each.orders, car)?.stars || 0);
      youMax = Math.max(youMax, each.heat.stars);
      if (chasers(each).length) seen = targetsOf(each, { you: each.you, speeder: car });
    });
    const fate = world.busts.filter((entry) => entry.car === car).map((entry) => entry.kind
      + ' at ' + entry.at.toFixed(1) + ' s').join(', ');
    say('speeder offends', `speeder past a police car at 170 km/h: its stars ${max}, yours`
      + ` ${youMax} [${world.heat.offences.join(', ')}]; chasers after ${seen || 'none'}; then ${fate || 'still wanted'}`);
  }
  // two offenders: a rival 40 m ahead of you, a traffic car 200 m ahead - one star each
  {
    const world = warm(4242, 'motorway', 95);
    keepClean(world);
    const rival = addRival(world, 40, 0, 95, 95);
    const far = world.traffic.list.find((slot) => !slot.parked && !slot.police
      && (slot.dir ?? 1) > 0 && slot.s - level._hw.q.s > 150);
    const hold = (each) => {
      for (const car of [rival.car, far && far.car]) {
        if (!car) continue;
        const heat = heatOf(each.orders, car) || createHeat();
        each.orders.heats.set(car, heat);
        heat.stars = Math.max(heat.stars, 1);
        heat.escapeT = 0;
      }
    };
    let first = null;
    // (the stars set, then the chasers they send: two)
    run(world, 0.1, hold);
    run(world, 30, (each) => {
      hold(each);
      if (!first && chasers(each).length) first = { at: each.time, gaps: chasers(each).map(
        (slot) => [Math.hypot(slot.car.x - rival.car.x, slot.car.y - rival.car.y),
          far ? Math.hypot(slot.car.x - far.car.x, slot.car.y - far.car.y) : 0]) };
    });
    say('two offenders', `a rival 40 m ahead, a traffic car ${far ? Math.round(far.s
      - level._hw.q.s) : '-'} m ahead, 1 star each: chasers after ${targetsOf(world,
      { you: world.you, rival: rival.car, far: far && far.car })}; the first chaser was`
      + ` ${first ? first.gaps.map(([near, away]) => `${near.toFixed(0)} m from the rival, `
        + `${away.toFixed(0)} m from the far one`).join('; ') : '-'}; your stars ${world.heat.stars}`);
  }
}

if (PART === 'others') scenarioOthers();

/** A traffic car of our way put ahead m ahead in a lane at kmh (a cruising one). */
function placeCar(world, ahead, kmh, laneIdx) {
  const slot = world.traffic.list.find((each) => !each.parked && (each.dir ?? 1) > 0
    && !each.police && !each.broke && !each.racer && Math.abs(each.s - level._hw.q.s) > 60);
  const here = level._hw.q, lanes = level._hw.geo.own;
  const pose = hw.roadPose(level, here.s + ahead, lanes[laneIdx]);
  reset(slot.car, pose.x, pose.y, pose.h);
  Object.assign(slot, { s: here.s + ahead, off: lanes[laneIdx], lane: laneIdx, laneT: laneIdx,
    laneOff: lanes[laneIdx], kOff: null, vAl: kmh / 3.6, vWant: kmh / 3.6, quick: true,
    yieldT: 0, edge: 0, flashes: [] });
  slot.car.vx = Math.cos(pose.h) * kmh / 3.6;
  slot.car.vy = Math.sin(pose.h) * kmh / 3.6;
  return slot;
}

/** MOVE OVER for a chasing police car: who moves left / edges over, how far ahead of it. */
function scenarioMoveOver() {
  const world = warm(4242, 'motorway', 95);
  keepClean(world);
  // (you up the shoulder at 150 km/h: the chaser, up to 200, comes through the traffic)
  world.carry = 150 / 3.6;
  world.heat.stars = 2;
  const lastLane = new Map(), moved = [], edged = new Set(), asked = new Set();
  let chaserSeen = 0;
  run(world, 60, (each) => {
    each.heat.escapeT = 0;
    const cops = chasers(each);
    if (cops.length) chaserSeen += DT;
    for (const slot of each.traffic.list) {
      if (slot.parked || slot.police || (slot.dir ?? 1) < 0) continue;
      const was = lastLane.get(slot);
      lastLane.set(slot, slot.lane);
      // (a chasing police car behind it in its old lane, within 90 m)
      const behind = cops.map((cop) => slot.s - cop.s).filter((gap) => gap > 0 && gap < 90);
      if (cops.some((cop) => slot.s - cop.s > 0 && slot.s - cop.s < 90
        && Math.abs(cop.off - slot.off) < 2.6 && cop.vAl > slot.vAl)) asked.add(slot);
      if (was != null && slot.lane === was - 1 && behind.length)
        moved.push(Math.min(...behind));
      if ((slot.edge ?? 0) < -0.5 && behind.length) edged.add(slot);
    }
  });
  const avg = moved.length ? moved.reduce((sum, gap) => sum + gap, 0) / moved.length : 0;
  say('move over (police)', `${chaserSeen.toFixed(0)} s of chase in 60 s: ${asked.size} cars had`
    + ` one closing behind in their lane; ${moved.length} cars`
    + ` moved a lane left with a chaser behind (${avg.toFixed(0)} m ahead of it on average, `
    + `${moved.length ? Math.min(...moved).toFixed(0) + '-' + Math.max(...moved).toFixed(0) : '-'}`
    + ` m), ${edged.size} in the nearside lane edged to the shoulder`);
}

/**
 * MOVEOVER (?moveover=1, MOVEOVER=1): one road, one seed, SECONDS s of a 2-star chase with you
 * carried up the shoulder at 150 km/h: the s a chasing police car is held up (a car of our way in
 * its lane within 40 m ahead, it 3 m/s under its wanted speed), the cars it came up
 * behind in their lane that moved a lane left or tucked 0.5 m (their own doing) by the time it passed, the
 * oncoming cars that kept in 0.5 m as it passed, and the traffic cars / chasers hurt (damage +0.02).
 */
function runMoveOver(road, seed, seconds) {
  // (every other dice the game throws seeded too, or two runs of one seed differ)
  Math.random = mulberry(seed * 7919 + 1);
  const world = warm(seed, road, 95);
  keepClean(world);
  world.carry = 150 / 3.6;
  world.heat.stars = 2;
  const sums = { chase: 0, held: 0, closed: 0, clear: 0, tucked: 0, oncoming: 0, oncomingTucked: 0,
    hurtTraffic: 0, hurtChaser: 0 };
  const pairs = new Map(), dmg = new Map();
  run(world, seconds, (each) => {
    each.heat.escapeT = 0;
    // (the police always send: the dice that may refuse are the scenery's, not under test)
    each.orders.isGranted ??= true;
    const cops = chasers(each).filter((cop) => cop.car.blues && !cop.police.angry);
    if (cops.length) sums.chase += DT;
    for (const cop of cops) {
      const lead = each.traffic.list.some((slot) => !slot.parked && !slot.police
        && (slot.dir ?? 1) > 0 && slot.s - cop.s > 0 && slot.s - cop.s < 40
        && Math.abs(slot.off - cop.off) < 2.3);
      if (lead && cop.vAl < cop.vWant - 3) sums.held += DT;
    }
    for (const slot of each.traffic.list) {
      if (slot.parked) continue;
      const was = dmg.get(slot) ?? hurt(slot.car);
      dmg.set(slot, hurt(slot.car));
      if (hurt(slot.car) - was > 0.02) sums[slot.police ? 'hurtChaser' : 'hurtTraffic']++;
      if (slot.police) continue;
      for (const cop of cops) {
        const gap = slot.s - cop.s, last = (pairs.get(cop) ?? new Map()).get(slot);
        if (!pairs.has(cop)) pairs.set(cop, new Map());
        const save = (value) => pairs.get(cop).set(slot, value);
        if ((slot.dir ?? 1) < 0) {
          if (level._hw.geo.median == null && last?.gap > 0 && gap <= 0
            && Math.abs(cop.s - slot.s) < 30) {
            sums.oncoming++;
            if ((slot.edge ?? 0) > 0.5) sums.oncomingTucked++;
          }
          save({ gap });
          continue;
        }
        const exposed = gap > 0 && gap < 150 && Math.abs(cop.off - slot.off) < 2.6
          && cop.vAl > slot.vAl;
        if (last?.exposed && gap <= 0 && last.gap > 0) {
          sums.closed++;
          // (the car's own doing: a lane left of where it was, or edged 0.5 m to the nearside)
          if (slot.lane < last.lane0 || slot.laneT < last.lane0) sums.clear++;
          else if ((slot.edge ?? 0) < -0.5) sums.tucked++;
        }
        save({ gap, exposed: exposed || (last?.exposed && gap > 0),
          lane0: last?.exposed ? last.lane0 : slot.lane });
      }
    }
  });
  return sums;
}

function scenarioMoveOverNumbers() {
  const seconds = +(process.env.SECONDS || 90);
  console.log('MOVEOVER ' + (process.env.MOVEOVER === '1' ? 'ON' : 'OFF') + ' (' + seconds
    + ' s a run, a 2-star chase, you carried at 150 km/h, traffic 0.6):');
  for (const road of (process.env.ROADS || 'motorway,dual,twisty').split(','))
    for (const seed of SEEDS) {
      const sums = runMoveOver(road, seed, seconds);
      say(road + ' ' + seed, 'chase ' + sums.chase.toFixed(0) + ' s, held up ' + sums.held.toFixed(1)
        + ' s; cars passed by a chaser from behind in their lane ' + sums.closed + ': moved a lane left '
        + sums.clear + ', tucked in ' + sums.tucked + ', stayed in its way '
        + (sums.closed - sums.clear - sums.tucked) + '; oncoming passed ' + sums.oncoming
        + ', kept in ' + sums.oncomingTucked + '; hurt: traffic ' + sums.hurtTraffic + ', chaser '
        + sums.hurtChaser);
    }
}
if (PART === 'moveover') scenarioMoveOverNumbers();

/**
 * DRUNK: do the police go after a drunk driver? A police car cruising beside a car with each drunk
 * level (slight, very, asleep) for SECONDS s at 95 km/h: its stars, the offences, the widest it
 * swung off its lane's line, and whether a chaser was sent after it.
 */
async function scenarioDrunk() {
  const { newQuirk } = await import('../../src/ai/trafficQuirk.ts');
  const seconds = +(process.env.SECONDS || 60), trials = +(process.env.TRIALS || 4);
  for (const [name, mix] of [['sober', null], ['slight', [1, 0, 0]], ['very', [0, 1, 0]], ['asleep', [0, 0, 1]]]) {
    const rows = [];
    for (let trial = 0; trial < trials; trial++) {
      const world = warm(4242 + trial, 'motorway', 95);
      keepClean(world);
      world.heat.stars = 0;
      const slot = placeCar(world, 25, 95, 1);
      if (mix) {
        slot.quirk = newQuirk(mulberry(trial + 1), 'drift', mix);
        slot.quirk.clock = 5;
      }
      // (placed, it is a jump the heat reads as a lane change: let that pass, clear it, then the
      // police car comes alongside)
      run(world, 3);
      const first = heatOf(world.orders, slot.car);
      if (first) Object.assign(first, { stars: 0, sent: 0, escapeT: 0 });
      if (first) first.offences.length = 0;
      world.orders.owed = 0;
      const cop = placePolice(world, 40, 95, 0, slot);
      let widest = 0, chased = false, hit = 0, maxStars = 0, lanes = 0, lastLane = slot.lane;
      const seen = new Set();
      const before = hurt(slot.car);
      run(world, seconds, (each) => {
        if (slot.lane === lastLane && slot.laneT === slot.lane)
          widest = Math.max(widest, Math.abs(slot.off - slot.laneOff));
        if (slot.lane !== lastLane) lanes++;
        lastLane = slot.lane;
        const now = heatOf(each.orders, slot.car);
        if (now) {
          if (now.stars > maxStars && process.env.DEBUG) console.log('   first star', name,
            trial, each.time.toFixed(1), 'off', slot.off.toFixed(2), 'laneOff', slot.laneOff.toFixed(2),
            'lane', slot.lane, slot.laneT, 'ind', slot.car.indicator, 'cop dist', Math.hypot(
              cop.car.x - slot.car.x, cop.car.y - slot.car.y).toFixed(0), now.offences.join());
          maxStars = Math.max(maxStars, now.stars);
          for (const kind of now.offences) seen.add(kind);
        }
        if (chasers(each).some((chaser) => chaser.police.target === slot.car)) chased = true;
        hit = hurt(slot.car) - before;
        cop.vWant = 95 / 3.6;
      });
      rows.push(`stars ${maxStars} [${[...seen].join(',')}] lane changes ${lanes} swing ${widest.toFixed(1)} m`
        + `${chased ? ' CHASED' : ''}${hit > 0.02 ? ' hurt' : ''}`);
    }
    say('drunk ' + name, rows.join(' | '));
  }
}
if (PART === 'drunk') await scenarioDrunk();

/** The car a flash now goes to (as ai/trafficYield.ts flashTarget): nearest ahead in your lane. */
function flashedCar(world) {
  const here = level._hw.q;
  return world.traffic.list.filter((slot) => !slot.parked && !slot.police && !slot.broke
    && (slot.dir ?? 1) > 0 && slot.s - here.s > 0 && slot.s - here.s < 60
    && Math.abs(slot.off - here.off) < 1.8).sort((a, b) => a.s - b.s)[0] || null;
}

/** FLASHES: N cars ahead of you in your lane flashed once each - the share that moved over. */
function scenarioFlashes(density = 0.6) {
  const world = warm(4242, 'motorway', 95, density);
  world.carryOff = level._hw.geo.own[1];
  world.carry = 95 / 3.6;
  run(world, 2);
  const tries = +(process.env.TRIES || 30), tally = { yield: 0, ignored: 0, none: 0 };
  let movedOver = 0, askedButStuck = 0, movedAnyway = 0;
  for (let i = 0; i < tries; i++) {
    placeCar(world, 30, 95, 1);
    run(world, 0.5);
    const slot = flashedCar(world);
    if (!slot) {
      tally.none++;
      continue;
    }
    const what = world.traffic.noteFlash(world.you, level._hw.q, world.time) || 'none';
    tally[what] = (tally[what] || 0) + 1;
    // (then you drop back - carried, you would drive through it)
    world.carry = 75 / 3.6;
    let tick = 0;
    run(world, 7, (each) => {
      if (process.env.DEBUG && what === 'yield' && !(tick++ % 120)) console.log(i, each.time
        .toFixed(0), 'yieldT', (slot.yieldT ?? 0).toFixed(1), 'lane', slot.lane, slot.laneT,
      'off', slot.off.toFixed(1), 'phys', slot.phys, 'think', slot.think.toFixed(2),
      'ents lane0', each.traffic.list.filter((other) => !other.parked && Math.abs(other.off
        - level._hw.geo.own[0]) < 2.4 && Math.abs(other.s - slot.s) < 60).map((other) =>
        (other.s - slot.s).toFixed(0)).join(','));
    });
    const isOver = slot.lane === 0 || (slot.edge ?? 0) < -0.5;
    world.carry = 95 / 3.6;
    if (process.env.DEBUG2) console.log(i, what, 'lane', slot.lane, slot.laneT, 'racer', !!slot.racer,
      'off', slot.off.toFixed(1), 'yieldT', (slot.yieldT ?? 0).toFixed(1), 'phys', slot.phys,
      'ds', (slot.s - level._hw.q.s).toFixed(0));
    if (isOver && what === 'yield') movedOver++;
    else if (isOver) movedAnyway++;
    else if (what === 'yield') askedButStuck++;
  }
  say(`flashes (traffic ${density})`, `${tries} cars flashed once from 30 m behind in the middle lane: asked to move`
    + ` over ${tally.yield}, ignored ${tally.ignored}${tally.none ? ', none found ' + tally.none
      : ''}; asked and moved over ${movedOver}, asked but no room (a car alongside on its left)`
    + ` ${askedButStuck}; not asked but moved left anyway (keeping left) ${movedAnyway}`);
}

/** ROAD RAGE: one car flashed 3 times in 3 s - it chases you: how close, how long, then calm. */
function scenarioRage() {
  const world = warm(4242, 'motorway', 95);
  world.carryOff = level._hw.geo.own[1];
  world.carry = 95 / 3.6;
  run(world, 2);
  const slot = placeCar(world, 30, 95, 1), car = slot.car;
  const results = [];
  for (let i = 0; i < 3; i++) {
    run(world, 1);
    results.push(world.traffic.noteFlash(world.you, level._hw.q, world.time));
  }
  let closest = 99, near = 0, angryFor = 0, calmAt = null, hits = 0;
  const youStars = world.heat.stars;
  run(world, 60, (each) => {
    const angry = slot.police?.angry && slot.car === car;
    if (angry) {
      angryFor += DT;
      const gap = boxGap(car, each.you);
      closest = Math.min(closest, gap);
      if (gap < 10) near += DT;
      if (gap < 0.05) hits++;
    } else if (calmAt == null && angryFor > 0) calmAt = each.time;
  });
  say('road rage', `flashes: ${results.join(', ')}; angry ${angryFor.toFixed(1)} s, closest`
    + ` ${closest.toFixed(1)} m, within 10 m ${near.toFixed(1)} s, touching ${(hits * DT)
      .toFixed(1)} s; then ${calmAt ? 'calm, driving on' : 'still angry'}; your stars `
    + `${youStars} -> ${world.heat.stars} (no police near)`);
}

/** STATION STOPS: KM km on a road with roadside stations - the stops, at the pump, rejoining. */
function scenarioStations() {
  for (const [road, scenery] of [['dual', 'countryside'], ['twisty', 'countryside'],
    ['motorway', 'canyon']]) {
    const world = newWorld(road, scenery, 4242);
    // (you carried at 54 km/h along the edge of the carriageway: the traffic comes past you and
    // stops ahead, where it is kept - one behind you out of sight is put back, as any car)
    world.carryOff = -level._hw.geo.hw + 0.4;
    world.carry = +(process.env.YOU_KMH || 54) / 3.6;
    const stops = new Map(), rolled = new Set();
    while ((level._hw.driven || 0) < KM * 1000 && world.time < KM * 150) {
      stepWorld(world);
      for (const slot of world.traffic.list) {
        if (slot.stationAt != null) rolled.add(slot.car.spec.id + slot.stationAt);
        const stop = slot.broke;
        if (slot.parked || !stop || stop.at == null) continue;
        const row = stops.get(slot.car) || { from: world.time, pumpT: 0, out: false, back: false,
          hurt0: hurt(slot.car), placed: stop.stopped && !stops.has(slot.car) };
        if (stop.stopped) row.pumpT += DT;
        if (stop.out) row.out = true;
        row.last = world.time;
        stops.set(slot.car, row);
      }
      for (const [car, row] of stops) if (!row.back && row.out && !world.traffic.list.some(
        (slot) => slot.car === car && slot.broke)) row.back = true;
    }
    const rows = [...stops.values()], pumps = rows.filter((row) => row.pumpT > 1);
    const crashed = [...stops.entries()].filter(([car, row]) => hurt(car) - row.hurt0 > 0.02);
    say(`stations ${road}/${scenery}`, `${((level._hw.driven || 0) / 1000).toFixed(1)} km:`
      + ` ${rolled.size} passes rolled, ${rows.length} stops (${rows.filter((row) => row.placed)
        .length} put there), at the`
      + ` pump ${pumps.length ? Math.min(...pumps.map((row) => row.pumpT)).toFixed(0) + '-'
        + Math.max(...pumps.map((row) => row.pumpT)).toFixed(0) + ' s' : '-'}, pulled out`
      + ` ${rows.filter((row) => row.out).length}, back in the lane ${rows.filter((row) =>
        row.back).length}, hurt doing it ${crashed.length}`);
  }
}

if (PART === 'traffic4') {
  console.log('TRAFFIC 4 (countryside motorway, seed 4242, traffic 0.6):');
  // (the move-over count with the switch off too: the lane changes left a chaser behind anyway)
  scenarioMoveOver();
  scenarioFlashes(0.6);
  scenarioFlashes(0.3);
  scenarioRage();
  scenarioStations();
}
if (PART === 'survey' || PART === 'all') survey();
if (PART === 'scenarios' || PART === 'all') {
  console.log('SCENARIOS (countryside motorway, seed 4242, traffic 0.6):');
  scenarioCamera();
  scenarioSpeeding(130);
  scenarioSpeeding(175);
  scenarioLane(false);
  scenarioLane(true);
  scenarioFlash();
  scenarioStars();
  scenarioBust();
  scenarioBust(130, 3);
  scenarioEscape();
  scenarioWreck();
}

/** TRACE: a chase at STARS stars, each second: every chaser's distance, speed, state. */
function trace() {
  const stars = +(process.env.STARS || 1);
  const world = warm(4242, 'motorway', 95);
  world.heat.stars = stars;
  let tick = 0;
  const known = new Set();
  run(world, +(process.env.SECONDS || 30), (each) => {
    each.heat.escapeT = 0;
    each.heat.stars = stars;
    for (const slot of chasers(each)) known.add(slot);
    const fine = each.time > +(process.env.FROM || 999) && each.time < +(process.env.TO || 0);
    if ((tick++) % (fine ? 15 : 120)) return;
    const rows = [...known].map((slot) => (slot.parked || !slot.police ? 'GONE'
      : `${Math.hypot(slot.car.x - each.you.x, slot.car.y - each.you.y).toFixed(0)}m`
      + ` ${(Math.hypot(slot.car.vx, slot.car.vy) * 3.6).toFixed(0)}/${(slot.vWant * 3.6)
        .toFixed(0)}kmh ${slot.police.mode}${slot.phys ? ' phys' : ' kin'}`
      + `${slot.wreck ? ' WRECK' : ''} ds ${(slot.s - level._hw.q.s).toFixed(0)}`
      + ` off ${slot.off.toFixed(1)} dmg ${hurt(slot.car).toFixed(2)} hit ${slot.car._hitKind || ''}`));
    console.log(`${each.time.toFixed(2)}s you off ${level._hw.q.off.toFixed(1)} dmg ${hurt(each.you).toFixed(2)} ${(Math.hypot(each.you.vx, each.you.vy) * 3.6)
      .toFixed(0)}kmh: ${rows.join(' | ')}  sent ${each.orders.sent} vanished`
      + ` ${each.orders.vanished}`);
  });
}
if (PART === 'trace') trace();
if (PART === 'mirror') scenarioMirror();
if (PART === 'escape') scenarioEscape();
if (PART === 'bust') scenarioBust(+(process.env.KMH || 130), +(process.env.STARS || 3));

/** WHOHIT: a chase at 1 star; each time a chaser is hurt, what is nearest it. */
function whoHit() {
  const world = warm(4242, 'motorway', 95);
  world.heat.stars = 1;
  const before = new Map();
  run(world, +(process.env.SECONDS || 40), (each) => {
    each.heat.escapeT = 0;
    each.heat.stars = 1;
    for (const slot of chasers(each)) {
      const now = hurt(slot.car), was = before.get(slot) ?? now;
      before.set(slot, now);
      if (now - was < 0.005) continue;
      const others = [each.you, ...each.traffic.cars].filter((car) => car !== slot.car)
        .map((car) => ({ car, gap: boxGap(car, slot.car) })).sort((a, b) => a.gap - b.gap);
      const ram = others[0];
      console.log(`${each.time.toFixed(2)}s chaser hurt +${(now - was).toFixed(3)} at`
        + ` ${(Math.hypot(slot.car.vx, slot.car.vy) * 3.6).toFixed(0)} km/h: nearest`
        + ` ${ram.car === each.you ? 'YOU' : ram.car.spec.id} gap ${ram.gap.toFixed(2)} m,`
        + ` its speed ${(Math.hypot(ram.car.vx, ram.car.vy) * 3.6).toFixed(0)}`);
    }
  });
}
if (PART === 'whohit') whoHit();

/** FUELTRACE: the first fuel stop on ROAD, every half second (a debugging aid). */
if (PART === 'fueltrace') {
  const world = newWorld(process.env.ROAD || 'dual', 'countryside', 4242);
  world.want = 60 / 3.6;
  let slot = null, tick = 0;
  while (world.time < 900) {
    stepWorld(world);
    slot ||= world.traffic.list.find((each) => !each.parked && each.broke?.at != null);
    if (!slot || (tick++ % 60)) continue;
    const stop = slot.broke;
    console.log(world.time.toFixed(1), stop ? `toGo ${(stop.at - slot.s).toFixed(1)} off`
      + ` ${slot.off.toFixed(1)}/${stop.off.toFixed(1)}->${stop.stopOff.toFixed(1)} v`
      + ` ${(slot.vAl * 3.6).toFixed(0)}/${(stop.v * 3.6).toFixed(0)} ${slot.phys ? 'phys' : 'kin'}`
      + ` stopped ${stop.stopped} out ${stop.out} wait ${(stop.wait ?? 0).toFixed(1)}`
      + ` youDs ${(slot.s - level._hw.q.s).toFixed(0)} parked ${slot.parked}` : 'done / gone');
    if (!stop || slot.parked) break;
  }
}

/**
 * ?keepright round 2: one run's record - each second you and our way's traffic (slot by slot):
 * where, and the road side (the code's offset) and world side (+1: the right of travel) of each.
 * @param rightHand the road right-hand
 * @param seconds s
 * @param road the road type
 * @returns the record
 */
function mirrorRun(rightHand, seconds, road) {
  Math.random = mulberry(0x5eed);
  const world = newWorld(road, 'stockholm', 4242, 0.6, rightHand);
  world.want = +(process.env.KMH || 130) / 3.6;
  // (you carried along our offside lane: the circuit driver's racing line is a circuit's - its
  // maths reads the subtrack's normals, turned on a right-hand road - the road's racers drive
  // by the road: ai/roadLine.ts)
  world.carry = world.want;
  world.carryOff = level._hw.geo.centres[level._hw.geo.centres.length - 1];
  // (MIRROR_RIVALS racers, reading by the road as the game's, started ahead in our lanes)
  world.byRoad = true;
  run(world, 1);
  const lanes = level._hw.geo.own.length;
  for (let i = 0; i < +(process.env.MIRROR_RIVALS ?? 3); i++)
    addRival(world, 40 + 30 * i, i % lanes, +(process.env.KMH || 130), +(process.env.KMH || 130) + 25);
  const record = [];
  let tick = 0;
  run(world, seconds, (each) => {
    if (++tick % 120) return;
    const cars = each.traffic.list.filter((slot) => !slot.parked && (slot.dir ?? 1) > 0)
      .map((slot) => {
        const frame = hw.roadFrame(level, slot.car.x, slot.car.y, slot.s);
        // (the world side: the cross of the road's direction and the car's offset from it)
        const pose = hw.roadPose(level, frame.s, 0);
        const world = Math.sign(frame.dx * (slot.car.y - pose.y) - frame.dy * (slot.car.x - pose.x));
        return { x: slot.car.x, y: slot.car.y, off: frame.off, world };
      });
    const rivals = each.rivals.map((rival) => {
      const frame = hw.roadFrame(level, rival.car.x, rival.car.y, rival.frame?.s ?? null);
      const pose = hw.roadPose(level, frame.s, 0);
      return { x: rival.car.x, y: rival.car.y, off: frame.off, world: Math.sign(frame.dx
        * (rival.car.y - pose.y) - frame.dy * (rival.car.x - pose.x)) };
    });
    record.push({ you: [each.you.x, each.you.y], cars: [...cars, ...rivals], rivals });
  });
  return record;
}

function scenarioMirror() {
  const seconds = +(process.env.MIRROR_S || 60), road = process.env.ROADS || 'motorway';
  const left = mirrorRun(false, seconds, road), right = mirrorRun(true, seconds, road);
  let exactUntil = null;
  const errs = [];
  for (let i = 0; i < Math.min(left.length, right.length); i++) {
    const one = left[i], two = right[i];
    let err = Math.hypot(two.you[0] + one.you[0], two.you[1] - one.you[1]);
    for (let j = 0; j < Math.min(one.cars.length, two.cars.length); j++)
      err = Math.max(err, Math.hypot(two.cars[j].x + one.cars[j].x, two.cars[j].y - one.cars[j].y));
    if (one.cars.length !== two.cars.length) err = Infinity;
    errs.push(err);
    if (exactUntil === null && err > 0.01) exactUntil = i;
  }
  const side = (record) => {
    let roadSide = 0, worldSide = 0, count = 0;
    for (const each of record) for (const car of each.cars) {
      roadSide += Math.sign(car.off);
      worldSide += car.world;
      count++;
    }
    return `road side ${(roadSide / Math.max(1, count)).toFixed(2)}, world side `
      + `${(worldSide / Math.max(1, count)).toFixed(2)} (-1 all left, +1 all right; ${count})`;
  };
  console.log(`MIRROR ${road} ${seconds} s at ${process.env.KMH || 130} km/h: the right-hand run the`
    + ` left's exact mirror for ${exactUntil === null ? 'all ' + errs.length : exactUntil} s`
    + ` (worst error then ${Math.max(0, ...errs.slice(0, exactUntil ?? errs.length)).toExponential(1)} m;`
    + ` at 10 / 30 s ${(errs[9] ?? NaN).toFixed(2)} / ${(errs[29] ?? NaN).toFixed(2)} m)`);
  console.log(`  our way's traffic and racers, left-hand: ${side(left)}`);
  console.log(`  our way's traffic and racers, right-hand: ${side(right)}`);
  const racers = (record) => side(record.map((each) => ({ cars: each.rivals })));
  console.log(`  the racers, left-hand: ${racers(left)}; right-hand: ${racers(right)}`);
}

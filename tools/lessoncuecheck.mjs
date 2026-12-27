// lessoncuecheck.mjs - EVERY CUE OF THE REBUILT ADVANCED LESSONS, DRIVEN TO (?advlessons2): scripted
// drivers in the lessons' own lent cars (levels and tyre as in the game) drive each lesson well,
// half well and badly; the readers' cues go through the instructor's own manners. Prints a row per
// idea: how it was set off, whether it was asked for and whether it was SAID; and the end of each
// run (the sheet's headline and the next try's tip). Exit 1 when an idea is never asked for, two
// lines overlap, or a coaching line follows another within COACH_GAP_S.
//   [LESSONTIPS=1] node tools/lessoncuecheck.mjs [adv1|adv2|adv3|adv4] [--runs]
import * as Lab from '../src/lab.ts';
const { step, reset, PHYSICS_STEP_SECONDS: dt } = await import('../src/vehicle.ts');
const { SURFACES } = await import('../src/world/surfaces.ts');
const { dampSurface, puddleSurface } = await import('../src/world/wet.ts');
const { newLessonTwo, stepLessonTwo, PRAISE } = await import('../src/missions/lessons2.ts');
const { LESSON_LINES } = await import('../src/missions/lessonlines.ts');
const { COACH_GAP_S, createInstructor, LESSON_GAP_S } = await import('../src/missions/instructor.ts');
const { readingMs } = await import('../src/guideexaminer.ts').catch(() => ({}));
const { ADV_MISSIONS, LENT_BUILD } = await import('../src/missions/advancedata.ts');
const { createAutoDriver } = await import('../src/ai/autodrive.ts');
const { fitDriftBuild } = await import('../src/game/driftdeal.ts');
const { lcg } = await import('../src/core/random.ts');
const { gameCar } = await import('./scratch/advancedcond.mjs');
const drivers = await import('./scratch/n27drivers.mjs');
const { gripCircle } = await import('./scratch/advdrivers.mjs');
const { FIX } = await import('../src/core/fixes.ts');
const { NUM } = await import('../src/missions/advanced.ts');
const lay = await import('../src/missions/lessonlay.ts');
const { LANE_LAY, NIGHT2_BOX, NIGHT2_ROUTE, NIGHT2_START_Y, laneCones } = await import('../src/missions/lessonlay2.ts');

Lab.setLevel('testcentre');
const only = process.argv.slice(2).find((word) => word.startsWith('adv'));
const isListing = process.argv.includes('--runs');
const { SKID_LAY, BOX_LAY, RING_LAY, NIGHT_BOX } = lay;
const MIN_READ_S = 2.5;
const WET = puddleSurface(SURFACES.tarmac), DAMP = dampSurface(SURFACES.tarmac, 1);
const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
const speedOf = (car) => Math.hypot(car.vx, car.vy);
const readS = (text) => (readingMs ? readingMs(text) / 1000 : MIN_READ_S);
const north = { heading: Math.PI / 2 };
const SETUPS = {
  adv1: { x: SKID_LAY.x, y: SKID_LAY.startY, ...north, cones: FIX.lessonpath ? lay.pathCones() : lay.skidCones(),
    ground: (car) => (car.y < 55 ? SURFACES.tarmac : WET) },
  adv2: { x: BOX_LAY.startX, y: BOX_LAY.y, heading: 0, cones: lay.boxCones() },
  adv3: { x: RING_LAY.x + RING_LAY.R, y: RING_LAY.y, ...north, cones: lay.ringCones() },
  adv4: { x: 2, y: 22, ...north, cones: lay.NIGHT_CONES, ground: () => DAMP, isDark: true },
};
// (?clearlessons: lesson 2's lane and box run south, lesson 4's lap starts on the spine and has no cones)
if (FIX.clearlessons) {
  SETUPS.adv2 = { x: LANE_LAY.x, y: LANE_LAY.startY, ...north, cones: laneCones() };
  SETUPS.adv4 = { x: 2, y: NIGHT2_START_Y, ...north, cones: [], ground: () => DAMP, isDark: true };
}

/** @returns whether the car covers a cone */
function covers(car, cone) {
  const cos = Math.cos(car.heading), sin = Math.sin(car.heading);
  const dx = cone.x - car.x, dy = cone.y - car.y;
  return Math.abs(dx * cos + dy * sin) < car.spec.len / 2 + 0.3
    && Math.abs(-dx * sin + dy * cos) < car.spec.wid / 2 + 0.3;
}

const asked = new Map(), said = new Map(), fails = [];
/** Drives one run and keeps what was asked for and what was said. */
function drive(lessonId, label, driver, { maxS = 95, downFrom = 0, place = null, feed = null } = {}) {
  if (only && only !== lessonId) return;
  const setup = SETUPS[lessonId], build = LENT_BUILD[lessonId];
  const carId = ADV_MISSIONS.find((mission) => mission.id === lessonId).car;
  const car = gameCar(carId, build.levels, build.tyre);
  if (carId.startsWith('drift')) fitDriftBuild(car, carId);
  const from = { ...setup, ...place };
  reset(car, from.x, from.y, from.heading);
  // (slipRad: put down already sliding)
  const travel = from.heading + (from.slipRad ?? 0), speed = from.speed ?? 0;
  if (speed) Object.assign(car, { vx: speed * Math.cos(travel), vy: speed * Math.sin(travel) });
  const state = newLessonTwo(lessonId), memo = {};
  Object.assign(state.mem, place?.mem);
  // (put down part-way: the opening was said long before)
  if (place?.mem) state.cues = [];
  const teacher = createInstructor(lcg(3), readS);
  teacher.begin({ fromPits: false, gapS: LESSON_GAP_S });
  // (downFrom: that many cones are down already, to reach the last one allowed)
  const down = setup.cones.map((cone, i) => i >= setup.cones.length - downFrom);
  let lit = !!place?.isLit, t = 0;
  const cues = [];
  while (t < maxS && !state.done && !state.fail) {
    car.surface = (setup.ground ?? (() => SURFACES.tarmac))(car);
    const pedals = { steer: 0, throttle: 0, brake: 0, handbrake: 0, reverse: 0,
      ...driver(car, t, memo, state) };
    if (pedals.lights) lit = true;
    pedals.steer = clamp(pedals.steer, -1, 1);
    step(car, pedals, dt);
    t += dt;
    setup.cones.forEach((cone, i) => { down[i] ||= covers(car, cone); });
    // (feed: a sample the car does not make, to reach a rule the physics seldom does)
    stepLessonTwo(state, { dt, x: car.x, y: car.y, heading: car.heading, vx: car.vx, vy: car.vy,
      yawRate: car.yawRate, throttle: pedals.throttle, brake: pedals.brake,
      handbrake: pedals.handbrake, carLenM: car.spec.len, lightsOn: lit, isDark: !!setup.isDark,
      frontLocked: !!car.t.lockedF, knocked: down, ...(feed ? feed(t) : {}) });
    // (?clearlessons: the first turn done, the car is put back at the lane's start)
    if (state.mem.putBack === 1) {
      state.mem.putBack = 0;
      reset(car, from.x, from.y, from.heading);
    }
    for (const cue of state.cues) {
      if (!cues.at(-1)?.startsWith(cue.idea + '@')) cues.push(cue.idea + '@' + t.toFixed(1));
      if (!asked.has(cue.idea)) asked.set(cue.idea, `${label}, ${t.toFixed(1)} s`);
      teacher.cue(cue.idea, cue.isUrgent);
    }
    state.cues = [];
    teacher.advance(dt);
  }
  // (?praise: nothing is said at a pass: the sheet shows it)
  const end = state.done ? (FIX.praise ? null : PRAISE[lessonId]) : state.fail?.tip;
  if (end) {
    if (!asked.has(end)) asked.set(end, `${label}, the end`);
    said.set(end, label);
  }
  checkManners(label, lessonId, teacher.state().log);
  if (isListing) {
    console.log(`${lessonId} ${label} (${car.x.toFixed(0)}, ${car.y.toFixed(0)}): ${state.done ? 'TICKED' : state.fail
      ? 'NOT YET: ' + state.fail.why : 'not ended'} at ${t.toFixed(1)} s -> ${end}\n    `
      + cues.join(' ') + '\n    SAID ' + teacher.state().log.map((one) => one.idea + '@'
      + one.fromS.toFixed(1)).join(' '));
  }
}

/** The manners: no coaching line over another line, nor soon after another coaching line. */
function checkManners(label, lessonId, log) {
  let lastCoachS = -Infinity;
  log.forEach((cue, i) => {
    said.set(cue.idea, label);
    if (!cue.idea.startsWith('lesNear') || cue.idea === 'lesNearPull') return;
    if (i && cue.fromS < log[i - 1].untilS) fails.push(`${lessonId} ${label}: ${cue.idea} over a line`);
    if (cue.fromS - lastCoachS < COACH_GAP_S - 0.1) {
      fails.push(`${lessonId} ${label}: ${cue.idea} too soon after another`);
    }
    lastCoachS = cue.fromS;
  });
}

if (FIX.lessonpath) {
  // 1 as a path: the dodge both ways, a dab of brake, and each way to lose it
  drive('adv1', 'path: good', drivers.pathDriver('good'));
  drive('adv1', 'path: dab of brake', drivers.pathDriver('dab'));
  drive('adv1', 'path: the other side', drivers.pathDriver('good', -1));
  drive('adv1', 'path: brakes before the line', drivers.pathDriver('early'));
  drive('adv1', 'path: too slow at the line', drivers.pathDriver('slow'));
  drive('adv1', 'path: straight into the cluster', drivers.pathDriver('straight'));
  drive('adv1', 'path: out of the path', drivers.pathDriver('wide'));
  drive('adv1', 'path: stops in the path', drivers.pathDriver('stop'));
  drive('adv1', 'path: brake held, wheels locked', drivers.pathDriver('lock'));
  drive('adv1', 'path: the back steps out', drivers.pathDriver('slide'));
  drive('adv1', 'path: stood in the path', () => ({ brake: 1 }), { maxS: 8,
    place: { x: -100, y: 70, speed: 0, mem: { crossed: 1, lineMps: 17 } } });
} else {
// ---------------------------------------------------------------- 1 SKID CONTROL
const skid = drivers.skidDriver('good');
const lineOf = (car) => car.y - SKID_LAY.lineY;
drive('adv1', 'good', skid);
drive('adv1', 'brakes 14 m early', drivers.skidDriver('early'));
drive('adv1', 'brakes just before the line', (car, t, memo) => (lineOf(car) > -8
  ? { brake: 0.8 } : skid(car, t, memo)));
drive('adv1', 'far too slow', drivers.skidDriver('slow'));
drive('adv1', 'a little too slow', (car, t, memo) => ({ ...skid(car, t, memo),
  throttle: clamp((14.4 - speedOf(car)) * 0.8 + 0.3, 0, 1) }));
drive('adv1', 'no brake at the line', drivers.skidDriver('late'));
drive('adv1', 'brakes too gently', drivers.skidDriver('weak'));
drive('adv1', 'brakes, does not steer', drivers.skidDriver('nocone'));
drive('adv1', 'hits the cone, no brake yet', (car, t, memo) => ({ ...skid(car, t, memo),
  brake: lineOf(car) > 0 ? 0 : 0, steer: 0 }), { place: { y: 72, speed: 17,
  mem: { armed: 1, armedAt: 0, lineMps: 17 } } });
for (const pedal of [0, 0.6]) {
  drive('adv1', `round the cone, then brake ${pedal}`, () => ({ steer: 0, brake: pedal }), {
    maxS: 8, place: { x: -97, y: 82, speed: pedal ? 19 : 13, mem: { armed: 1, armedAt: 0,
      braked: 0.3, passed: 1, lineMps: 17 } } });
}
// (the pan, from after the stop; the drivers do what the lines say: build speed round the pan,
// turn in and stab the gas, then off the gas and steer with the slide)
const PAN_MIDDLE = { x: -100, y: 98 };
const PAN = { x: -88, y: 98, mem: { stopped: 1 } };
const slipOf = (car) => Math.atan2(-car.vx * Math.sin(car.heading) + car.vy * Math.cos(car.heading),
  Math.max(1, car.vx * Math.cos(car.heading) + car.vy * Math.sin(car.heading)));
const pan = (car, t, memo) => {
  memo.phase ??= 'build';
  const speed = speedOf(car), slip = slipOf(car);
  if (memo.phase === 'build') {
    const awayM = Math.hypot(car.x - PAN_MIDDLE.x, car.y - PAN_MIDDLE.y);
    if (speed > 6 && awayM < 17) memo.phase = 'kick';
    const out = awayM > 17 ? drivers.goTo(car, PAN_MIDDLE.x, PAN_MIDDLE.y, 5)
      : gripCircle(car, 7, 13, PAN_MIDDLE, 0.08);
    return { ...out, throttle: Math.min(out.throttle, 0.4) };
  }
  if (memo.phase === 'kick') {
    if (Math.abs(slip) > 0.4) memo.phase = 'catch';
    return { steer: 0.6, throttle: 1 };
  }
  memo.calmS = Math.abs(slip) < 0.09 ? (memo.calmS ?? 0) + dt : 0;
  if (memo.calmS > 0.7) memo.phase = 'build';
  return { steer: slip * 1.6, throttle: 0, brake: speed > 8.5 && Math.abs(slip) < 0.2 ? 0.3 : 0 };
};
drive('adv1', 'two catches as the lines say', pan, { place: PAN });
// (put down on the pan at speed: the halves and the misses)
const SLIDING = { x: -100, y: 88, heading: 0, speed: 9, mem: { stopped: 1 } };
const kick = (after) => (car, t) => (t < 0.5 ? { steer: 0.6, throttle: 1, handbrake: 1 } : after);
drive('adv1', 'slides, stays on the gas', kick({ steer: 0.1, throttle: 0.8 }),
  { place: SLIDING });
drive('adv1', 'slides, off the gas, does not steer', () => ({ steer: 0 }), { maxS: 12,
  place: { ...SLIDING, speed: 14, slipRad: 1 } });
drive('adv1', 'spins the car', kick({ steer: 1, throttle: 0.8 }), { place: SLIDING });
drive('adv1', 'one catch, then a spin', kick({ steer: 1, throttle: 0.8 }), { place: { ...SLIDING,
  mem: { stopped: 1, catches: 1 } } });
drive('adv1', 'nearly caught, then a spin', kick({ steer: 1, throttle: 0.8 }), { place: {
  ...SLIDING, mem: { stopped: 1, nearCalm: 1 } } });
drive('adv1', 'drives round, never slides', (car) => gripCircle(car, 6.4, 13, PAN_MIDDLE,
  0.04), { place: PAN, maxS: 15 });

}

// ---------------------------------------------------------------- 2 HANDBRAKE TURNS
if (FIX.clearlessons) {
  // 2 as a lane: the same ways to lose a turn, down the screen
const box = drivers.laneDriver('good', 10);
/** The good driver, with its pedals changed for the seconds after the first pull. */
const afterPull = (change) => (car, t, memo) => {
  const out = box(car, t, memo);
  return memo.phase === 'pull' ? { ...out, ...change(t - memo.t0, out, car) } : out;
};
drive('adv2', 'good: left, then right', box);
drive('adv2', 'the wrong way round', drivers.laneDriver('wrong'));
drive('adv2', 'waits outside', drivers.laneDriver('lazy'));
drive('adv2', 'far too slow to pull', drivers.laneDriver('slow'));
// (just under the speed the pull needs, m/s)
const NEAR_PULL = NUM.L2_PULL_MPS - 0.1;
drive('adv2', 'a little too slow to pull', (car, t, memo) => {
  const out = box(car, t, memo);
  return car.y > LANE_LAY.pullY - 1 ? { steer: 0, throttle: 0.2,
    handbrake: speedOf(car) < NEAR_PULL ? 1 : 0,
    brake: speedOf(car) > NEAR_PULL ? 0.2 : 0 } : out;
}, { maxS: 12 });
drive('adv2', 'a little too slow, in the zone', () => ({ handbrake: 1 }), { maxS: 4,
  place: { x: LANE_LAY.x, y: LANE_LAY.pullY - 1, heading: Math.PI / 2, speed: NUM.L2_PULL_MPS - 0.4,
    mem: { stage: 1, turns: 0 } } });
drive('adv2', 'pulls, no gas after', (car, t, memo) => (memo.pulled || memo.phase === 'pull'
  ? { steer: (memo.pulled = true) && t - memo.t0 < 1 ? -1 : -0.2, throttle: 0,
    handbrake: t - memo.t0 < 0.3 ? 1 : 0 } : box(car, t, memo)), { maxS: 30 });
drive('adv2', 'pulls and gas, no lock', drivers.laneDriver('short'));
for (const throttle of [0, 0.4]) {
  drive('adv2', `pulls, then goes straight on, gas ${throttle}`, (car, t, memo) => {
    if (memo.phase !== 'pull') return box(car, t, memo);
    const age = t - memo.t0;
    return { steer: 0, handbrake: age < 0.3 ? 1 : 0, throttle: speedOf(car) < 3 ? throttle : 0,
      brake: age > 0.3 && speedOf(car) > 3 ? 0.8 : 0 };
  }, { maxS: 30 });
}
for (const [turned, label] of [[-1.4, 'nearly round, stops turning'], [-0.7, 'a third round']]) {
  drive('adv2', label, (car) => ({ throttle: speedOf(car) < 2 ? 0.3 : 0.21, brake: 0.2 }), {
    maxS: 13, place: { x: LANE_LAY.x, y: LANE_LAY.gateY + 12, heading: Math.PI / 2 + turned, speed: 1,
      mem: { stage: 1, pulled: 1, pulledAt: 0, turned, lastH: Math.PI / 2 + turned, gasS: 1 } } });
}
drive('adv2', 'nearly round, then straightens', afterPull((age) => (age > 1.2 && age < 3.4
  ? { steer: 0, throttle: 0.4 } : {})), { maxS: 30 });
drive('adv2', 'keeps the lock on', drivers.laneDriver('nocounter'));
drive('adv2', 'round, then waits', (car, t, memo) => (memo.phase === 'out' ? { brake: 1 }
  : box(car, t, memo)), { maxS: 30 });
drive('adv2', 'one turn, then too long outside', (car, t, memo) => (memo.turn === 1
  ? { brake: 1 } : box(car, t, memo)));
for (const offDeg of [70, 95]) {
  drive('adv2', `out of the gate ${offDeg} degrees crooked`, () => ({ steer: 0 }), { maxS: 4,
    place: { x: LANE_LAY.x, y: LANE_LAY.gateY + 1.5, heading: -Math.PI / 2 - offDeg * Math.PI / 180,
      speed: 6, slipRad: offDeg * Math.PI / 180, mem: { stage: 1, pulled: 1, pulledAt: 0,
        turned: -2.2, lastH: -Math.PI / 2 - offDeg * Math.PI / 180 } } });
}
drive('adv2', 'two cones down', box, { downFrom: 2 });
drive('adv2', 'three cones down', box, { downFrom: 3 });

  // (the ways out of the gate the area leaves open: crawling straight on with the gas, one turn then time)
  drive('adv2', 'pulls, crawls straight on with gas', (car, t, memo) => {
    if (memo.phase !== 'pull') return box(car, t, memo);
    const age = t - memo.t0;
    return { steer: 0, handbrake: age < 0.3 ? 1 : 0, throttle: speedOf(car) < 1.5 ? 0.5 : 0,
      brake: age > 0.3 && speedOf(car) > 1.5 ? 0.8 : 0 };
  }, { maxS: 30 });
  drive('adv2', 'one turn done, then waits at the start', () => ({ brake: 1 }), { maxS: 100,
    place: { mem: { turns: 1 } } });
  drive('adv2', 'lane: out of the area', drivers.laneDriver('wide'));
  drive('adv2', 'lane: the second turn left again', drivers.laneDriver('leftleft', 10));
} else {
const box = drivers.boxDriver('good');
/** The good driver, with its pedals changed for the seconds after the first pull. */
const afterPull = (change) => (car, t, memo) => {
  const out = box(car, t, memo);
  return memo.phase === 'pull' ? { ...out, ...change(t - memo.t0, out, car) } : out;
};
drive('adv2', 'good: left, then right', box);
drive('adv2', 'the wrong way round', drivers.boxDriver('wrong'));
drive('adv2', 'waits outside', drivers.boxDriver('lazy'));
drive('adv2', 'far too slow to pull', drivers.boxDriver('slowpull'));
// (just under the speed the pull needs, m/s)
const NEAR_PULL = NUM.L2_PULL_MPS - 0.1;
drive('adv2', 'a little too slow to pull', (car, t, memo) => {
  const out = box(car, t, memo);
  return car.x > (FIX.lessonpath ? BOX_LAY.pullX - 1 : BOX_LAY.gateX) ? { steer: 0, throttle: 0.2,
    handbrake: speedOf(car) < NEAR_PULL ? 1 : 0,
    brake: speedOf(car) > NEAR_PULL ? 0.2 : 0 } : out;
}, { maxS: 12 });
drive('adv2', 'a little too slow, in the zone', () => ({ handbrake: 1 }), { maxS: 4,
  place: { x: 127, y: 120, heading: 0, speed: NUM.L2_PULL_MPS - 0.4, mem: { stage: 1, turns: 0 } } });
drive('adv2', 'pulls, no gas after', (car, t, memo) => (memo.pulled || memo.phase === 'pull'
  ? { steer: (memo.pulled = true) && t - memo.t0 < 1 ? -1 : -0.2, throttle: 0,
    handbrake: t - memo.t0 < 0.3 ? 1 : 0 } : box(car, t, memo)), { maxS: 30 });
drive('adv2', 'pulls and gas, no lock', drivers.boxDriver('short'));
for (const throttle of [0, 0.4]) {
  drive('adv2', `pulls, then goes straight on, gas ${throttle}`, (car, t, memo) => {
    if (memo.phase !== 'pull') return box(car, t, memo);
    const age = t - memo.t0;
    return { steer: 0, handbrake: age < 0.3 ? 1 : 0, throttle: speedOf(car) < 3 ? throttle : 0,
      brake: age > 0.3 && speedOf(car) > 3 ? 0.8 : 0 };
  }, { maxS: 30 });
}
for (const [turned, label] of [[-1.4, 'nearly round, stops turning'], [-0.7, 'a third round']]) {
  drive('adv2', label, (car) => ({ throttle: speedOf(car) < 2 ? 0.3 : 0.21, brake: 0.2 }), {
    maxS: 13, place: { x: BOX_LAY.gateX + 12, heading: turned, speed: 1, mem: { stage: 1,
      pulled: 1, pulledAt: 0, turned, lastH: turned, gasS: 1 } } });
}
drive('adv2', 'nearly round, then straightens', afterPull((age) => (age > 1.2 && age < 3.4
  ? { steer: 0, throttle: 0.4 } : {})), { maxS: 30 });
drive('adv2', 'keeps the lock on', drivers.boxDriver('nocounter'));
drive('adv2', 'round, then waits', (car, t, memo) => (memo.phase === 'out' ? { brake: 1 }
  : box(car, t, memo)), { maxS: 30 });
drive('adv2', 'one turn, then too long outside', (car, t, memo) => (memo.turn === 1
  ? { brake: 1 } : box(car, t, memo)));
for (const offDeg of [70, 95]) {
  drive('adv2', `out of the gate ${offDeg} degrees crooked`, () => ({ steer: 0 }), { maxS: 4,
    place: { x: BOX_LAY.gateX + 1.5, heading: Math.PI - offDeg * Math.PI / 180, speed: 6,
      slipRad: offDeg * Math.PI / 180, mem: { stage: 1, pulled: 1, pulledAt: 0, turned: -2.2,
        lastH: Math.PI - offDeg * Math.PI / 180 } } });
}
drive('adv2', 'two cones down', box, { downFrom: 2 });
drive('adv2', 'three cones down', box, { downFrom: 3 });

}

// ---------------------------------------------------------------- 3 DRIFT CONTROL
const ring = drivers.ringDriver(12, 0.45, 'good', FIX.clearlessons ? 8.5 : 12);
/** The good driver until so many s of slide are held, then another way. */
const afterSlide = (heldS, after) => (car, t, memo, state) => (memo.over || (state.mem.chain ?? 0)
  > heldS ? { steer: 0, throttle: 0, ...after(car, memo.over ??= t, t) } : ring(car, t, memo, state));
const lap = (car) => {
  const ahead = Math.atan2(car.y - RING_LAY.y, car.x - RING_LAY.x) + 0.5;
  return drivers.goTo(car, RING_LAY.x + RING_LAY.R * Math.cos(ahead),
    RING_LAY.y + RING_LAY.R * Math.sin(ahead), 7);
};
drive('adv3', 'good', ring);
// (a spin inside the ring: put down sliding on the spot, with the slide held first or not)
if (FIX.clearlessons) {
  const ON_RING = { x: RING_LAY.x + RING_LAY.R, y: RING_LAY.y, heading: Math.PI / 2, speed: 8, slipRad: 1.4 };
  // (a spin held 1.5 s while moving: the physics stalls first, so the sample is fed)
  const SPUN = () => ({ x: RING_LAY.x + RING_LAY.R, y: RING_LAY.y, heading: 0, vx: 0, vy: 9 });
  drive('adv3', 'spins (fed)', () => ({}), { maxS: 5, feed: SPUN });
  drive('adv3', 'held the slide, then spins (fed)', () => ({}), { maxS: 5, feed: SPUN,
    place: { mem: { begun: 1, best: 2.4, chain: 2.4, slideS: 2.4 } } });
}
drive('adv3', 'too gentle, never slides', drivers.ringDriver(11, 'grip', 'lazy'));
drive('adv3', 'goes in too quickly, stays on the road', (car) => gripCircle(car, 12, RING_LAY.R, RING_LAY,
  0.05), { maxS: 15 });
drive('adv3', 'at a good speed, never turns in', (car) => gripCircle(car, 9.8, RING_LAY.R, RING_LAY,
  0.05), { maxS: 15 });
drive('adv3', 'spins at once', drivers.ringDriver(11, 'spin'));
drive('adv3', 'slides 0.3 s, then grips round', afterSlide(0.3, lap));
drive('adv3', 'slides 1 s, then grips round', afterSlide(1, lap));
drive('adv3', 'slides 1 s, grips, slides again', (() => {
  const first = afterSlide(1, lap);
  return (car, t, memo, state) => (memo.over && t - memo.over > 4
    ? ring(car, t, memo.second ??= {}, state) : first(car, t, memo, state));
})());
drive('adv3', 'slides 2.3 s, then grips round', afterSlide(2.3, lap));
drive('adv3', 'slides 4 s, then drives in a small circle', afterSlide(4, () => ({ steer: 1,
  throttle: 0.15 })));
drive('adv3', 'slides 2.3 s, then spins', afterSlide(2.3, () => ({ steer: -1, throttle: 1 })));
drive('adv3', 'slides 1 s, then stops', afterSlide(1, () => ({ brake: 1 })));
drive('adv3', 'slides 1 s, then runs wide', afterSlide(0.4, () => ({ steer: 0, throttle: 0.5 })));
const ROUND = { begun: 1, wt: 0, slideS: 0, chain: 0, gap: 1, orbitSigned: 5, last: NaN };
drive('adv3', 'round the island, hardly a slide', lap, { place: { mem: { ...ROUND, best: 0.3 } } });
drive('adv3', 'held it, not round in time', () => ({ brake: 0.1, throttle: 0.3 }), { place: {
  speed: 3, mem: { ...ROUND, orbitSigned: 3, wt: 89.5, best: 3.4 } } });
drive('adv3', 'sideways, too slow to count', () => ({ throttle: 0.4 }), { maxS: 4,
  place: { speed: 7.5, slipRad: 0.7, mem: { begun: 0 } } });
drive('adv3', 'seven cones down', ring, { downFrom: 7 });
drive('adv3', 'eight cones down', ring, { downFrom: 8 });

// ---------------------------------------------------------------- 4 NIGHT AND WET
if (FIX.clearlessons) {
  // 4 as one lap: three paces, no lights, out of the area, the box
  const lapOf = (pace, style) => drivers.lapDriver(NIGHT2_ROUTE, pace, style);
  drive('adv4', 'lap: calm', lapOf(8.9), { maxS: 140 });
  drive('adv4', 'lap: normal', lapOf(13.4), { maxS: 140 });
  drive('adv4', 'lap: quick', lapOf(17.9), { maxS: 140 });
  // the end of the lap: the car meets the box another way each time (as the old lap's were)
  const lapGood = lapOf(13.4);
  const atEnd = (after) => (car, t, memo) => (t > 30 && car.y > 76 && car.x < 4 && car.vy > -0.5
    ? after(car, memo, t) : lapGood(car, t, memo));
  const boxAt = NIGHT2_BOX.y - NIGHT2_BOX.len / 2;
  drive('adv4', 'stops short, rolls in', atEnd((car, memo) => {
    if (speedOf(car) < 0.3 && car.y < boxAt) memo.stopS = (memo.stopS ?? 0) + dt;
    return (memo.stopS ?? 0) > 2.5 ? { throttle: car.y < NIGHT2_BOX.y - 1 ? 0.25 : 0,
      brake: car.y < NIGHT2_BOX.y - 1 ? 0 : 1 } : { brake: car.y > boxAt - 14 ? 0.7 : 0 };
  }), { maxS: 140 });
  drive('adv4', 'stops just past, backs in', atEnd((car, memo) => {
    if (speedOf(car) < 0.3 && car.y > NIGHT2_BOX.y + 4) memo.stopS = (memo.stopS ?? 0) + dt;
    if ((memo.stopS ?? 0) > 2.5) return car.y > NIGHT2_BOX.y + 1 ? { reverse: 0.5 } : { brake: 1 };
    return { throttle: car.y < boxAt && speedOf(car) < 5 ? 0.3 : 0,
      brake: car.y > NIGHT2_BOX.y + 4.5 ? 1 : speedOf(car) > 6 ? 0.6 : 0 };
  }), { maxS: 140 });
  drive('adv4', 'rolls past slowly', atEnd((car) => ({ throttle: speedOf(car) < 3 ? 0.25 : 0,
    brake: speedOf(car) > 3.5 ? 0.6 : 0 })), { maxS: 140 });
  drive('adv4', 'goes past fast', atEnd(() => ({ throttle: 0.6 })), { maxS: 140 });
  drive('adv4', 'a crawl, out of time near the end', lapOf(4.6), { maxS: 140 });
  drive('adv4', 'out of time far from the end', (car, t, memo) => (t > 40 ? { brake: 1 }
    : lapGood(car, t, memo)), { maxS: 140 });
  drive('adv4', 'lap: no lights', (car, t, memo) => ({ ...lapOf(13.4)(car, t, memo), lights: false }),
    { maxS: 20 });
  drive('adv4', 'lap: off the road', () => ({ throttle: 0.6, steer: 0.3 }), { maxS: 20 });
  drive('adv4', 'the back steps out on the wet', () => ({ throttle: 0.2 }), { maxS: 4,
    place: { x: 60, y: 63.3, heading: Math.PI, speed: 12, slipRad: 0.45, isLit: true } });
} else {
const night = (style) => drivers.nightDriver(((auto) => (car) => auto.drive(car, dt))(
  createAutoDriver(drivers.routeSubtrack())), style);
const boxAt = NIGHT_BOX.y - NIGHT_BOX.len / 2;
/** The good driver until the box is near, then another way. */
const atBox = (after) => {
  const good = night('good');
  return (car, t, memo) => (t > 20 && car.x < 8 && car.y > 20 && car.vy > -0.5 ? after(car, memo, t)
    : good(car, t, memo));
};
drive('adv4', 'good', night('good'));
drive('adv4', 'no lights', night('nolights'));
drive('adv4', 'stops short, rolls in', atBox((car, memo, t) => {
  if (speedOf(car) < 0.3 && car.y < boxAt) memo.stopS = (memo.stopS ?? 0) + dt;
  return (memo.stopS ?? 0) > 2.5 ? { throttle: car.y < NIGHT_BOX.y - 1 ? 0.25 : 0,
    brake: car.y < NIGHT_BOX.y - 1 ? 0 : 1 } : { brake: car.y > boxAt - 14 ? 0.7 : 0 };
}));
drive('adv4', 'stops just past, backs in', atBox((car, memo) => {
  if (speedOf(car) < 0.3 && car.y > NIGHT_BOX.y + 4) memo.stopS = (memo.stopS ?? 0) + dt;
  if ((memo.stopS ?? 0) > 2.5) return car.y > NIGHT_BOX.y + 1 ? { reverse: 0.5 } : { brake: 1 };
  return { throttle: car.y < boxAt && speedOf(car) < 5 ? 0.3 : 0,
    brake: car.y > NIGHT_BOX.y + 1.5 ? 1 : speedOf(car) > 6 ? 0.6 : 0 };
}));
drive('adv4', 'rolls past slowly', atBox((car) => ({ throttle: speedOf(car) < 3 ? 0.25 : 0,
  brake: speedOf(car) > 3.5 ? 0.6 : 0 })));
drive('adv4', 'goes past fast', atBox(() => ({ throttle: 0.6 })));
drive('adv4', 'late, near the end', atBox((car) => ({ brake: 1 })));
drive('adv4', 'late, far from the end', (() => {
  const good = night('good');
  return (car, t, memo) => (t > 15 ? { brake: 1 } : good(car, t, memo));
})());
drive('adv4', 'leaves the route', (() => {
  const good = night('good');
  return (car, t, memo) => (t > 8 ? { steer: speedOf(car) > 4 ? 0.5 : 0.2,
    throttle: speedOf(car) < 7 ? 0.5 : 0 } : good(car, t, memo));
})(), { maxS: 40 });
drive('adv4', 'far off the route', () => ({}), { place: { x: 120, y: 120, isLit: true,
  mem: {} } });
drive('adv4', 'three cones down', night('good'), { downFrom: 3 });
drive('adv4', 'the back steps out on the wet', () => ({ throttle: 0.2 }), { maxS: 4,
  place: { x: 60, y: 60.2, heading: 0, speed: 12, slipRad: 0.45, isLit: true } });
drive('adv4', 'four cones down', night('good'), { downFrom: 4 });

}

// ---------------------------------------------------------------- the list
// (the ends the engine's own touch and reset rules give: the same tip for every lesson)
const ENGINE_TIPS = ['lesTipHit', 'lesTipReset', 'lesTipRolled'];
// (the words of the other setting of ?lessontips: LESSONTIPS=1 runs this check with it on)
const OTHERS = FIX.lessontips ? ['lesDriftOpen'] : ['lesDriftSlowIn', 'lesDriftQuick'];
// (?lessonpath: the lines of the lessons it rebuilt, and those it does not say; ?praise: its lines)
const PATH_IDEAS = ['lesPathOpen', 'lesPathFoot', 'lesPathBrake', 'lesPathBrakeP', 'lesPathEase',
  'lesPathGo', 'lesTipPath', 'lesTipPathCone', 'lesTipPathSlow', 'lesHbOpenP', 'lesHbOneOf',
  'lesHbZone', 'lesHbFasterP', 'lesHbOutP', 'lesCounterSkid', 'lesCounterDrift', 'lesCounterNight',
  'lesNightOpenP', 'lesNightP1', 'lesNightP2', 'lesNightP3', 'lesNightP5', 'lesNightP6'];
const PRAISE_IDEAS = ['lesPathBrakeP', 'lesDriftGood', 'lesNightHalf'];
const RETIRED = ['lesSkidOpen', 'lesSkidFoot', 'lesSkidBrake', 'lesSkidStopped', 'lesSkidSlide',
  'lesSkidPower', 'lesSkidInto', 'lesSkidCounter', 'lesSkidCaught1', 'lesSkidDone', 'lesTipSlow',
  'lesTipLate', 'lesTipCone', 'lesTipBarrier', 'lesTipSpun', 'lesTipCaught', 'lesNearLift',
  'lesHalfSpeed', 'lesHalfEarly', 'lesHalfBrake', 'lesHalfSteer', 'lesHalfStop', 'lesHalfCatch',
  'lesHalfCalm', 'lesHbOpen', 'lesHbFaster', 'lesHbOut', 'lesHbBack', 'lesDriftCounter',
  'lesNightOpen', 'lesNightLeft1', 'lesNightLeft2', 'lesNightBox'];
// (the lessons' say-at-a-pass lines are not said with ?praise)
const PRAISED_AT_PASS = ['lesDriftDone', 'lesNightDone', 'lesHbDone', 'lesSkidDone'];
// (?clearlessons: its new lines, and the lines of ?lessonpath it replaces)
const COURSE_IDEAS = ['lesWeaveOpen', 'lesWeaveBack', 'lesBoxOpen', 'lesHbSlow', 'lesRingOpen',
  'lesLapOpen', 'lesLapTime', 'lesLapRound', 'lesLapLong', 'lesLapPark', 'lesLapSpine', 'lesLapNow', 'lesTipArea'];
const RETIRED_COURSE = ['lesPathOpen', 'lesHbOpenP', 'lesHbZone', 'lesHbFasterP', 'lesNightOpenP',
  'lesNightP1', 'lesNightP2', 'lesNightP3', 'lesNightP5', 'lesNightRound1', 'lesNightAlong',
  'lesNightRound2', 'lesNightTime', 'lesTipTime', 'lesNearRoute', 'lesNearNightCone', 'lesTipRoute',
  'lesTipNightCone', 'lesTipPath', 'lesDriftOpen', 'lesDriftSlowIn', 'lesDriftQuick'];
const SKIPPED = [...OTHERS, ...(FIX.clearlessons ? [...RETIRED, ...RETIRED_COURSE] : [...COURSE_IDEAS,
  ...(FIX.lessonpath ? RETIRED : PATH_IDEAS)]),
  ...(FIX.praise ? (FIX.lessonpath ? ['lesPathBrake'] : []) : PRAISE_IDEAS),
  ...(FIX.praise ? PRAISED_AT_PASS : [])];
const lessonOf = { lesSkid: 'adv1', lesHb: 'adv2', lesDrift: 'adv3', lesNight: 'adv4' };
for (const idea of Object.keys(LESSON_LINES)) {
  const own = Object.keys(lessonOf).find((start) => idea.startsWith(start));
  if (SKIPPED.includes(idea) || (only && own && lessonOf[own] !== only)) continue;
  const how = ENGINE_TIPS.includes(idea) ? 'the engine\'s rule' : asked.get(idea);
  console.log([idea.padEnd(18), how ? 'asked' : 'NEVER ASKED', said.has(idea)
    || ENGINE_TIPS.includes(idea) ? 'SAID' : 'not said', how ?? ''].join(' | '));
  if (!how && !only) fails.push(`${idea}: never asked for`);
}
for (const fail of fails) console.log('FAIL ' + fail);
console.log(fails.length ? `${fails.length} FAILED` : 'OK');
process.exit(fails.length ? 1 : 0);

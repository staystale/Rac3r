// instructorcheck.mjs - THE ARDS INSTRUCTOR on seeded laps, node only (no browser). For each of
// the three ARDS circuits and each driver kind it drives one lap from the grid line, runs the
// instructor's cue logic (missions/instructor.ts) on what the car does against the AI's own
// speed plan, and prints: lap time, the count of each cue, the total, the shortest gap between
// cues (start to start, and end of one to start of the next), the longest time on screen.
// Drivers: ai = the game's AI at the ARDS difficulty (should draw praise or silence); slow = 68 %
// of the plan; late = a late braker (125 % of the plan into corners); coast = lifts and coasts;
// slide = full throttle, over-steered; traffic = the AI behind a car at 55 % of the plan.
// LENT=1: the test's own cars, levels and tyres. PRAISE=1: with ?praise (LENT too): on time for the
// target is said about half way by who is, and never by who is behind.
//   node tools/instructorcheck.mjs [leg: brands-snatch-indy|castle-cum|thruston] [kind]
import { makeCar, step, reset, PHYSICS_STEP_SECONDS } from '../src/vehicle.ts';
import * as L from '../src/lab.ts';
import { createAIDriver } from '../src/ai/circuit.ts';
import { aiTraits } from '../src/ai/traits.ts';
import { createInstructor } from '../src/missions/instructor.ts';
import { makePlanReader, isOffGround, slipDegOf } from '../src/missions/instructorplan.ts';
import { INSTRUCTOR_LINES } from '../src/missions/instructorlines.ts';
import { readingMs } from '../src/guideexaminer.ts';
import { ARDS_LEGS } from '../src/missions/ardsdata.ts';
import { lendTyre } from '../src/missions/lenttyre.ts';
import { levelMods } from '../src/carlevels.ts';
import { levelSpecOf } from '../src/levelspec.ts';

const LEGS = [['brands-snatch-indy', 'wrz-awd'], ['castle-cum', 'bmv-em5'],
  ['thruston', 'porch-911-992']];
const KINDS = ['ai', 'slow', 'late', 'coast', 'slide', 'traffic'];
const SEED = 7, IS_PRAISING = !!process.env.PRAISE, IS_LENT = IS_PRAISING || !!process.env.LENT;
const [onlyLeg, onlyKind] = process.argv.slice(2);
const IDEAS = Object.keys(INSTRUCTOR_LINES);

/** A seeded 0..1 source. */
function lcg(seed) {
  let state = seed >>> 0;
  return () => (state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296;
}

/** The controls of one driver kind: the AI's steering, its own pedals by the plan. */
function controls(kind, ai, plan, speed) {
  if (kind === 'ai' || kind === 'traffic') return ai;
  const ratio = plan.planMps > 0 ? speed / plan.planMps : 1;
  if (kind === 'slow') {
    return { ...ai, throttle: ratio < 0.68 ? 1 : 0, brake: ratio > 0.8 ? 0.6 : 0 };
  }
  // (late: the AI's braking cut to a third, throttle held while near the plan)
  if (kind === 'late') {
    return { ...ai, throttle: ratio < 1.3 ? 1 : ai.throttle, brake: ai.brake * 0.2 };
  }
  // (coast: lifts and rolls whenever it is over 60 % of the plan)
  if (kind === 'coast') return { ...ai, throttle: ratio < 0.6 ? 1 : 0 };
  // (slide: full throttle until 1.2 x the plan, the steering pushed 15 %)
  return { ...ai, steer: ai.steer * 1.15, throttle: ratio < 1.2 ? 1 : 0, brake: ai.brake * 0.5 };
}

/** Fits a leg's own levels and tyre, as the game lends the car. */
function lend(car, leg) {
  lendTyre(car.spec, leg.tyre);
  Object.assign(car.mods, levelMods(leg.car, leg.levels));
  Object.assign(car.spec, levelSpecOf(leg.car, leg.levels));
}

/** One lap. */
function lapOf(levelId, carId, kind) {
  L.setLevel(levelId);
  L.clearWear();
  const sub = L.LEVEL.subtrack, total = sub.totalDist;
  const leg = ARDS_LEGS.find((one) => one.levelId === levelId);
  const car = makeCar(IS_LENT ? leg.car : carId);
  if (IS_LENT) lend(car, leg);
  const start = L.onTrack(sub, total - 15, 0, {});
  reset(car, start.x, start.y, start.rot);
  const reader = makePlanReader(L.LEVEL, car.spec);
  const driver = createAIDriver(L.LEVEL, aiTraits(1, 0, 1, SEED));
  const rand = lcg(SEED);
  const instructor = createInstructor(rand, (text) => readingMs(text) / 1000);
  instructor.begin({ fromPits: false });
  let blocker = null, blockerDriver = null;
  if (kind === 'traffic') {
    blocker = makeCar(car.spec.id);
    const spot = L.onTrack(sub, total - 15 + 45, 0, {});
    reset(blocker, spot.x, spot.y, spot.rot);
    blockerDriver = createAIDriver(L.LEVEL, aiTraits(1, 1, 1, SEED));
  }
  let time = 0, isStarted = false, prevTrack = null, lapTime = null, sinceS = 0, travelled = 0;
  let throttle = 0, brake = 0, startS = 0, halfS = null;
  const ratios = [];
  while (time < 150 && lapTime === null) {
    L.applyGround(car, PHYSICS_STEP_SECONDS);
    const speed = Math.hypot(car.vx, car.vy);
    const view = reader.at(car.x, car.y);
    if (speed > 3 && view.planMps > 8) ratios.push(speed / view.planMps);
    const ai = driver.drive(car, PHYSICS_STEP_SECONDS, blocker ? { cars: [blocker] } : {});
    const ctl = controls(kind, ai, view, speed);
    throttle = ctl.throttle;
    brake = ctl.brake;
    step(car, ctl, PHYSICS_STEP_SECONDS);
    L.barrierClamp(car);
    L.solidClamp(car);
    if (blocker) {
      const seen = reader.at(blocker.x, blocker.y);
      const cap = blockerDriver.drive(blocker, PHYSICS_STEP_SECONDS);
      const slowCtl = Math.hypot(blocker.vx, blocker.vy) > 0.55 * seen.planMps
        ? { ...cap, throttle: 0, brake: 0 } : cap;
      L.applyGround(blocker, PHYSICS_STEP_SECONDS);
      step(blocker, slowCtl, PHYSICS_STEP_SECONDS);
      L.barrierClamp(blocker);
    }
    time += PHYSICS_STEP_SECONDS;
    if (!isStarted && speed > 0.8) {
      isStarted = true;
      startS = time;
    }
    sinceS += PHYSICS_STEP_SECONDS;
    if (sinceS >= 0.1) {
      instructor.step(sampleOf(car, blocker, reader, throttle, brake, isStarted, sinceS,
        IS_PRAISING ? { isPraising: true, ...(isStarted ? { lapClock: { lapS: time - startS,
          targetS: leg.targetS } } : {}) } : {}));
      sinceS = 0;
    }
    const track = L.querySubtrack(sub, car.x, car.y).trackDist;
    if (isStarted && prevTrack !== null) {
      let delta = track - prevTrack;
      if (delta < -total / 2) delta += total;
      if (delta > total / 2) delta -= total;
      travelled += delta;
    }
    prevTrack = track;
    if (travelled >= total / 2) halfS ??= time - startS;
    if (travelled >= total) lapTime = time;
  }
  ratios.sort((one, two) => one - two);
  const at = (share) => (ratios[Math.floor(ratios.length * share)] ?? 0).toFixed(2);
  const spread = `speed/plan p10 ${at(0.1)} p50 ${at(0.5)} p90 ${at(0.9)} max ${at(0.999)}`;
  return { lapTime, time, halfS, targetS: leg.targetS, log: instructor.state().log, spread };
}

/** A sample as the game's glue builds it. */
function sampleOf(car, blocker, reader, throttle, brake, isStarted, dt, praise) {
  const cosH = Math.cos(car.heading), sinH = Math.sin(car.heading);
  const cars = [];
  if (blocker) {
    const deltaX = blocker.x - car.x, deltaY = blocker.y - car.y;
    if (Math.abs(deltaX) < 30 && Math.abs(deltaY) < 30) {
      cars.push({ id: 0, alongM: deltaX * cosH + deltaY * sinH,
        lateralM: -deltaX * sinH + deltaY * cosH });
    }
  }
  const offWheels = (car.wheelSurf ?? []).filter((ground) => isOffGround(ground?.id)).length;
  return { dt, speedMps: Math.hypot(car.vx, car.vy), throttle, brake,
    wheelSpinMps: car.wheelSpin || 0, slipDeg: slipDegOf(car.vx, car.vy, car.heading),
    offRoadM: offWheels >= 2 ? 1 : 0, plan: reader.at(car.x, car.y), cars,
    isLapStarted: isStarted, ...praise, lapsTooSlow: 0, conesHit: 0 };
}

/** ?praise: BANG ON TIME for a lap well inside the target, never for one behind it. */
function checkClock(name, lapTime, targetS, counts, log, halfS) {
  const isInside = lapTime !== null && lapTime < targetS * 0.97, times = counts.praiseTime ?? 0;
  const isBehind = lapTime === null || lapTime > targetS * 1.05;
  const isOk = isInside ? times === 1 : !isBehind || times === 0;
  const saidS = log.find((cue) => cue.idea === 'praiseTime')?.fromS.toFixed(1) ?? '-';
  console.log(`  ${isOk ? 'ok  ' : 'FAIL'} ${name}: target ${targetS} s, half of the way at `
    + `${halfS?.toFixed(1)} s, on time said ${times} (at ${saidS} s)`);
  if (!isOk) process.exitCode = 1;
}

for (const [levelId, carId] of LEGS) {
  if (onlyLeg && onlyLeg !== levelId) continue;
  for (const kind of KINDS) {
    if (onlyKind && onlyKind !== kind) continue;
    const { lapTime, time, halfS, targetS, log, spread } = lapOf(levelId, carId, kind);
    const counts = Object.fromEntries(IDEAS.map((idea) => [idea,
      log.filter((cue) => cue.idea === idea).length]).filter(([, count]) => count));
    let minStart = Infinity, minRest = Infinity, maxShown = 0;
    log.forEach((cue, i) => {
      maxShown = Math.max(maxShown, cue.untilS - cue.fromS);
      if (i) {
        minStart = Math.min(minStart, cue.fromS - log[i - 1].fromS);
        minRest = Math.min(minRest, cue.fromS - log[i - 1].untilS);
      }
    });
    const fix = (value) => (Number.isFinite(value) ? value.toFixed(1) : '-');
    console.log(`${levelId} ${kind}: lap ${lapTime === null ? 'DNF ' + time.toFixed(0)
      : lapTime.toFixed(1)} s | cues ${log.length} ${JSON.stringify(counts)} | min gap start-start `
      + `${fix(minStart)} s, rest-start ${fix(minRest)} s | longest shown ${fix(maxShown)} s | ${spread}`);
    // (the late braker is warned all the way: no praise just after a warning)
    if (IS_PRAISING && kind !== 'late') checkClock(`${levelId} ${kind}`, lapTime, targetS, counts, log, halfS);
    if (process.env.LIST) {
      for (const cue of log) console.log(`    ${cue.fromS.toFixed(1)}  ${cue.idea}: ${cue.text}`);
    }
  }
}

// ---- the traffic cases: synthetic samples (a straight and a corner, a car ahead), the cue each
// should draw or not
function trafficCase(name, expect, planPatch, cars, seconds = 12) {
  const instructor = createInstructor(lcg(3), () => 3);
  instructor.begin({ fromPits: false });
  const plan = { index: 5, planMps: 40, cornerId: -1, apexIndex: -1, apexMps: 0, minAheadMps: 40,
    minAheadM: 110, radiusM: 1000, ...planPatch };
  for (let i = 0; i < seconds * 10; i++) {
    instructor.step({ dt: 0.1, speedMps: 30, throttle: 1, brake: 0, wheelSpinMps: 0, slipDeg: 0,
      offRoadM: 0, plan, cars, isLapStarted: true, lapsTooSlow: 0, conesHit: 0 });
  }
  const ideas = instructor.state().log.map((cue) => cue.idea).filter((idea) => idea !== 'timedLap');
  const ok = JSON.stringify(ideas) === JSON.stringify(expect);
  console.log(`case ${name}: ${ok ? 'ok' : 'FAIL'} (said ${JSON.stringify(ideas)})`);
  if (!ok) process.exitCode = 1;
}
if (!onlyLeg) {
  const behind = (alongM) => [{ id: 1, alongM, lateralM: 0 }];
  trafficCase('held up on a straight, room to pass', ['holdUp'], {}, behind(14));
  trafficCase('on a bumper on a straight: holdUp wins, no room cue', ['holdUp'], {}, behind(3));
  trafficCase('held up in a corner: no pass advice', [], { cornerId: 2, radiusM: 40 }, behind(14));
  trafficCase('held up before a corner: no pass advice', [],
    { minAheadMps: 15, minAheadM: 40 }, behind(14));
  trafficCase('on a bumper in a corner: give room', ['room'], { cornerId: 2, radiusM: 40 },
    behind(3));
  trafficCase('no traffic: silent', [], {}, []);
}

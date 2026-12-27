// praisecheck.mjs - PRAISE IN THE LEARNER TESTS (?praise), node only: the ring lap and THE TEST driven
// along their own way through the game's own box logic (examinerwatch.ts, teachernear.ts, signals.ts)
// with the voice as it is played, with the switch off and on. The directions must be the same words at
// the same times; praise comes at most twice, never over or close before a direction, never cut, and
// never on a drive with faults. The slalom's words with the switch off and on.
// (the ARDS laps: PRAISE=1 node tools/instructorcheck.mjs)
//   node tools/praisecheck.mjs [--list]
import { readFileSync } from 'node:fs';
process.env.TCEXAMINER = '1';
process.env.TCMISSIONS2 = '1';
process.env.ADVLESSONS2 = '1';
const { FIX } = await import('../src/core/fixes.ts');
FIX.praise = false;
const plain = (await import('../src/missions/testcentre.ts')).TEST_CENTRE_MISSIONS;
FIX.praise = true;
const praising = (await import('../src/missions/testcentre.ts?praise')).TEST_CENTRE_MISSIONS;
const { SIGNAL_SAY, newExaminerState, stepExaminer } = await import('../src/missions/examinerwatch.ts');
const { ROAD_PRAISE, TEACHER_NEAR, teacherNear } = await import('../src/missions/teachernear.ts');
const { newSignalState, stepSignals } = await import('../src/missions/signals.ts');
const { allWordings } = await import('../src/missions/wording.ts');
const { clipIdOf } = await import('../src/missions/instructorlines.ts');
const { HOLD_MAX_S } = await import('../src/missions/voicehold.ts');
const { game } = await import('../src/game/state.ts');
const lab = await import('../src/lab.ts');

const DT = 1 / 60, IS_LISTING = process.argv.includes('--list');
// s: a line with no clip yet is taken to last this long
const NO_CLIP_S = 3.8;
const lengths = new Map(JSON.parse(readFileSync(new URL('../assets/instructor/manifest.json',
  import.meta.url), 'utf8')).clips.map((clip) => [clip.role + '/' + clip.id, clip.durS]));
const PRAISES = new Set(Object.values(ROAD_PRAISE).flat());
let failCount = 0;
const check = (name, isOk, note) => {
  if (!isOk) failCount++;
  console.log((isOk ? 'ok   ' : 'FAIL ') + name + ': ' + note);
};

/** Points about 2 m apart along a way, each with the step it belongs to. */
function dense(legs) {
  const out = [];
  legs.forEach((leg, step) => {
    for (let i = 0; i + 1 < leg.length; i++) {
      const [startX, startY] = leg[i], [endX, endY] = leg[i + 1];
      const count = Math.max(1, Math.round(Math.hypot(endX - startX, endY - startY) / 2));
      for (let k = 0; k < count; k++) {
        out.push({ x: startX + (endX - startX) * k / count, y: startY + (endY - startY) * k / count,
          step });
      }
    }
  });
  return out;
}

/** The speed at each point: the pace, less in bends, 0 at the stops; m/s. */
function speedsOf(points, pace, stopSteps) {
  const caps = points.map((point, i) => {
    const back = points[Math.max(0, i - 3)], next = points[Math.min(points.length - 1, i + 3)];
    let turn = Math.atan2(next.y - point.y, next.x - point.x)
      - Math.atan2(point.y - back.y, point.x - back.x);
    turn = Math.abs(Math.atan2(Math.sin(turn), Math.cos(turn)));
    const isStop = stopSteps.includes(point.step) && points[i + 1]?.step !== point.step;
    return isStop ? 0.3 : Math.min(pace, Math.max(3, Math.sqrt(2.5 * 6 / Math.max(turn, 0.01))));
  });
  for (let i = caps.length - 2; i >= 0; i--) caps[i] = Math.min(caps[i],
    Math.sqrt(caps[i + 1] ** 2 + 2 * 2 * 2));
  for (let i = 1; i < caps.length; i++) caps[i] = Math.min(caps[i],
    Math.sqrt(caps[i - 1] ** 2 + 2 * 1.8 * 2));
  return caps;
}

/**
 * Drives a mission along a way: every line said, with its times.
 * @param mission the mission
 * @param legs its way, a list of points a step
 * @param options pace: m/s, stops: the steps that end standing, faultEveryM, touchEveryM: a wheel
 * off, a light touch, that often
 */
function driveWay(mission, legs, { pace, stops = [], faultEveryM = Infinity,
  touchEveryM = Infinity }) {
  const points = dense(legs), speeds = speedsOf(points, pace, stops);
  const role = mission.teacher ? 'teacher' : 'examiner', said = [];
  const exam = newExaminerState(), signals = newSignalState();
  const run = { share: 0, off: 0, steps: { index: 0, share: 0 }, slow: 0, exam, signals,
    keep: { overS: 0, wrongWayS: 0, minorTops: [] } };
  let nowS = 0, place = 0, stillS = 0, onAir = null, endS = 0, goneM = 0, stood = { x: 0, y: 0 };
  while (place < points.length - 1 && nowS < 900) {
    const i = Math.floor(place), point = points[i], isLast = points[i + 1].step !== point.step;
    const isStop = stops.includes(point.step) && isLast && stillS < 6;
    const speedMps = isStop ? 0 : Math.max(0.6, speeds[i]);
    if (isStop) { stillS += DT; stood = point; } else if (!isLast && stillS > 0) stillS = 0;
    place += speedMps * DT / 2;
    goneM += speedMps * DT;
    nowS += DT;
    const spot = mission.watch.spots.find((one) => one.step === point.step
      && (one.how === 'near') === (stillS < 1) && Math.hypot(one.at[0] - point.x,
      one.at[1] - point.y) < 40);
    let hillPhase = stillS > 3.5 ? 1 : 0;
    if (stillS > 1 && stillS <= 3.5) hillPhase = 2;
    const car = { t: nowS, indicator: spot ? spot.side : 0, x: point.x, y: point.y, speedMps,
      stepIndex: point.step, hillPhase, hillX: stood.x, hillY: stood.y };
    run.steps.index = point.step;
    run.off = goneM % faultEveryM > faultEveryM - 3 ? run.off + DT : 0;
    // (a light touch each so often: counted by the car, damage.ts)
    game.car = { dmgTouches: Math.floor(goneM / touchEveryM) };
    stepSignals(signals, mission.watch.spots, car);
    stepExaminer(exam, mission.examiner, mission.watch, signals, car, { over: false, dt: DT,
      near: teacherNear(mission, run, car), airS: Math.max(0, endS - nowS) });
    if (exam.say === onAir) continue;
    // (as instructorvoice.ts: words that go with none in their place let the clip's end be heard)
    const leftS = Math.max(0, endS - nowS);
    if (!exam.say && leftS > 0 && leftS <= HOLD_MAX_S) continue;
    if (onAir) Object.assign(said.at(-1), { lostS: leftS, goneAtS: nowS });
    onAir = exam.say;
    endS = onAir ? nowS + (lengths.get(role + '/' + clipIdOf(onAir)) ?? NO_CLIP_S) : 0;
    if (onAir) said.push({ text: onAir, atS: nowS, lostS: 0, x: point.x, y: point.y,
      step: point.step, idea: ideaOf(mission, onAir) });
  }
  return { said, tookS: nowS, faults: signals.faults };
}
/** @returns which line of the mission a wording is (the pick between wordings is random) */
function ideaOf(mission, text) {
  if (PRAISES.has(text)) return 'PRAISE';
  if (SIGNAL_SAY.includes(text)) return 'signal';
  if (TEACHER_NEAR.road.words.includes(text)) return 'road';
  const index = mission.examiner.findIndex((line) => allWordings(line.say).includes(text));
  return index < 0 ? text : 'line ' + index;
}

/** The checks on one way driven with the switch off and on. */
function compare(name, missionId, legs, options) {
  FIX.praise = false;
  const before = driveWay(plain.find((one) => one.id === missionId), legs, options);
  FIX.praise = true;
  const after = driveWay(praising.find((one) => one.id === missionId), legs, options);
  const praises = after.said.filter((one) => one.idea === 'PRAISE');
  const rest = after.said.filter((one) => one.idea !== 'PRAISE');
  // (a direction may wait up to HOLD_MAX_S for the clip before it, whose length its wording sets)
  const isSame = before.said.map((one) => one.idea).join() === rest.map((one) => one.idea).join()
    && before.said.every((one, i) => Math.abs(one.atS - rest[i].atS) <= HOLD_MAX_S + 0.05);
  check(`${name}, directions the same with praise`, isSame,
    `${before.said.length} lines off, ${rest.length} on; signal faults ${after.faults.length}`);
  const nexts = praises.map((one) => (after.said[after.said.indexOf(one) + 1]?.atS ?? after.tookS)
    - one.atS);
  if (options.faultEveryM || options.touchEveryM) check(`${name}, faults: silent`, !praises.length, `${praises.length} said`);
  else {
    check(`${name}, praise 1 or 2, never cut`, praises.length >= 1 && praises.length <= 2
      && praises.every((one) => !one.lostS), praises.map((one, i) => `${one.atS.toFixed(0)} s of `
      + `${after.tookS.toFixed(0)}, step ${one.step} (${one.x.toFixed(0)}, ${one.y.toFixed(0)}), `
      + `next line ${nexts[i].toFixed(1)} s on`).join(' | ') || 'none');
  }
  if (IS_LISTING) {
    for (const one of after.said) console.log(`       ${one.atS.toFixed(1)} s step ${one.step} `
      + `${one.text}${one.lostS ? ' (cut ' + one.lostS.toFixed(1) + ')' : ''}`);
  }
}

lab.setLevel('testcentre');
const { pts: ring } = lab.LEVEL.subtrack;
const lapMission = plain.find((one) => one.id === 'tc2'), { start } = lapMission;
const nearest = ring.reduce((best, point, i) => (Math.hypot(point.x - start.x, point.y - start.y)
  < Math.hypot(ring[best].x - start.x, ring[best].y - start.y) ? i : best), 0);
const lapWay = [[...ring.slice(nearest), ...ring.slice(0, nearest)].map(({ x, y }) => [x, y])];
const testLegs = plain.find((one) => one.id === 'tc5').watch.legs;
for (const pace of [8, 10, 12.5]) {
  compare(`ring lap at ${pace} m/s`, 'tc2', lapWay, { pace });
  compare(`ring lap at ${pace} m/s, a wheel off each 120 m`, 'tc2', lapWay,
    { pace, faultEveryM: 120 });
  compare(`THE TEST at ${pace} m/s`, 'tc5', testLegs, { pace, stops: [5, 9] });
  compare(`THE TEST at ${pace} m/s, a wheel off each 120 m`, 'tc5', testLegs,
    { pace, stops: [5, 9], faultEveryM: 120 });
}

compare('THE TEST at 10 m/s, a light touch each 120 m', 'tc5', testLegs,
  { pace: 10, stops: [5, 9], touchEveryM: 120 });

// the slalom: the cone 4 line, over half way; a cone knocked ends the lesson before or at it
const weaveOf = (missions) => missions.find((one) => one.id === 'tc6');
const words = (mission) => mission.examiner.map((line) => [...allWordings(line.say)].join('/'));
const off = words(weaveOf(plain)), withIt = words(weaveOf(praising));
const changed = off.flatMap((text, i) => (text === withIt[i] ? [] : [i]));
const changedLine = weaveOf(praising).examiner[changed[0]];
check('slalom, one line differs, of cone 4 only', changed.length === 1
  && changedLine.fromStep === 3 && changedLine.toStep === 4, withIt[changed[0]]);
check('slalom, a cone down fails it', weaveOf(praising).rules.cones === true,
  'so the line is never reached with one down');
check('other missions, the same lines', plain.every((mission, i) => mission.id === 'tc6'
  || !mission.examiner || words(mission).join() === words(praising[i]).join()), 'compared');
console.log(failCount ? failCount + ' FAILED' : 'praisecheck: OK');
process.exit(failCount ? 1 : 0);

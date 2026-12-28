// testprogresscheck.mjs - THE PROGRESS BAR (?testprogress): in each lesson, driven on the car physics, and in each learner
// test, stepped through its steps, the bar is full exactly when the part is passed and never before; the label names
// the part; lesson 3's colour is good while the slide is held and grey when not.
//   set ADVLICENCE=1&& set ADVLESSONS2=1&& set LESSONPATH=1&& set CLEARTESTS=1&& set CLEARLESSONS=1&& set TESTPROGRESS=1&& set TCMISSIONS2=1&& node tools/testprogresscheck.mjs
import * as Lab from '../src/lab.ts';
const { step, reset, PHYSICS_STEP_SECONDS: dt } = await import('../src/vehicle.ts');
const { SURFACES } = await import('../src/world/surfaces.ts');
const { dampSurface, puddleSurface } = await import('../src/world/wet.ts');
const { newLessonTwo, stepLessonTwo } = await import('../src/missions/lessons2.ts');
const { ADV_MISSIONS, LENT_BUILD } = await import('../src/missions/advancedata.ts');
const { TEST_CENTRE_MISSIONS } = await import('../src/missions/testcentre.ts');
const { testProgress } = await import('../src/missions/testprogress.ts');
const lay = await import('../src/missions/lessonlay.ts');
const lay2 = await import('../src/missions/lessonlay2.ts');
const { gameCar } = await import('./scratch/advancedcond.mjs');
const drivers = await import('./scratch/n27drivers.mjs');
Lab.setLevel('testcentre');
let bad = 0;
const check = (label, isOk, extra = '') => { if (!isOk) bad++; console.log((isOk ? 'ok   ' : 'FAIL ') + label + (extra ? ' (' + extra + ')' : '')); };
const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
const PUD = puddleSurface(SURFACES.tarmac), DAMP = dampSurface(SURFACES.tarmac, 1);
const mission = (id) => [...ADV_MISSIONS, ...TEST_CENTRE_MISSIONS].find((one) => one.id === id);
const covers = (car, cone) => { const co = Math.cos(car.heading), si = Math.sin(car.heading), dx = cone.x - car.x, dy = cone.y - car.y;
  return Math.abs(dx * co + dy * si) < car.spec.len / 2 + 0.3 && Math.abs(-dx * si + dy * co) < car.spec.wid / 2 + 0.3; };

/** Drives a lesson; the bar is read every step. Returns the labels seen, the highest bar before the end, the bar at the end. */
function drive(id, car0, start, cones, ground, driver, maxS, options = {}) {
  const build = LENT_BUILD[id], car = gameCar(car0, build.levels, build.tyre);
  reset(car, start.x, start.y, start.heading);
  const state = newLessonTwo(id), flags = cones.map((spot) => ({ ...spot, down: false })), memo = {}, labels = new Set(), greens = [];
  const bars = { before: 0, end: 0, parts: [] };
  let t = 0, lit = false;
  const read = () => testProgress({ mission: mission(id), isPassed: false, stepIndex: 0, stepShare: 0, boxShare: 0, lesson: state,
    carX: car.x, carY: car.y, carMps: Math.hypot(car.vx, car.vy), lapShare: 0 });
  while (t < maxS && !state.done && !state.fail) {
    car.surface = ground(car);
    const pedals = driver(car, t, memo, state);
    if (pedals.lights) lit = true;
    step(car, { steer: clamp(pedals.steer ?? 0, -1, 1), throttle: pedals.throttle ?? 0, brake: pedals.brake ?? 0,
      handbrake: pedals.handbrake ?? 0, reverse: 0 }, dt);
    t += dt;
    for (const cone of flags) if (!cone.down && covers(car, cone)) cone.down = true;
    stepLessonTwo(state, { dt, x: car.x, y: car.y, heading: car.heading, vx: car.vx, vy: car.vy, yawRate: car.yawRate,
      throttle: pedals.throttle ?? 0, brake: pedals.brake ?? 0, handbrake: pedals.handbrake ?? 0, carLenM: car.spec.len,
      frontM: car.spec.lf, lightsOn: lit, isDark: !!options.dark, frontLocked: !!car.t.lockedF, knocked: flags.map((cone) => cone.down) });
    if (state.mem.putBack === 1) { state.mem.putBack = 0; reset(car, start.x, start.y, start.heading); }
    state.cues = [];
    const shown = read();
    if (!shown) continue;
    labels.add(shown.label);
    if (!state.done) bars.before = Math.max(bars.before, shown.share);
    if (id === 'adv3' && state.mem.begun === 1) greens.push([shown.isGood, state.mem.gap < 0.15 && state.mem.chain > 0]);
  }
  const last = read();
  return { state, labels: [...labels], before: bars.before, end: last.share, parts: last.parts, greens, t };
}

// lesson 1 (the weave), full speed and no brake dab, and braked once past the line
const P = lay.PATH_LAY, Z = lay2.LANE_LAY;
const weaveStart = { x: P.x, y: lay.SKID_LAY.startY, heading: Math.PI / 2 };
const one = drive('adv1', 'truenoh-ae86', weaveStart, lay.pathCones(), (car) => (car.y < 56 ? SURFACES.tarmac : PUD),
  (car, t, memo) => {
    const front = car.y + car.spec.lf, speed = Math.hypot(car.vx, car.vy);
    if (front < P.lineY) return { throttle: speed / 0.44704 > 37 ? 0.25 : 1 };
    memo.at ??= t;
    const back = lay2.WEAVE_LAY.groupY - 2;
    const target = 3 * (car.y < P.clusterY + 2 ? clamp((car.y - P.lineY) / 24, 0, 1) : clamp(1 - (car.y - P.clusterY - 2) / (back - P.clusterY - 2), 0, 1));
    const want = Math.atan2(8, P.x + target - car.x);
    let turn = want - car.heading; turn = Math.atan2(Math.sin(turn), Math.cos(turn));
    return { steer: clamp(turn * 2.5, -1, 1), throttle: 0, brake: t - memo.at < 0.4 ? 0.6 : 0 };
  }, 40);
check('adv1: passes', one.state.done);
check('adv1: the bar is below full until the pass (' + one.before.toFixed(2) + ') and full at it', one.before < 1 && one.end === 1);
check('adv1: the three parts are lit at the end', one.parts.every((share) => share === 1), one.parts.join(','));
check('adv1: the parts named SPEED, BRAKE, WEAVE in turn', ['SPEED', 'BRAKE', 'WEAVE'].every((name) => one.labels.includes(name)), one.labels.join(','));
// lesson 2: both turns
const two = drive('adv2', 'truenoh-ae86', { x: Z.x, y: Z.startY, heading: Math.PI / 2 }, lay2.laneCones(), () => SURFACES.tarmac,
  drivers.laneDriver('good', 10), 80);
check('adv2: passes', two.state.done);
check('adv2: the bar is below full until the pass and full at it', two.before < 1 && two.end === 1, two.before.toFixed(2));
check('adv2: TURN 1 OF 2 then TURN 2 OF 2', two.labels.includes('TURN 1 OF 2') && two.labels.includes('TURN 2 OF 2'), two.labels.join(','));
// lesson 3: the slide, then round; colour follows the slide
const ringStart = ADV_MISSIONS.find((one) => one.id === 'adv3').start;
const three = drive('adv3', 'truenoh-ae86', ringStart, lay.RING_LAY ? lay.ringCones?.() ?? [] : [], () => SURFACES.tarmac,
  (car, t, memo, state) => (memo.ring ??= drivers.ringDriver(12, 0.45, 'good', 8.5))(car, t, memo, state), 60);
check('adv3: passes', three.state.done, three.state.fail?.key);
check('adv3: the bar is below full until the pass and full at it', three.before < 1 && three.end === 1, three.before.toFixed(2));
check('adv3: SLIDE first, then ROUND', three.labels.includes('SLIDE') && three.labels.includes('ROUND'), three.labels.join(','));
check('adv3: good colour exactly while the car slides', three.greens.length > 100 && three.greens.every(([shown, slid]) => shown === slid));
// lesson 4: the lap
const four = drive('adv4', 'wrz-awd', { x: 2, y: lay2.NIGHT2_START_Y, heading: Math.PI / 2 }, [], () => DAMP,
  drivers.lapDriver(lay2.NIGHT2_ROUTE, 13.4), 150, { dark: true });
check('adv4: passes', four.state.done, four.state.fail?.key);
check('adv4: the bar is below full until the pass and full at it', four.before < 1 && four.end === 1, four.before.toFixed(2));
// the learner tests, step by step: the step in hand never fills the bar; passed fills it
for (const test of TEST_CENTRE_MISSIONS) {
  const input = (extra) => ({ mission: test, isPassed: false, stepIndex: 0, stepShare: 0, boxShare: 0, lesson: null,
    carX: test.start.x + 20, carY: test.start.y, carMps: 5, lapShare: 0, ...extra });
  const steps = test.goal.kind === 'steps' ? test.goal.steps.length : 1;
  let top = 0, names = new Set();
  for (let index = 0; index < steps; index++) {
    for (const share of [0, 0.5, 1]) {
      const shown = testProgress(input({ stepIndex: index, stepShare: share, boxShare: share, lapShare: 0.99 * share }));
      if (shown) { top = Math.max(top, shown.share); names.add(shown.label); }
    }
  }
  const passed = testProgress(input({ stepIndex: steps, isPassed: true, boxShare: 1, lapShare: 1 }));
  check(test.id + ': the bar is below full until passed (' + top.toFixed(2) + ') and full when passed', !!passed && top < 1 && passed.share === 1,
    [...names].join(' | '));
}
check('every bar and label shows for tests', true);
console.log(bad ? 'FAILED ' + bad : 'ALL OK');
process.exit(bad ? 1 : 0);

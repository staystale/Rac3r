// clearlessonscheck.mjs - THE LESSONS AS A TRAINING COURSE (?clearlessons), the rules the owner asked for, on the car
// physics: each lesson's area fails when left, every lesson ends on contact (and a hit raises it), lesson 1's weave
// passes at 35 and 39 mph and fails straight on, lesson 2's second turn is right-handed, lesson 4's calls come
// before each turn at 20, 30 and 40 mph, and its lap passes at three paces.
//   set ADVLICENCE=1&& set ADVLESSONS2=1&& set LESSONPATH=1&& set CLEARTESTS=1&& set CLEARLESSONS=1&& node tools/clearlessonscheck.mjs
import * as Lab from '../src/lab.ts';
const { step, reset, PHYSICS_STEP_SECONDS: dt } = await import('../src/vehicle.ts');
const { SURFACES } = await import('../src/world/surfaces.ts');
const { dampSurface, puddleSurface } = await import('../src/world/wet.ts');
const { newLessonTwo, stepLessonTwo } = await import('../src/missions/lessons2.ts');
const { isInArea } = await import('../src/missions/lessonarea.ts');
const { ADV_MISSIONS, LENT_BUILD } = await import('../src/missions/advancedata.ts');
const { LESSON_FAILS } = await import('../src/missions/lessoncore.ts');
const lay = await import('../src/missions/lessonlay.ts');
const lay2 = await import('../src/missions/lessonlay2.ts');
const { FIX } = await import('../src/core/fixes.ts');
const { gameCar } = await import('./scratch/advancedcond.mjs');
const drivers = await import('./scratch/n27drivers.mjs');
Lab.setLevel('testcentre');
if (!FIX.clearlessons) { console.log('?clearlessons is off: nothing to check'); process.exit(0); }
let bad = 0;
const check = (label, isOk, extra = '') => { if (!isOk) bad++; console.log((isOk ? 'ok   ' : 'FAIL ') + label + (extra ? ' (' + extra + ')' : '')); };
const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
const PUD = puddleSurface(SURFACES.tarmac), DAMP = dampSurface(SURFACES.tarmac, 1);
const covers = (car, cone) => { const co = Math.cos(car.heading), si = Math.sin(car.heading), dx = cone.x - car.x, dy = cone.y - car.y;
  return Math.abs(dx * co + dy * si) < car.spec.len / 2 + 0.3 && Math.abs(-dx * si + dy * co) < car.spec.wid / 2 + 0.3; };

/** Drives a lesson with a driver on the car physics; returns the end, the cues with where the car was. */
function run(id, car0, start, cones, ground, driver, maxS, options = {}) {
  const build = LENT_BUILD[id], car = gameCar(car0, build.levels, build.tyre);
  reset(car, start.x, start.y, start.heading);
  const state = newLessonTwo(id), flags = cones.map((spot) => ({ ...spot, down: false })), memo = {}, cues = [];
  let t = 0, lit = false;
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
    for (const cue of state.cues) cues.push({ idea: cue.idea, t, x: car.x, y: car.y, mps: Math.hypot(car.vx, car.vy) });
    state.cues = [];
  }
  return { state, cues, t, end: state.done ? 'TICK' : state.fail ? state.fail.key : 'NOT ENDED' };
}

// ---- 1. the area of each lesson: a point just inside passes, one past the margin fails; the lesson ends at once
const P = lay.PATH_LAY, Z = lay2.LANE_LAY, R = lay.RING_LAY;
const AREAS = [['adv1', [P.x + 2, 70], [P.x + 9, 70]], ['adv2', [Z.x + 14, 120], [Z.x + 22, 120]],
  ['adv3', [R.x + 30, R.y], [R.x + 36, R.y]], ['adv4', [2, 100], [14, 100]]];
for (const [id, inside, outside] of AREAS) {
  check(id + ': inside the area', isInArea(id, ...inside));
  check(id + ': outside the area', !isInArea(id, ...outside));
  const state = newLessonTwo(id);
  stepLessonTwo(state, { dt, x: outside[0], y: outside[1], heading: 0, vx: 0, vy: 0, yawRate: 0, throttle: 0, brake: 0,
    handbrake: 0, carLenM: 4, lightsOn: true, isDark: false, knocked: [] });
  check(id + ': one step outside ends it', state.fail?.key === 'area', state.fail?.why);
}
// ---- 1b. any touch ends a lesson (the game's touch count rising), and a steady count does not
for (const [id, inside] of AREAS.map(([name, spot]) => [name, spot])) {
  const sample = (touches) => ({ dt, x: inside[0], y: inside[1], heading: 0, vx: 0, vy: 0, yawRate: 0, throttle: 0, brake: 0,
    handbrake: 0, carLenM: 4, lightsOn: true, isDark: false, knocked: [], touches });
  const calm = newLessonTwo(id), hit = newLessonTwo(id);
  stepLessonTwo(calm, sample(3)); stepLessonTwo(calm, sample(3)); stepLessonTwo(hit, sample(3)); stepLessonTwo(hit, sample(4));
  check(id + ': a steady touch count does not end it', !calm.fail, calm.fail?.key);
  check(id + ': one more touch ends it as a contact', hit.fail?.key === 'contact', hit.fail?.key);
}
// ---- 2. a hit ends every lesson (the engine's contact rule, the lesson's own tip); the game test n67-contact proves a sign hit counts
for (const mission of ADV_MISSIONS) {
  check(mission.id + ': contact ends it (rule on, a fail way for it)', mission.rules.contact === true && !!LESSON_FAILS[mission.id].contact);
}
// ---- 3. lesson 1 as the weave
const weaveStart = { x: P.x, y: lay.SKID_LAY.startY, heading: Math.PI / 2 };
const weaveCones = lay.pathCones();
const weave = (style, opts) => run('adv1', 'truenoh-ae86', weaveStart, weaveCones, (car) => (car.y < 56 ? SURFACES.tarmac : PUD),
  (car, t, memo) => {
    const front = car.y + car.spec.lf, speed = Math.hypot(car.vx, car.vy);
    if (front < P.lineY) return { throttle: opts.mph && speed / 0.44704 > opts.mph ? 0.25 : 1 };
    memo.at ??= t;
    const since = t - memo.at, back = lay2.WEAVE_LAY.groupY - 2;
    const target = (posY) => (style === 'straight' ? 0 : style === 'stayout' ? 3 * clamp((posY - P.lineY) / 24, 0, 1)
      : 3 * (posY < P.clusterY + 2 ? clamp((posY - P.lineY) / 24, 0, 1) : clamp(1 - (posY - P.clusterY - 2) / (back - P.clusterY - 2), 0, 1)));
    const want = Math.atan2(8, P.x + target(car.y + 8) - car.x);
    let turn = want - car.heading; turn = Math.atan2(Math.sin(turn), Math.cos(turn));
    return { steer: clamp(turn * 2.5, -1, 1), throttle: 0, brake: opts.dab && since < opts.dab ? 0.35 : 0 };
  }, 40);
for (const mph of [35, 39]) {
  check('adv1: weave at ' + mph + ' mph, no brake', weave('good', { mph }).end === 'TICK');
  check('adv1: weave at ' + mph + ' mph, brake then weave', weave('good', { mph, dab: 0.4 }).end === 'TICK');
}
check('adv1: straight into the cluster fails', weave('straight', { mph: 39 }).end === 'cone');
check('adv1: out round the cluster and staying out fails (a group cone)', weave('stayout', { mph: 39 }).end === 'cone');
// ---- 4. lesson 2: the second turn is right-handed, left twice fails, the slow pull is told
const laneStart = { x: Z.x, y: Z.startY, heading: Math.PI / 2 }, laneCones = lay2.laneCones();
const lane = (style) => run('adv2', 'truenoh-ae86', laneStart, laneCones, () => SURFACES.tarmac, drivers.laneDriver(style, 10), 80);
const both = lane('good');
check('adv2: left then right passes', both.end === 'TICK');
check('adv2: the first turn is said "1 OF 2 DONE"', both.cues.some((cue) => cue.idea === 'lesHbOneOf'));
check('adv2: the second turn is told as the right', both.cues.some((cue) => cue.idea === 'lesHbRight'));
check('adv2: left twice fails the second turn as the wrong way', lane('leftleft').end === 'way');
check('adv2: a first turn to the right fails', lane('wrong').end === 'way');
check('adv2: a slow pull is told TOO SLOW', lane('slow').cues.some((cue) => cue.idea === 'lesHbSlow'));
// ---- 5. lesson 4: the calls come before each turn at 20, 30 and 40 mph
const lapStart = { x: 2, y: lay2.NIGHT2_START_Y, heading: Math.PI / 2 };
for (const [mph, mps] of [[20, 8.94], [30, 13.41], [40, 17.88]]) {
  const lap = run('adv4', 'wrz-awd', lapStart, [], () => DAMP, drivers.lapDriver(lay2.NIGHT2_ROUTE, mps), 150, { dark: true });
  check('adv4: the lap passes at the ' + mph + ' mph pace', lap.end === 'TICK', lap.end + ' ' + lap.t.toFixed(0) + ' s');
  for (const turn of lay2.NIGHT2_TURNS) {
    const ahead = lap.cues.find((cue) => cue.idea === turn.idea);
    const gapM = ahead ? Math.hypot(ahead.x - turn.at[0], ahead.y - turn.at[1]) : 0;
    check('adv4: ' + mph + ' mph, ' + turn.idea + ' is said at least 40 m and 4 s before the turn', !!ahead && gapM >= 40
      && gapM / Math.max(1, ahead.mps) >= 4, ahead ? gapM.toFixed(0) + ' m, ' + (gapM / Math.max(1, ahead.mps)).toFixed(1) + ' s' : 'never said');
  }
  check('adv4: ' + mph + ' mph, LEFT NOW is said before each turn', lap.cues.filter((cue) => cue.idea === 'lesLapNow').length >= 4);
}
console.log(bad ? bad + ' FAILED' : 'ALL OK');
process.exit(bad ? 1 : 0);

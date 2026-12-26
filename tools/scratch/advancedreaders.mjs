// advancedreaders.mjs - EVERY TICK AND NO-TICK OF THE ADVANCED LICENCE, THROUGH THE REAL READER
// (src/missions/advanced.ts) on the game's car physics (vehicle.ts): scripted drivers on the Test
// Centre's own numbers (the wet pan at -100,95 r 40 mu 0.72, the dry apron, Park Street at night in
// the rain). Prints each case and EXPECTED / GOT; exits 1 when any differs.
// node tools/scratch/advancedreaders.mjs [adv1|adv2|adv3|adv4]
const { makeCar, step, reset, PHYSICS_STEP_SECONDS: dt } = await import('../../src/vehicle.ts');
const { driftStep, newDriftState } = await import('../../src/ai/driftControl.ts');
const { SURFACES } = await import('../../src/world/surfaces.ts');
const { RULES } = await import('../../src/ai/driftRun.ts');
const { newLesson, stepLesson, NUM, PLACE } = await import('../../src/missions/advanced.ts');
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const only = process.argv[2];
let bad = 0;

// the reader's numbers that are the game's own must still be the game's own
for (const [name, mine, game] of [['spin rad', NUM.SPIN_RAD, RULES.spinRad], ['spin m/s', NUM.SPIN_MPS, RULES.spinMs],
  ['drift spin s', NUM.DRIFT_SPIN_S, RULES.spinS]]) {
  if (mine !== game) { bad++; console.log('NUMBER DIFFERS FROM THE GAME:', name, mine, game); }
}

/** Does the car's rectangle (plus 0.3 m) cover a cone? */
function covers(car, cone) {
  const co = Math.cos(car.heading), si = Math.sin(car.heading), dx = cone.x - car.x, dy = cone.y - car.y;
  return Math.abs(dx * co + dy * si) < car.spec.len / 2 + 0.3 && Math.abs(-dx * si + dy * co) < car.spec.wid / 2 + 0.3;
}
const sampleOf = (car, inp, extra) => ({ dt, x: car.x, y: car.y, heading: car.heading, vx: car.vx, vy: car.vy,
  yawRate: car.yawRate, throttle: inp.throttle, brake: inp.brake, handbrake: inp.handbrake ?? 0,
  carLenM: car.spec.len, lightsOn: true, isDark: false, knocked: [], ...extra });

/** Runs a lesson with a driver until it ends or maxS passes; returns what the reader says. */
function runLesson(label, expected, id, setup, driver, maxS, opts = {}) {
  const car = makeCar(setup.car);
  car.surface = SURFACES[setup.surf];
  reset(car, setup.x, setup.y, setup.heading);
  car.vx = Math.cos(setup.heading) * (setup.v ?? 0); car.vy = Math.sin(setup.heading) * (setup.v ?? 0);
  if (setup.gear) car.gear = setup.gear;
  if (setup.rpm) car.rpm = setup.rpm;
  const state = newLesson(id, !!setup.caught), cones = (setup.cones ?? []).map((c) => ({ ...c, down: false }));
  const memo = {};
  let t = 0;
  while (t < maxS && !state.done && !state.fail) {
    const inp = driver(car, t, memo, state);
    step(car, { steer: clamp(inp.steer ?? 0, -1, 1), throttle: inp.throttle ?? 0, brake: inp.brake ?? 0, handbrake: inp.handbrake ?? 0 }, dt);
    t += dt;
    for (const cone of cones) if (!cone.down && covers(car, cone)) cone.down = true;
    const knocked = cones.map((c) => c.down || (opts.flattenAfter !== undefined && t > opts.flattenAfter));
    stepLesson(state, sampleOf(car, { throttle: inp.throttle ?? 0, brake: inp.brake ?? 0, handbrake: inp.handbrake ?? 0 },
      { knocked, ...(opts.world ?? {}), ...(opts.worldOf ? opts.worldOf(car, t) : {}) }));
  }
  const got = state.done ? 'TICK' : state.fail ? 'NO TICK ' + state.fail.key : 'NOT ENDED';
  const ok = got === expected || (expected === 'NO TICK' && got.startsWith('NO TICK'));
  if (!ok) bad++;
  const cues = state.cues.map((c) => c.idea).join(',');
  console.log(`${ok ? 'ok  ' : 'BAD '} ${id} ${label}: expected ${expected}, got ${got} at ${t.toFixed(1)} s | ${state.lines.map((l) => l.label + ' ' + l.value).join(' ; ')}${cues ? ' | cues ' + cues : ''}`);
  return state;
}

// ---------------------------------------------------------------- adv1: skid control
const P = PLACE.pan, S = PLACE.stop;
const stopCones = () => [{ x: S.markerX, y: S.y }, ...S.barrierYs.map((y) => ({ x: S.barrierX, y }))];
/** The slide: a grip circle on the pan, a kick, then the catch (target angle 0) or not. */
function slideDriver(kind) {
  const R = 26, V = 10;
  return (car, t, memo) => {
    const lf = car.spec.lf, lock = car.spec.steerMax || 0.56, L = car.spec.L;
    const co = Math.cos(car.heading), si = Math.sin(car.heading);
    const vLong = car.vx * co + car.vy * si, vLat = -car.vx * si + car.vy * co, speed = Math.hypot(car.vx, car.vy);
    const beta = Math.atan2(vLat, Math.max(1, vLong)), front = Math.atan2(vLat + car.yawRate * lf, Math.max(1, vLong));
    const angle = -beta, r = Math.hypot(car.x - P.x, car.y - P.y);
    if (t < 4 || kind === 'grip') return { steer: (Math.atan(L / R) + 0.45 * (V / R - car.yawRate) + 0.012 * (r - R)) / lock, throttle: clamp(0.25 + 0.5 * (V - speed), 0, 1) };
    memo.k ??= t;
    const since = t - memo.k;
    if (kind === 'spin') return since < 0.3 ? { steer: -0.6, throttle: 0.3 } : { steer: 1, throttle: 1 };
    // catch: a throttle stab with a little lock, then the front wheels where the car travels
    if (since < 0.5) return { steer: 0.6, throttle: 1 };
    return { steer: clamp((front + (0 - angle)) / lock, -1, 1), throttle: 0.25 };
  };
}
/** The wet stop: through the line at V; swerves first (0.5 s), brakes from reactS, lets go when the fronts lock. */
function stopDriver(reactS, swerve, pedal = 0.6) {
  return (car, t, memo) => {
    if (memo.at === undefined && car.x >= S.lineX) memo.at = t;
    if (memo.at === undefined) return { throttle: 0.15 };
    const since = t - memo.at;
    // (no ABS in the AE86: with the fronts locked it will not steer, so let go to steer: the tip)
    const steer = swerve && since < 0.5 ? swerve : swerve && since < 0.9 ? -swerve * 0.9 : 0;
    const isOn = since >= reactS && !car.t.lockedF;
    return { throttle: 0, brake: isOn ? pedal : 0, steer };
  };
}
const stopSetup = (v) => ({ car: 'truenoh-ae86', surf: 'wet', x: S.lineX - 12, y: S.y, heading: 0, v, caught: true, cones: stopCones() });
if (!only || only === 'adv1') {
  console.log('\n--- adv1 SKID CONTROL (AE86, wet pan) ---');
  const pan = { car: 'truenoh-ae86', surf: 'wet', x: P.x + 26, y: P.y, heading: Math.PI / 2, v: 10 };
  const caught = runLesson('throttle stab, then catches the slide (goes on to the stop)', 'NOT ENDED', 'adv1', pan, slideDriver('catch'), 12);
  if (caught.mem.caught !== 1 || caught.phase !== 1) { bad++; console.log('BAD  the slide was not ticked', JSON.stringify(caught.mem)); }
  runLesson('full lock and full throttle (spin)', 'NO TICK spin', 'adv1', pan, slideDriver('spin'), 14);
  runLesson('grips round, never slides', 'NOT ENDED', 'adv1', pan, slideDriver('grip'), 15);
  runLesson('stop: 45 km/h, brakes in 0.6 s, steers round the cone', 'TICK', 'adv1', stopSetup(12.5), stopDriver(0.6, 0.5), 15);
  runLesson('stop: brake 1.5 s late', 'NO TICK late', 'adv1', stopSetup(12.5), stopDriver(1.5, 0.5), 15);
  runLesson('stop: brakes in time, never steers (hits the marker)', 'NO TICK cone', 'adv1', stopSetup(12.5), stopDriver(0.6, 0), 15);
  runLesson('stop: 70 km/h, 0.9 s react (goes through the barrier)', 'NO TICK cone', 'adv1', stopSetup(19.5), stopDriver(0.9, 0.5), 15);
  runLesson('stop: crawling through the line (not armed)', 'NOT ENDED', 'adv1', stopSetup(5), stopDriver(0.6, 0.5), 15);
}

// ---------------------------------------------------------------- adv2: handbrake turns
function hbDriver(hbS, opts = {}) {
  return (car, t) => {
    const tHb = 0.3, inHb = t >= tHb && t < tHb + hbS;
    const beta = Math.atan2(car.t.vLat, Math.max(1, Math.abs(car.t.vLong)));
    const lockS = opts.lockS ?? hbS + 0.3;
    let steer = 0;
    if (t >= tHb && t < tHb + lockS) steer = 1;
    else if (t >= tHb + lockS) steer = opts.noCounter ? 1 : clamp(-beta * 2.0, -1, 1);
    return { steer, throttle: t > tHb + hbS + 0.1 && !opts.noGo ? 0.8 : 0, handbrake: inHb ? 1 : 0 };
  };
}
if (!only || only === 'adv2') {
  console.log('\n--- adv2 HANDBRAKE TURNS (AE86, dry apron) ---');
  const at = (v) => ({ car: 'truenoh-ae86', surf: 'tarmac', x: 30, y: 112, heading: 0, v, gear: 3, rpm: 4500 });
  runLesson('50 km/h, 0.5 s pull, counter-steer, go', 'TICK', 'adv2', at(13.9), hbDriver(0.5), 12);
  runLesson('60 km/h, 0.5 s pull', 'TICK', 'adv2', at(16.7), hbDriver(0.5), 12);
  runLesson('40 km/h, 0.5 s pull', 'TICK', 'adv2', at(11.1), hbDriver(0.5), 12);
  runLesson('30 km/h, 0.5 s pull (not round)', 'NO TICK short', 'adv2', at(8.3), hbDriver(0.5), 14);
  runLesson('a tap of the handbrake at 50 km/h', 'NO TICK short', 'adv2', at(13.9), hbDriver(0.15), 14);
  runLesson('lock only, no handbrake', 'NOT ENDED', 'adv2', at(13.9), hbDriver(0.0, { lockS: 0.8 }), 8);
  runLesson('pull, never counter-steers (spins round)', 'NO TICK spun', 'adv2', at(13.9), hbDriver(0.5, { noCounter: true }), 12);
  runLesson('pull at 15 km/h (too slow to count)', 'NOT ENDED', 'adv2', at(4.2), hbDriver(0.5), 6);
}

// ---------------------------------------------------------------- adv3: drift control
const ringCones = () => {
  const out = [];
  for (let i = 0; i < P.nIn; i++) out.push({ x: P.x + P.rIn * Math.cos(i / P.nIn * 2 * Math.PI), y: P.y + P.rIn * Math.sin(i / P.nIn * 2 * Math.PI) });
  for (let i = 0; i < P.nOut; i++) out.push({ x: P.x + P.rOut * Math.cos(i / P.nOut * 2 * Math.PI), y: P.y + P.rOut * Math.sin(i / P.nOut * 2 * Math.PI) });
  return out;
};
function driftDriver(V, aim) {
  const R = 26;
  return (car, t, memo) => {
    const lf = car.spec.lf, lock = car.spec.steerMax || 0.56, L = car.spec.L, speed = Math.hypot(car.vx, car.vy);
    const x = car.x - P.x, y = car.y - P.y, r = Math.hypot(x, y);
    if (t < 5) return { steer: (Math.atan(L / R) + 0.45 * (V / R - car.yawRate) + 0.012 * (r - R)) / lock, throttle: clamp(0.25 + 0.5 * (V - speed), 0, 1) };
    if (aim === 'spin') return t < 5.3 ? { steer: -0.6, throttle: 0.3 } : { steer: 1, throttle: 1 };
    if (aim === 'grip') return { steer: (Math.atan(L / R) + 0.45 * (V / R - car.yawRate) + 0.012 * (r - R)) / lock, throttle: clamp(0.25 + 0.5 * (V - speed), 0, 1) };
    memo.st ??= newDriftState(3);
    const fx = x + Math.cos(car.heading) * lf, fy = y + Math.sin(car.heading) * lf;
    const o = driftStep(car, { hAhead: Math.atan2(y, x) + (2 + speed * 0.15) / R + Math.PI / 2, cross: R - Math.hypot(fx, fy), kappa: 1 / R, vWant: V }, { angle: aim, skill: 1 }, memo.st, dt);
    return { steer: o.steer, throttle: o.throttle, brake: o.brake, handbrake: o.handbrake };
  };
}
if (!only || only === 'adv3') {
  console.log('\n--- adv3 DRIFT CONTROL (S13 stock, wet pan; cones 8 + 12) ---');
  const pan = { car: 'drift-s13', surf: 'wet', x: P.x + 26, y: P.y, heading: Math.PI / 2, v: 0, cones: ringCones() };
  runLesson('held slide, aim 26 deg, 10 m/s', 'TICK', 'adv3', pan, driftDriver(10, 0.45), 40);
  runLesson('half-hearted slide, aim 17 deg', 'NO TICK short', 'adv3', pan, driftDriver(10, 0.3), 40);
  runLesson('too fast, leaves the pan (12 m/s)', 'NO TICK', 'adv3', pan, driftDriver(12, 0.45), 40);
  runLesson('full lock and throttle (spin)', 'NO TICK spin', 'adv3', pan, driftDriver(10, 'spin'), 40);
  runLesson('grips round (never slides)', 'NOT ENDED', 'adv3', pan, driftDriver(10, 'grip'), 30);
  runLesson('good slide but every cone flattened', 'NO TICK cones', 'adv3', pan, driftDriver(10, 0.45), 40, { flattenAfter: 8 });
}

// ---------------------------------------------------------------- adv4: night and wet drive
const dark = PLACE.dark, tailX = dark.x - dark.lenM / 2;
function parkDriver(v, brakeGap, lights) {
  return (car) => {
    const gap = tailX - (car.x + Math.cos(car.heading) * car.spec.len / 2), speed = Math.hypot(car.vx, car.vy);
    if (brakeGap !== null && gap < brakeGap) return { brake: 1 };
    return { throttle: clamp(0.2 + 0.6 * (v - speed), 0, 1) };
  };
}
if (!only || only === 'adv4') {
  console.log('\n--- adv4 NIGHT AND WET DRIVE (school car, Park Street, wet) ---');
  const at = { car: 'kiya-pickanto', surf: 'wet', x: 60, y: 60.3, heading: 0, v: 11, gear: 3 };
  const night = (lights) => ({ worldOf: () => ({ isDark: true, lightsOn: lights }) });
  runLesson('40 km/h, lights on, stops 5 m behind it', 'TICK', 'adv4', at, parkDriver(11, 14), 30, night(true));
  runLesson('62 km/h at the sight line', 'NO TICK fast', 'adv4', { ...at, x: 70, v: 17 }, parkDriver(17, null), 30, night(true));
  runLesson('lights off all the way', 'NO TICK lights', 'adv4', at, parkDriver(11, 14), 30, night(false));
  runLesson('slow, lights on, never brakes (drives past)', 'NO TICK passed', 'adv4', at, parkDriver(11, null), 30, night(true));
  runLesson('stops 25 m short and stays there', 'NOT ENDED', 'adv4', at, parkDriver(11, 30), 25, night(true));
  runLesson('daylight, no lights needed, stops behind it', 'TICK', 'adv4', at, parkDriver(11, 14), 30, { worldOf: () => ({ isDark: false, lightsOn: false }) });
}
// ---------------------------------------------------------------- the save: marks, licence, rep
if (!only || only === 'story') {
  console.log('\n--- the save ---');
  const { sanitise, recordMissionPass, STORY_DIFFS } = await import('../../src/story/save.ts');
  const { earnAdvanced, ADVANCED_REP_BONUS } = await import('../../src/story/advanced.ts');
  const save = sanitise({ diff: STORY_DIFFS[0], rep: 10, done: ['adv1a', 'adv9', 'ards-x'], licences: ['advanced'] });
  const check = (label, ok) => { if (!ok) bad++; console.log((ok ? 'ok   ' : 'BAD  ') + label); };
  check('a mark of the lesson (adv1a) survives the save, unknown ards ids do not', save.done.includes('adv1a') && !save.done.includes('ards-x'));
  save.licences = [];
  for (const id of ['adv1', 'adv2', 'adv3']) { recordMissionPass(save, id); check('no licence after ' + id, !earnAdvanced(save, id) && !save.licences.includes('advanced')); }
  recordMissionPass(save, 'adv4');
  check('the fourth earns the licence and exactly 15 rep once', earnAdvanced(save, 'adv4') && save.rep === 10 + ADVANCED_REP_BONUS && ADVANCED_REP_BONUS === 15 && save.licences.includes('advanced'));
  check('a replay earns nothing more', !earnAdvanced(save, 'adv4') && save.rep === 25);
}
console.log(bad ? `\n${bad} CASE(S) NOT AS EXPECTED` : '\nall cases as expected');
process.exit(bad ? 1 : 0);

// advancedreaders.mjs - EVERY TICK AND NO-TICK OF THE ADVANCED LICENCE, THROUGH THE REAL READER
// (src/missions/advanced.ts) on the game's car physics (vehicle.ts): scripted drivers on the Test
// Centre's own numbers (the wet pan at -100,95 r 40 mu 0.72, the dry apron, Park Street at night in
// the rain). Prints each case and EXPECTED / GOT; exits 1 when any differs.
// node tools/scratch/advancedreaders.mjs [adv1|adv2|adv3|adv4]
const { makeCar, step, reset, PHYSICS_STEP_SECONDS: dt } = await import('../../src/vehicle.ts');
const { SURFACES } = await import('../../src/world/surfaces.ts');
const { RULES } = await import('../../src/ai/driftRun.ts');
const { newLesson, stepLesson, NUM, PLACE } = await import('../../src/missions/advanced.ts');
const { slideDriver, stopDriver, missDriver, hbDriver, driftDriver, streetDriver } = await import('./advdrivers.mjs');
const { gameCar } = await import('./advancedcond.mjs');
const { dampSurface, puddleSurface } = await import('../../src/world/wet.ts');
// THE GROUND AS THE GAME GIVES IT (measured in the real game, n25-advanced-run.mjs): the pan is PUDDLE
// (mu 0.58) where the tyres have not dried it, and the road in rain is DAMP tarmac
const SURF = { puddle: puddleSurface(SURFACES.tarmac), damp: dampSurface(SURFACES.tarmac, 1),
  tarmac: SURFACES.tarmac, wet: SURFACES.wet };
const { fitDriftBuild } = await import('../../src/game/driftdeal.ts');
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
  const car = gameCar(setup.car);
  if (setup.drift) fitDriftBuild(car, setup.car);
  car.surface = SURF[setup.surf];
  reset(car, setup.x, setup.y, setup.heading);
  car.vx = Math.cos(setup.heading) * (setup.v ?? 0); car.vy = Math.sin(setup.heading) * (setup.v ?? 0);
  if (setup.gear) car.gear = setup.gear;
  if (setup.rpm) car.rpm = setup.rpm;
  const state = newLesson(id, setup.ticked ?? {}), cones = (setup.cones ?? []).map((c) => ({ ...c, down: false }));
  const memo = {};
  let t = 0;
  while (t < maxS && !state.done && !state.fail) {
    if (setup.groundAt) car.surface = SURF[setup.groundAt(car)];
    const inp = driver(car, t, memo, state);
    step(car, { steer: clamp(inp.steer ?? 0, -1, 1), throttle: inp.throttle ?? 0, brake: inp.brake ?? 0, handbrake: inp.handbrake ?? 0, reverse: inp.reverse ?? 0 }, dt);
    t += dt;
    for (const cone of cones) if (!cone.down && covers(car, cone)) cone.down = true;
    const knocked = cones.map((c) => c.down || (opts.flattenAfter !== undefined && t > opts.flattenAfter));
    stepLesson(state, sampleOf(car, { throttle: inp.throttle ?? 0, brake: inp.brake ?? 0, handbrake: inp.handbrake ?? 0 },
      { knocked, ...(opts.world ?? {}), ...(opts.worldOf ? opts.worldOf(car, t) : {}) }));
  }
  state.conesDown = cones.filter((one) => one.down).length;
  const got = state.done ? 'TICK' : state.fail ? 'NO TICK ' + state.fail.key : 'NOT ENDED';
  const ok = got === expected || (expected === 'NO TICK' && got.startsWith('NO TICK'));
  if (!ok) bad++;
  const cues = state.cues.map((c) => c.idea).join(',');
  console.log(`${ok ? 'ok  ' : 'BAD '} ${id} ${label}: expected ${expected}, got ${got} at ${t.toFixed(1)} s | ${state.lines.map((l) => l.label + ' ' + l.value).join(' ; ')}${cues ? ' | cues ' + cues : ''}`);
  return state;
}

// ---------------------------------------------------------------- adv1: skid control
const P = PLACE.pan, S = PLACE.stop;
const stopCones = () => [{ x: S.x, y: S.markerY }, ...S.barrierXs.map((x) => ({ x, y: S.barrierY }))];
// from REST at the top of the access road (dry to the pan's edge at y 55, puddle after it), as the player starts
const roadStart = (extra = {}) => ({ car: 'truenoh-ae86', surf: 'tarmac', groundAt: (car) => (car.y < 55 ? 'tarmac' : 'puddle'),
  x: S.x, y: S.startY, heading: Math.PI / 2, v: 0, cones: stopCones(), ...extra });
if (!only || only === 'adv1') {
  console.log('\n--- adv1 SKID CONTROL (AE86: the stop from rest down the road, the slide on the pan) ---');
  const both = (stop, slide) => (car, t, memo, state) => (state.mem.stopped === 1 ? slide(car, t, memo.slide ??= {}) : stop(car, t, memo.stop ??= {}));
  const full = runLesson('BOTH from rest: down the road, the stop, then the slide, controls only', 'TICK', 'adv1', roadStart(), both(stopDriver(0.6, 0.5), slideDriver('catch')), 60);
  console.log('     ' + full.lines.map((one) => one.label + ' ' + one.value).join(' ; '));
  const stopOnly = runLesson('the stop from rest (slide still to do)', 'NOT ENDED', 'adv1', roadStart(), stopDriver(0.6, 0.5), 20);
  if (stopOnly.mem.stopped !== 1) { bad++; console.log('BAD  the stop was not ticked', JSON.stringify(stopOnly.mem)); }
  const pan = { car: 'truenoh-ae86', surf: 'puddle', x: P.x + 26, y: P.y, heading: Math.PI / 2, v: 0, ticked: { stop: true } };
  runLesson('the slide from rest on the pan, stop already ticked', 'TICK', 'adv1', pan, slideDriver('catch'), 40);
  runLesson('the slide from rest on the pan, stop already ticked, caught at 5 m/s (kick earlier)', 'TICK', 'adv1', pan, slideDriver('catch', 5), 40);
  // a spin, fed to the reader by hand (the car is 80 deg off its travel at 8 m/s for 1 s): no tick, YOU SPUN
  const spun = newLesson('adv1', { stop: true });
  for (let i = 0; i < 120 && !spun.fail; i++) {
    stepLesson(spun, { dt, x: -100, y: 95, heading: Math.PI / 2 + 1.4, vx: 0, vy: 8, yawRate: 3, throttle: 1, brake: 0, handbrake: 1,
      carLenM: 4.2, lightsOn: true, isDark: false, knocked: [false, false, false, false, false, false] });
  }
  const spunOk = spun.fail?.key === 'spin';
  if (!spunOk) bad++;
  console.log((spunOk ? 'ok   ' : 'BAD  ') + 'adv1 a spin (hand-fed): ' + (spun.fail ? 'NO TICK ' + spun.fail.key : 'NOT ENDED'));
  runLesson('grips round, never slides', 'NOT ENDED', 'adv1', pan, slideDriver('grip'), 20);
  const redo = { ticked: { slide: true } };
  runLesson('retry with the slide ticked: the stop from rest', 'TICK', 'adv1', roadStart(redo), stopDriver(0.6, 0.5), 20);
  runLesson('stop: brake 1.5 s late', 'NO TICK late', 'adv1', roadStart(redo), stopDriver(1.5, 0.5), 20);
  runLesson('stop: brakes in time, never steers (hits the marker)', 'NO TICK cone', 'adv1', roadStart(redo), stopDriver(0.6, 0), 20);
  runLesson('stop: flat out (68 km/h) and 0.9 s react (through the barrier)', 'NO TICK cone', 'adv1', roadStart(redo), stopDriver(0.9, 0.5, 0.6, 19), 20);
  runLesson('stop: crawling at 5 m/s through the line (never armed, no fail)', 'NOT ENDED', 'adv1', roadStart(redo), stopDriver(0.6, 0.5, 0.6, 5), 25);
  const miss = runLesson('a MISS (too slow through the line), stop, reverse up the road, go again: no fail, then the tick', 'TICK', 'adv1', roadStart(redo), missDriver(), 90);
  if (!miss.cues.some((one) => one.idea === 'advFaster')) { bad++; console.log('BAD  a miss must say TOO SLOW'); }
  // a stop short of the marker, fed to the reader by hand: it ticks, and says STOPPED, not STOPPED AND STEERED
  const early = newLesson('adv1', { slide: true });
  let ey = 40, ev = 12, et = 0;
  while (et < 8 && !early.done && !early.fail) {
    const braking = ey >= S.lineY + 3;
    ev = braking ? Math.max(0, ev - 6 * dt) : ev;
    ey += ev * dt; et += dt;
    stepLesson(early, { dt, x: S.x, y: ey, heading: Math.PI / 2, vx: 0, vy: ev, yawRate: 0, throttle: 0, brake: braking ? 0.8 : 0,
      handbrake: 0, carLenM: 4.2, lightsOn: true, isDark: false, knocked: [false, false, false, false, false, false] });
  }
  const earlyLine = early.lines.find((one) => one.label === 'WET STOP');
  const earlyOk = early.done && early.mem.passed !== 1 && earlyLine.value === 'STOPPED';
  if (!earlyOk) bad++;
  console.log((earlyOk ? 'ok   ' : 'BAD  ') + 'adv1 stop short of the marker (hand-fed): ' + (early.done ? 'TICK' : 'NOT DONE') + ', line says ' + earlyLine.value + ', stopped at y ' + ey.toFixed(1));
}

// ---------------------------------------------------------------- adv2: handbrake turns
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
const D = PLACE.drift;
const ringConesOf = (ring) => {
  const out = [];
  for (let i = 0; i < ring.nIn; i++) out.push({ x: ring.x + ring.rIn * Math.cos(i / ring.nIn * 2 * Math.PI), y: ring.y + ring.rIn * Math.sin(i / ring.nIn * 2 * Math.PI) });
  for (let i = 0; i < ring.nOut; i++) out.push({ x: ring.x + ring.rOut * Math.cos(i / ring.nOut * 2 * Math.PI), y: ring.y + ring.rOut * Math.sin(i / ring.nOut * 2 * Math.PI) });
  return out;
};
const ringCones = () => {
  const out = [];
  for (let i = 0; i < D.nIn; i++) out.push({ x: D.x + D.rIn * Math.cos(i / D.nIn * 2 * Math.PI), y: D.y + D.rIn * Math.sin(i / D.nIn * 2 * Math.PI) });
  for (let i = 0; i < D.nOut; i++) out.push({ x: D.x + D.rOut * Math.cos(i / D.nOut * 2 * Math.PI), y: D.y + D.rOut * Math.sin(i / D.nOut * 2 * Math.PI) });
  return out;
};
// ---------------------------------------------------------------- adv3's window: 20 tries, from rest
if (only === 'spread') {
  console.log('\n--- adv3 DRIFT CONTROL: 20 tries from rest (the game slide controller, 5 speeds x 4 aims), stock S13, dry ring ---');
  const rows = [];
  const quiet = console.log;
  for (const V of [9, 10, 11, 12, 13]) for (const aim of [0.3, 0.45, 0.6, 0.75]) {
    console.log = () => {};
    const st = runLesson('spread', 'TICK', 'adv3', { car: 'drift-s13', surf: 'tarmac', x: PLACE.drift.x + PLACE.drift.R, y: PLACE.drift.y, heading: Math.PI / 2, v: 0, cones: ringConesOf(PLACE.drift) }, driftDriver(V, aim), 60);
    console.log = quiet;
    bad = 0;
    const m = st.mem, chain = m.best ?? 0, share = m.wt ? m.slideS / m.wt : 0;
    rows.push({ V, aim, res: st.done ? 'TICK' : st.fail ? st.fail.key : 'open', chain, share, cones: st.conesDown, orbit: (m.orbit ?? 0) * 57.3 });
    console.log(`V ${V} aim ${aim}: ${rows.at(-1).res.padEnd(6)} chain ${chain.toFixed(1)} s, share ${(share * 100).toFixed(0)}%, cones down ${st.conesDown}, round ${rows.at(-1).orbit.toFixed(0)} deg`);
  }
  const med = (arr) => [...arr].sort((a, b) => a - b)[Math.floor(arr.length / 2)];
  console.log(`ticked ${rows.filter((r) => r.res === 'TICK').length} of ${rows.length}; chain median ${med(rows.map((r) => r.chain)).toFixed(1)} s (max ${Math.max(...rows.map((r) => r.chain)).toFixed(1)}); share median ${(med(rows.map((r) => r.share)) * 100).toFixed(0)}%; cones down median ${med(rows.map((r) => r.cones))}; reached 300 deg: ${rows.filter((r) => r.orbit >= 300).length}`);
  console.log('would tick with a 3 s chain: ' + rows.filter((r) => r.chain >= 3 && r.share >= 0.6 && r.cones <= 5 && r.orbit >= 300).length + ', with 4 s (as built): ' + rows.filter((r) => r.chain >= 4 && r.share >= 0.6 && r.cones <= 5 && r.orbit >= 300).length + ', share 50% and 4 s: ' + rows.filter((r) => r.chain >= 4 && r.share >= 0.5 && r.cones <= 5 && r.orbit >= 300).length);
  process.exit(0);
}
if (!only || only === 'adv3') {
  console.log('\n--- adv3 DRIFT CONTROL (S13 stock, the dry apron ring R 16; cones 8 + 12) ---');
  const pan = { car: 'drift-s13', surf: 'tarmac', drift: !!process.env.DRIFTBUILD, x: D.x + D.R, y: D.y, heading: Math.PI / 2, v: 0, cones: ringCones() };
  if (process.env.SWEEP) for (const V of (process.env.VS || '9,10,11,12').split(',').map(Number)) for (const aim of [0.3, 0.45, 0.6]) runLesson('SWEEP V ' + V + ' aim ' + aim, 'TICK', 'adv3', { ...pan, surf: process.env.SURFN || pan.surf }, driftDriver(V, aim), 40);
  runLesson('held slide, aim 26 deg, 10 m/s (the real game ticked at 12 m/s aim 34: the controller is brittle)', 'TICK', 'adv3', pan, driftDriver(10, 0.45), 40);
  runLesson('too slow to hold the slide (9 m/s)', 'NO TICK short', 'adv3', pan, driftDriver(9, 0.45), 40);
  runLesson('too fast, leaves the pan (12 m/s)', 'NO TICK', 'adv3', pan, driftDriver(12, 0.45), 40);
  runLesson('full lock and throttle (spin or lost)', 'NO TICK', 'adv3', pan, driftDriver(10, 'spin'), 40);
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
  const at = { car: 'kiya-pickanto', surf: 'damp', x: 60, y: 60.3, heading: 0, v: 11, gear: 3 };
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
// ---------------------------------------------------------------- the tips: every lesson, every fail key
if (!only || only === 'tips') {
  console.log('\n--- the tips: every lesson by every way it fails ---');
  const { FAILS } = await import('../../src/missions/advanced.ts');
  const { INSTRUCTOR_LINES } = await import('../../src/missions/instructorlines.ts');
  const NOT_IN = { adv1: /LIGHTS|DARK|HANDBRAKE/, adv2: /LIGHTS|DARK|PAN|SLIDE/, adv3: /LIGHTS|DARK|HANDBRAKE|BRAKE NOW/, adv4: /PAN|SLIDE|HANDBRAKE|CONE|THROTTLE|DRIFT/ };
  for (const [lesson, ways] of Object.entries(FAILS)) {
    for (const [key, way] of Object.entries(ways)) {
      const texts = INSTRUCTOR_LINES[way.tip], text = texts.join(" | "), fits = !NOT_IN[lesson].test(text);
      if (!fits) bad++;
      console.log((fits ? 'ok   ' : 'BAD  ') + lesson + ' ' + key.padEnd(9) + way.why.padEnd(36) + text);
    }
  }
}
console.log(bad ? `\n${bad} CASE(S) NOT AS EXPECTED` : '\nall cases as expected');
process.exit(bad ? 1 : 0);

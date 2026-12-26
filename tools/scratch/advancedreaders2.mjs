// advancedreaders2.mjs - EVERY TICK AND NO-TICK OF THE REBUILT ADVANCED LESSONS (?advlessons2),
// through the real readers (src/missions/lessons2.ts) on the game's car physics, driven from each
// lesson's real start with controls only (n27drivers.mjs). Prints each case, EXPECTED / GOT; exit 1
// when any differs. node tools/scratch/advancedreaders2.mjs [adv1|adv2|adv3|adv4]
import * as L from '../../src/lab.ts';
const { step, reset, PHYSICS_STEP_SECONDS: dt } = await import('../../src/vehicle.ts');
const { SURFACES } = await import('../../src/world/surfaces.ts');
const { dampSurface, puddleSurface } = await import('../../src/world/wet.ts');
const { newLessonTwo, stepLessonTwo } = await import('../../src/missions/lessons2.ts');
const lay = await import('../../src/missions/lessonlay.ts');
const { createAutoDriver } = await import('../../src/ai/autodrive.ts');
const { fitDriftBuild } = await import('../../src/game/driftdeal.ts');
const { gameCar } = await import('./advancedcond.mjs');
const drivers = await import('./n27drivers.mjs');
const { LENT_BUILD } = await import('../../src/missions/advancedata.ts');
L.setLevel('testcentre');
const PUD = puddleSurface(SURFACES.tarmac), DAMP = dampSurface(SURFACES.tarmac, 1);
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const only = process.argv[2];
let bad = 0;
const covers = (car, cone) => {
  const co = Math.cos(car.heading), si = Math.sin(car.heading), dx = cone.x - car.x, dy = cone.y - car.y;
  return Math.abs(dx * co + dy * si) < car.spec.len / 2 + 0.3 && Math.abs(-dx * si + dy * co) < car.spec.wid / 2 + 0.3;
};
/** Runs a lesson from its start with a driver until it ends or maxS passes. */
function run(label, expected, id, setup, driver, maxS) {
  const car = gameCar(setup.car, setup.build?.levels, setup.build?.tyre);
  if (setup.drift) fitDriftBuild(car, setup.car);
  reset(car, setup.x, setup.y, setup.heading);
  const state = newLessonTwo(id), cones = setup.cones.map((spot) => ({ ...spot, down: false })), memo = {};
  let t = 0, lit = false;
  const said = [];
  while (t < maxS && !state.done && !state.fail) {
    car.surface = setup.ground(car);
    const inp = driver(car, t, memo, state);
    if (inp.lights) lit = true;
    step(car, { steer: clamp(inp.steer ?? 0, -1, 1), throttle: inp.throttle ?? 0, brake: inp.brake ?? 0,
      handbrake: inp.handbrake ?? 0, reverse: inp.reverse ?? 0 }, dt);
    t += dt;
    for (const cone of cones) if (!cone.down && covers(car, cone)) cone.down = true;
    stepLessonTwo(state, { dt, x: car.x, y: car.y, heading: car.heading, vx: car.vx, vy: car.vy, yawRate: car.yawRate,
      throttle: inp.throttle ?? 0, brake: inp.brake ?? 0, handbrake: inp.handbrake ?? 0, carLenM: car.spec.len,
      lightsOn: lit, isDark: !!setup.dark, frontLocked: !!car.t.lockedF, knocked: cones.map((cone) => cone.down) });
    for (const one of state.cues) said.push(one.idea + (one.isUrgent ? '!' : '') + '@' + t.toFixed(1));
    state.cues = [];
  }
  const got = state.done ? 'TICK' : state.fail ? 'NO TICK ' + state.fail.key : 'NOT ENDED';
  const ok = got === expected || (expected === 'NO TICK' && got.startsWith('NO TICK'));
  if (!ok) bad++;
  console.log(`${ok ? 'ok  ' : 'BAD '} ${id} ${label}: expected ${expected}, got ${got} at ${t.toFixed(1)} s | ${state.lines.map((l) => l.label + ' ' + l.value).join(' ; ')}`);
  console.log('       cues: ' + said.join(' '));
  return state;
}
const S = lay.SKID_LAY;
if (!only || only === 'adv1') {
  console.log('\n--- adv1 SKID CONTROL ---');
  const setup = { car: 'truenoh-ae86', build: LENT_BUILD.adv1, x: S.x, y: S.startY, heading: Math.PI / 2, cones: lay.skidCones(), ground: (car) => (car.y < 55 ? SURFACES.tarmac : PUD) };
  run('good: line, stop, two catches', 'TICK', 'adv1', setup, drivers.skidDriver('good'), 90);
  run('braked before the line', 'NO TICK early', 'adv1', setup, drivers.skidDriver('early'), 40);
  run('too slow at the line', 'NO TICK slow', 'adv1', setup, drivers.skidDriver('slow'), 40);
  run('brake too late', 'NO TICK late', 'adv1', setup, drivers.skidDriver('late'), 40);
  run('straight at the cone', 'NO TICK cone', 'adv1', setup, drivers.skidDriver('nocone'), 40);
  run('weak brake (barrier)', 'NO TICK', 'adv1', setup, drivers.skidDriver('weak'), 40);
  run('lazy driver ignoring the teacher', 'NO TICK', 'adv1', setup, drivers.skidDriver('lazy'), 60);
}
const B = lay.BOX_LAY;
if (!only || only === 'adv2') {
  console.log('\n--- adv2 HANDBRAKE TURNS ---');
  const setup = { car: 'truenoh-ae86', build: LENT_BUILD.adv2, x: B.startX, y: B.y, heading: 0, cones: lay.boxCones(), ground: () => SURFACES.tarmac };
  run('good: left then right', 'TICK', 'adv2', setup, drivers.boxDriver('good'), 80);
  run('never counter steers (spun round)', 'NO TICK spun', 'adv2', setup, drivers.boxDriver('nocounter'), 40);
  run('handbrake tapped, not round', 'NO TICK', 'adv2', setup, drivers.boxDriver('short'), 40);
  run('wrong way first', 'NO TICK way', 'adv2', setup, drivers.boxDriver('wrong'), 40);
  run('lazy driver', 'NO TICK time', 'adv2', setup, drivers.boxDriver('lazy'), 80);
  run('too slow to pull', 'NO TICK', 'adv2', setup, drivers.boxDriver('slowpull'), 80);
}
const R = lay.RING_LAY;
if (!only || only === 'adv3') {
  console.log('\n--- adv3 DRIFT CONTROL ---');
  const setup = { car: 'drift-s13', build: LENT_BUILD.adv3, drift: true, x: R.x + R.R, y: R.y, heading: Math.PI / 2, cones: lay.ringCones(), ground: () => SURFACES.tarmac };
  for (const [v, aim] of [[12, 0.45], [13, 0.45]]) run(`good V ${v} aim ${aim}`, 'TICK', 'adv3', setup, drivers.ringDriver(v, aim), 100);
  run('spins', 'NO TICK spin', 'adv3', setup, drivers.ringDriver(11, 'spin'), 100);
  run('lazy: grips round', 'NO TICK', 'adv3', setup, drivers.ringDriver(11, 'grip', 'lazy'), 100);
}
if (!only || only === 'adv4') {
  console.log('\n--- adv4 NIGHT AND WET ---');
  const setup = { car: 'wrz-awd', build: LENT_BUILD.adv4, x: 2, y: 22, heading: Math.PI / 2, cones: lay.NIGHT_CONES, dark: true, ground: () => DAMP };
  const make = (style) => drivers.nightDriver(((drive) => (car) => drive.drive(car, dt))(createAutoDriver(drivers.routeSubtrack())), style);
  run('good lap, lights, box', 'TICK', 'adv4', setup, make('good'), 90);
  run('no lights', 'NO TICK lights', 'adv4', setup, make('nolights'), 90);
  run('lazy crawl', 'NO TICK', 'adv4', setup, make('lazy'), 90);
}
// ---- the ways a lesson fails that a driver does not reach: fed to the reader by hand
console.log('\n--- hand-fed fails ---');
function feed(label, expected, id, mem, seconds, make) {
  const state = newLessonTwo(id);
  Object.assign(state.mem, mem);
  const base = { dt, x: 0, y: 0, heading: 0, vx: 0, vy: 0, yawRate: 0, throttle: 0, brake: 0, handbrake: 0, carLenM: 4,
    lightsOn: true, isDark: false, knocked: [], frontLocked: false };
  for (let t = 0; t < seconds && !state.fail && !state.done; t += dt) stepLessonTwo(state, { ...base, ...make(t) });
  const got = state.fail ? 'NO TICK ' + state.fail.key : state.done ? 'TICK' : 'NOT ENDED';
  if (got !== expected) bad++;
  console.log((got === expected ? 'ok   ' : 'BAD  ') + id + ' ' + label + ': expected ' + expected + ', got ' + got);
}
const after = { stopped: 1 };
feed('spun on the pan', 'NO TICK spin', 'adv1', after, 3, () => ({ x: -100, y: 100, heading: 0, vx: 0, vy: 8 }));
feed('a slide never caught', 'NO TICK notcaught', 'adv1', after, 9, () => ({ x: -100, y: 100, heading: 0, vx: 7.5, vy: 2.7 }));
feed('through the barrier', 'NO TICK barrier', 'adv1', { armed: 1, armedAt: 0, braked: 0.2 }, 1, () => ({ y: 100, x: -100, vy: 3, knocked: [false, true, false, false, false, false] }));
feed('lights never on, dark', 'NO TICK lights', 'adv4', {}, 10, () => ({ x: 2, y: 30, vy: 5, lightsOn: false, isDark: true }));
feed('4 cones down', 'NO TICK cones', 'adv4', {}, 1, () => ({ x: 2, y: 30, vy: 5, knocked: [true, true, true, true, false, false] }));
feed('out of time', 'NO TICK time', 'adv4', {}, 60, () => ({ x: 2, y: 30, vy: 0.1 }));
feed('off the route', 'NO TICK lost', 'adv4', {}, 8, () => ({ x: 120, y: 120, vy: 5 }));
feed('past the box', 'NO TICK box', 'adv4', { idx: 255 }, 1, () => ({ x: 2, y: 56, vy: 5 }));
feed('3 cones down in the box', 'NO TICK cones', 'adv2', {}, 1, () => ({ x: 20, y: 117, knocked: [true, true, true] }));
feed('8 cones down in the ring', 'NO TICK cones', 'adv3', { begun: 1, wt: 1, slideS: 0, chain: 0, best: 0, gap: 0, orbit: 0, orbitSigned: 0, last: NaN }, 1, () => ({ x: 184, y: 117, vx: 0, vy: 11, knocked: new Array(8).fill(true) }));
feed('stalled in the ring after the slide began', 'NO TICK lost', 'adv3', { begun: 1, wt: 1, slideS: 0, chain: 0, best: 0, gap: 0, orbit: 0, orbitSigned: 0, last: NaN }, 3, () => ({ x: 184, y: 117, vx: 0, vy: 0 }));
console.log(bad ? `\n${bad} CASES DIFFER` : '\nALL CASES AS EXPECTED');
process.exit(bad ? 1 : 0);

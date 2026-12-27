// n72-lane.mjs (from n67-lane) - LESSON 2: a first-timer's throttle (1, 0.7, 0.5) from the start: the speed at the arrow,
// how far on and to the side the turn goes, the cones down, pass or fail; was: LESSON 2 AS A LANE (?clearlessons): left then right (the second turn right-handed, the car put back at
// the lane's start between), and the ways to fail, on the car physics.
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
  const said = [], track = [];
  while (t < maxS && !state.done && !state.fail) {
    car.surface = setup.ground(car);
    const inp = driver(car, t, memo, state);
    if (inp.lights) lit = true;
    step(car, { steer: clamp(inp.steer ?? 0, -1, 1), throttle: inp.throttle ?? 0, brake: inp.brake ?? 0,
      handbrake: inp.handbrake ?? 0, reverse: inp.reverse ?? 0 }, dt);
    t += dt; track.push([car.x, car.y, state.mem.pulled === 1 ? (state.mem.turns ?? 0) : -1]);
    for (const cone of cones) if (!cone.down && covers(car, cone)) cone.down = true;
    const turned = [];
    stepLessonTwo(state, { dt, x: car.x, y: car.y, heading: car.heading, vx: car.vx, vy: car.vy, yawRate: car.yawRate,
      throttle: inp.throttle ?? 0, brake: inp.brake ?? 0, handbrake: inp.handbrake ?? 0, carLenM: car.spec.len,
      lightsOn: lit, isDark: !!setup.dark, frontLocked: !!car.t.lockedF, knocked: cones.map((cone) => cone.down) });
    if (state.mem.putBack === 1) { state.mem.putBack = 0; reset(car, setup.x, setup.y, setup.heading); said.push('PUTBACK@' + t.toFixed(1) + ' turn' + state.mem.turns); }
    for (const one of state.cues) said.push(one.idea + (one.isUrgent ? '!' : '') + '@' + t.toFixed(1));
    state.cues = [];
  }
  const got = state.done ? 'TICK' : state.fail ? 'NO TICK ' + state.fail.key : 'NOT ENDED';
  const ok = got === expected || (expected === 'NO TICK' && got.startsWith('NO TICK'));
  if (!ok) bad++;
  if (state.fail && state.fail.key === 'cones') console.log('   cones down:', cones.filter((cone) => cone.down).map((cone) => cone.x.toFixed(0) + ',' + cone.y.toFixed(0)).join(' '), 'car', car.x.toFixed(0), car.y.toFixed(0));
  if (process.env.QUIET) { /* the row is printed by the caller */ } else console.log(`${ok ? 'ok  ' : 'BAD '} ${label}: expected ${expected}, got ${got} at ${t.toFixed(1)} s | ${state.lines.map((l) => l.label + ' ' + l.value).join(' ; ')}\n       ${said.join(' ')}`);
  return { got, t: +t.toFixed(1), state, said, turns: state.mem.turns ?? 0, memo, cones, track };
}
process.env.QUIET = '1';
const Z = (await import('../../src/missions/lessonlay2.ts')).LANE_LAY;
const setup = { car: 'truenoh-ae86', build: LENT_BUILD.adv2, x: Z.x, y: Z.startY, heading: Math.PI / 2, cones: (await import('../../src/missions/lessonlay2.ts')).laneCones(), ground: () => SURFACES.tarmac };
console.log('pull arrow y', Z.pullY, 'box to y', Z.boxEndY, 'half width', Z.boxHalfM);
for (const throttle of [1, 0.7, 0.5]) {
  const res = run('', 'TICK', 'adv2', setup, drivers.laneThrottle(throttle), 80);
  const rows = (res.memo.pulls ?? []).map((pull) => {
    const pts = res.track.filter((point) => point[2] === pull.turn);
    const along = Math.max(...pts.map((point) => point[1])) - pull.y, side = Math.max(...pts.map((point) => Math.abs(point[0] - Z.x)));
    return (pull.turn === 0 ? 'left' : 'right') + ': ' + pull.mph.toFixed(0) + ' mph at the arrow, on ' + along.toFixed(0) + ' m, side ' + side.toFixed(0) + ' m';
  });
  const down = res.cones.filter((cone) => cone.down).length;
  console.log('throttle ' + throttle + ': ' + res.got + ' at ' + res.t + ' s | ' + rows.join(' | ') + ' | cones down ' + down + ' | ' + res.state.lines.map((one) => one.label + ' ' + one.value).slice(0, 2).join(' ; '));
}

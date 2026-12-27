// n67-lane.mjs - LESSON 2 AS A LANE (?clearlessons): left then right (the second turn right-handed, the car put back at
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
  const said = [];
  while (t < maxS && !state.done && !state.fail) {
    car.surface = setup.ground(car);
    const inp = driver(car, t, memo, state);
    if (inp.lights) lit = true;
    step(car, { steer: clamp(inp.steer ?? 0, -1, 1), throttle: inp.throttle ?? 0, brake: inp.brake ?? 0,
      handbrake: inp.handbrake ?? 0, reverse: inp.reverse ?? 0 }, dt);
    t += dt;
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
  console.log(`${ok ? 'ok  ' : 'BAD '} ${label}: expected ${expected}, got ${got} at ${t.toFixed(1)} s | ${state.lines.map((l) => l.label + ' ' + l.value).join(' ; ')}\n       ${said.join(' ')}`);
  return { got, t: +t.toFixed(1), state, said, turns: state.mem.turns ?? 0 };
}
const Z = (await import('../../src/missions/lessonlay2.ts')).LANE_LAY;
const lane = (await import('../../src/missions/lessonlay2.ts')).laneCones();
const setup = { car: 'truenoh-ae86', build: LENT_BUILD.adv2, x: Z.x, y: Z.startY, heading: Math.PI / 2, cones: lane, ground: () => SURFACES.tarmac };
for (const mps of [9, 10, 11.2]) run('good, left then right, ' + (mps / 0.44704).toFixed(0) + ' mph aim', 'TICK', 'adv2', setup, drivers.laneDriver('good', mps), 80);
run('slow: a pull under 20 mph is told and not counted', 'NO TICK', 'adv2', setup, drivers.laneDriver('slow'), 80);
run('the wrong way first', 'NO TICK way', 'adv2', setup, drivers.laneDriver('wrong', 10), 40);
run('the second turn left again (must be right)', 'NO TICK way', 'adv2', setup, drivers.laneDriver('leftleft', 10), 60);
run('drives out of the area', 'NO TICK area', 'adv2', setup, drivers.laneDriver('wide'), 40);
console.log(bad ? 'FAILED ' + bad : 'ALL OK');

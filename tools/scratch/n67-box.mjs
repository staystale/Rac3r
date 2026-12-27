// n67-box.mjs (from n61-entry) - LESSON 2: the footprint of the first turn (pull to out of the gate) at each entry speed; (was) LESSON 2: which speed into the gate makes the handbrake turn (left, then right) with a proper
// pull, from 14 to 30 mph: the lesson's own reader on the car physics, 5 entry speeds a row.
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
  let t = 0, lit = false; const foot = { x0: 1e9, x1: -1e9, y0: 1e9, y1: -1e9, pullX: null, outAt: null, t0: null };
  const said = [];
  while (t < maxS && !state.done && !state.fail) {
    car.surface = setup.ground(car);
    const inp = driver(car, t, memo, state);
    if (inp.lights) lit = true;
    step(car, { steer: clamp(inp.steer ?? 0, -1, 1), throttle: inp.throttle ?? 0, brake: inp.brake ?? 0,
      handbrake: inp.handbrake ?? 0, reverse: inp.reverse ?? 0 }, dt);
    t += dt;
    for (const cone of cones) if (!cone.down && covers(car, cone)) cone.down = true;
    if (state.mem.pulled === 1 && (state.mem.turns ?? 0) === 0) { if (foot.pullX === null) { foot.pullX = car.x; foot.t0 = t; } foot.x0 = Math.min(foot.x0, car.x); foot.x1 = Math.max(foot.x1, car.x); foot.y0 = Math.min(foot.y0, car.y); foot.y1 = Math.max(foot.y1, car.y); }
    if ((state.mem.turns ?? 0) === 1 && foot.outAt === null) foot.outAt = t;
    stepLessonTwo(state, { dt, x: car.x, y: car.y, heading: car.heading, vx: car.vx, vy: car.vy, yawRate: car.yawRate,
      throttle: inp.throttle ?? 0, brake: inp.brake ?? 0, handbrake: inp.handbrake ?? 0, carLenM: car.spec.len,
      lightsOn: lit, isDark: !!setup.dark, frontLocked: !!car.t.lockedF, knocked: cones.map((cone) => cone.down) });
    for (const one of state.cues) said.push(one.idea + (one.isUrgent ? '!' : '') + '@' + t.toFixed(1));
    state.cues = [];
  }
  const got = state.done ? 'TICK' : state.fail ? 'NO TICK ' + state.fail.key : 'NOT ENDED';
  const ok = got === expected || (expected === 'NO TICK' && got.startsWith('NO TICK'));
  if (!ok) bad++;
  return { got, t: +t.toFixed(1), state, said, foot };
}
const B = lay.BOX_LAY;
const setup = { car: 'truenoh-ae86', build: LENT_BUILD.adv2, x: B.startX, y: B.y, heading: 0, cones: lay.boxCones(), ground: () => SURFACES.tarmac };
for (const mph of [16, 18, 20, 22, 25, 28]) {
  const x = run('', 'TICK', 'adv2', setup, drivers.boxDriver('good', mph * 0.44704), 80), f = x.foot;
  console.log(mph + ' mph aim: ' + x.got + (x.state.mem.gateMps ? ', gate ' + (x.state.mem.gateMps / 0.44704).toFixed(0) + ' mph' : '') + (f.pullX !== null ? '; first turn from the pull x ' + f.pullX.toFixed(0) + ': along ' + (f.x0 - f.pullX).toFixed(0) + '..' + (f.x1 - f.pullX).toFixed(0) + ' m, sideways ' + (f.y0 - 120).toFixed(0) + '..' + (f.y1 - 120).toFixed(0) + ' m, turn took ' + (f.outAt ? (f.outAt - f.t0).toFixed(1) : '-') + ' s' : ''));
}

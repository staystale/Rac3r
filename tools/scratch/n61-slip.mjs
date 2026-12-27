// n61-slip.mjs - LESSON 3: the slip angle (deg) of a good held drift on the S13, to set where COUNTER STEER is
// said without nagging a good drift: the share of the sliding time spent over each angle, per driver tune.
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
  const said = [], slips = [], radii = [];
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
    { const co = Math.cos(car.heading), si = Math.sin(car.heading), vl = car.vx * co + car.vy * si, vt = -car.vx * si + car.vy * co; if (Math.hypot(car.vx, car.vy) > 5) slips.push(Math.abs(Math.atan2(vt, Math.max(0.5, vl)))); }
    radii.push(Math.hypot(car.x - lay.RING_LAY.x, car.y - lay.RING_LAY.y));
    for (const one of state.cues) said.push(one.idea + (one.isUrgent ? '!' : '') + '@' + t.toFixed(1));
    state.cues = [];
  }
  const got = state.done ? 'TICK' : state.fail ? 'NO TICK ' + state.fail.key : 'NOT ENDED';
  const ok = got === expected || (expected === 'NO TICK' && got.startsWith('NO TICK'));
  if (!ok) bad++;
  return { got, said, slips, radii };
}
const R = lay.RING_LAY;
const setup = { car: 'drift-s13', build: LENT_BUILD.adv3, drift: true, x: R.x + R.R, y: R.y, heading: Math.PI / 2, cones: lay.ringCones(), ground: () => SURFACES.tarmac };
const q = (arr, p) => arr.length ? arr.slice().sort((x, y) => x - y)[Math.floor(p * (arr.length - 1))] : 0;
for (const [v, aim, enter] of [[12, 0.45, 8.5], [13, 0.45, 8.5], [12.5, 0.6, 9], [12, 0.45, 9]]) {
  const res = run('', 'TICK', 'adv3', setup, drivers.delayedOf(drivers.ringDriver(v, aim, 'good', enter), 0.2), 100);
  const sliding = res.slips.filter((s) => s > 0.26), deg = (x) => (x * 57.3).toFixed(0);
  const over = (lim) => (100 * sliding.filter((s) => s > lim).length / Math.max(1, sliding.length)).toFixed(0);
  console.log(`V ${v} aim ${aim} enter ${enter}: ${res.got}; sliding ${sliding.length} steps; slip deg p50 ${deg(q(sliding, 0.5))} p90 ${deg(q(sliding, 0.9))} p99 ${deg(q(sliding, 0.99))} max ${deg(q(sliding, 1))}; share over 30 deg ${over(0.52)}% 40 deg ${over(0.70)}% 45 deg ${over(0.785)}% 50 deg ${over(0.87)}% 57 deg ${over(1)}%; counter cues ${res.said.filter((c) => c.startsWith('lesDriftCounter')).length}; radius max ${Math.max(...res.radii).toFixed(1)} p95 ${q(res.radii, 0.95).toFixed(1)} p50 ${q(res.radii, 0.5).toFixed(1)}`);
}

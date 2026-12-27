// n67-path.mjs (from n61-path) - LESSON 1 AS THE WEAVE (?clearlessons): out round the cluster and back through the gap,
// brake-then-weave from 35 and 39 mph, and every way to fail; was: LESSON 1 AS A PATH (?lessonpath) on the car physics: a good dodge either side with and without
// a dab of brake, and every way to fail; the path cones touched by a good dodge (to propose how many may fall).
//   ADVLICENCE=1 ADVLESSONS2=1 LESSONPATH=1 node tools/scratch/n61-path.mjs
import * as L from '../../src/lab.ts';
const { step, reset, PHYSICS_STEP_SECONDS: dt } = await import('../../src/vehicle.ts');
const { SURFACES } = await import('../../src/world/surfaces.ts');
const { puddleSurface } = await import('../../src/world/wet.ts');
const { newLessonTwo, stepLessonTwo } = await import('../../src/missions/lessons2.ts');
const lay = await import('../../src/missions/lessonlay.ts');
const lay2 = await import('../../src/missions/lessonlay2.ts');
const { gameCar } = await import('./advancedcond.mjs');
const { LENT_BUILD } = await import('../../src/missions/advancedata.ts');
const WEAVE = lay2.WEAVE_LAY;
const MPH = 0.44704, PUD = puddleSurface(SURFACES.tarmac), P = lay.PATH_LAY;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const wrapPi = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const covers = (car, cone) => {
  const co = Math.cos(car.heading), si = Math.sin(car.heading), dx = cone.x - car.x, dy = cone.y - car.y;
  return Math.abs(dx * co + dy * si) < car.spec.len / 2 + 0.3 && Math.abs(-dx * si + dy * co) < car.spec.wid / 2 + 0.3;
};
let bad = 0;
/** One run: style picks the driver. */
function run(label, expected, style, opts = {}) {
  const build = LENT_BUILD.adv1, car = gameCar('truenoh-ae86', build.levels, build.tyre);
  reset(car, P.x, 15, Math.PI / 2);
  const state = newLessonTwo('adv1'), spots = lay.pathCones(), cones = spots.map((spot) => ({ ...spot, down: false }));
  let t = 0, crossedAt = null, maxLat = 0, said = [];
  const side = opts.side ?? 1, memo = {};
  while (t < 40 && !state.done && !state.fail) {
    car.surface = car.y < 56 ? SURFACES.tarmac : PUD;
    const front = car.y + car.spec.lf, speed = Math.hypot(car.vx, car.vy);
    if (crossedAt === null && front >= P.lineY) crossedAt = t;
    const since = crossedAt === null ? -1 : t - crossedAt;
    let inp = { steer: 0, throttle: opts.mph && speed / MPH > opts.mph ? 0.25 : 1, brake: 0 };
    if (style === 'early' && front > P.lineY - 8) inp = { steer: 0, throttle: 0, brake: 1 };
    else if (style === 'slow') inp = { steer: 0, throttle: speed < 12 ? 0.5 : 0.1, brake: 0 };
    else if (crossedAt !== null) {
      // after the line: a dab of brake (opts.dab s), then lift, and steer round the cluster
      const braking = since < (opts.dab ?? 0);
      // the lateral target by y: out to the side by the cluster, back to the middle after it
      const back = (opts.back ?? WEAVE.groupY - 2);
      const target = (posY) => style === 'straight' ? 0 : style === 'wide' ? side * 9 * clamp((posY - P.lineY) / 20, 0, 1)
        : style === 'stayout' ? side * (opts.off ?? 3) * clamp((posY - P.lineY) / 24, 0, 1)
        : side * (opts.off ?? 3) * (posY < P.clusterY + 2 ? clamp((posY - P.lineY) / 24, 0, 1)
          : clamp(1 - (posY - P.clusterY - 2) / (back - P.clusterY - 2), 0, 1));
      const ahead = 8, wantX = P.x + target(car.y + ahead);
      const want = Math.atan2(ahead, wantX - car.x);
      inp = { steer: clamp(wrapPi(want - car.heading) * 2.5, -1, 1), throttle: 0, brake: braking ? (opts.pedal ?? 0.35) : 0 };
    }
    step(car, { ...inp, handbrake: 0 }, dt); t += dt;
    for (const cone of cones) if (!cone.down && covers(car, cone)) cone.down = true;
    maxLat = Math.max(maxLat, Math.abs(car.x - P.x));
    stepLessonTwo(state, { dt, x: car.x, y: car.y, heading: car.heading, vx: car.vx, vy: car.vy, yawRate: car.yawRate,
      throttle: inp.throttle, brake: inp.brake, handbrake: 0, carLenM: car.spec.len, frontM: car.spec.lf,
      lightsOn: false, isDark: false, frontLocked: !!car.t.lockedF, knocked: cones.map((cone) => cone.down) });
    for (const one of state.cues) said.push(one.idea + (one.isUrgent ? '!' : '') + '@' + t.toFixed(1));
    state.cues = [];
  }
  const got = state.done ? 'TICK' : state.fail ? 'NO TICK ' + state.fail.key : 'NOT ENDED';
  const ok = got === expected || (expected === 'NO TICK' && got.startsWith('NO TICK'));
  if (!ok) bad++;
  const pathDown = cones.slice(3).filter((cone) => cone.down).length, clusterDown = cones.slice(0, 3).filter((cone) => cone.down).length;
  console.log(`${ok ? 'ok  ' : 'BAD '} ${label}: expected ${expected}, got ${got} at ${t.toFixed(1)} s | max side ${maxLat.toFixed(1)} m, path cones touched ${pathDown}, cluster ${clusterDown}, line ${state.mem.lineMps ? (state.mem.lineMps / MPH).toFixed(1) : '-'} mph | ${state.lines.map((l) => l.label + ' ' + l.value).join(' ; ')}`);
  console.log('       cues: ' + said.join(' '));
}
for (const mph of [35, 39]) {
  run('good, no brake, ' + mph + ' mph (east then back)', 'TICK', 'good', { mph });
  run('good, the other side, ' + mph + ' mph', 'TICK', 'good', { side: -1, mph });
  run('brake then weave, a dab, ' + mph + ' mph', 'TICK', 'good', { dab: 0.4, pedal: 0.35, mph });
  run('brake then weave, firm, ' + mph + ' mph', 'TICK', 'good', { dab: 0.6, pedal: 0.7, mph, back: 110 });
}
run('braked before the line', 'NO TICK early', 'early');
run('too slow at the line', 'NO TICK slow', 'slow');
run('straight into the cluster', 'NO TICK cone', 'straight');
run('goes out and stays out (a group cone)', 'NO TICK cone', 'stayout');
run('swung wide, out of the path', 'NO TICK', 'wide');
console.log(bad ? 'FAILED ' + bad : 'ALL OK');

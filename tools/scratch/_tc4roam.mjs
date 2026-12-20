// _tc4roam.mjs - the roaming learners, per road: passes (a car's visit to a node of that road), and
// the longest a car stood still on a road not in a bay (stuck), N s of site time per seed.
//   TCMAP=1 TCTRAFFIC=1 PARKEDSYS=1 [TCLAYOUT4=1] node tools/scratch/_tc4roam.mjs [seeds=2] [secs=600]
process.env.TCMAP = '1'; process.env.TCTRAFFIC ??= '1'; process.env.PARKEDSYS ??= '1';
const { makeCar, reset, step, PHYSICS_STEP_SECONDS: DT } = await import('../../src/vehicle.ts');
const L = await import('../../src/lab.ts');
const { carContacts } = await import('../../src/contact.ts');
const { createTraffic } = await import('../../src/traffic.ts');
const { parkMiller } = await import('../../src/core/random.ts');
const { parkStateOf } = await import('../../src/ai/driverPark.ts');
const SEEDS = +(process.argv[2] || 2), SECS = +(process.argv[3] || 600);
L.setLevel('testcentre');
const level = L.LEVEL;
const f = (p) => `(${p[0].toFixed(0)},${p[1].toFixed(0)})`;
const names = level.lanes.map((lane) => `${f(lane.pts[0])}->${f(lane.pts[lane.pts.length - 1])}`);
const total = new Array(level.lanes.length + 1).fill(0);
let worstStill = 0, stuckAt = [];
// the stub off the service road and its T-bar (x -178..-152, y -27..-1): visits, and the longest one, s
const inStub = (c) => c.x > -178 && c.x < -152 && c.y > -27 && c.y < -1;
let stubVisits = 0, stubLongest = 0, stubStillMax = 0;
for (let seed = 1; seed <= SEEDS; seed++) {
  const traffic = createTraffic({ rnd: parkMiller(seed * 7919) });
  traffic.reset(null, 0); traffic.parkBays(level.bays); traffic.startRoam(level);
  const world = traffic.roamWorld();
  const player = makeCar('hatch-fwd'); player.spec = { ...player.spec, id: 'player' }; reset(player, -280, -210, 0);
  const track = new Map(), stubSince = new Map();
  let t = 0, steps = 0;
  while (t < SECS) {
    traffic.step(DT, { player, others: [], visible: () => true, held: false });
    step(player, { steer: 0, throttle: 0, brake: 1, handbrake: 1, reverse: 0 }, DT);
    carContacts([player, ...traffic.cars]);
    t += DT; steps++;
    if (steps % 12 !== 0) continue;
    for (const rc of world.cars) {
      const park = parkStateOf(rc.host), tr = track.get(rc) ?? { x: rc.car.x, y: rc.car.y, since: 0 };
      track.set(rc, tr);
      if (Math.hypot(rc.car.x - tr.x, rc.car.y - tr.y) > 1.5 || park.phase === 'stand') { tr.x = rc.car.x; tr.y = rc.car.y; tr.since = 0; }
      else if (!rc.blocked && !rc.holding) tr.since += 12 * DT;
      const was = stubSince.get(rc);
      if (inStub(rc.car)) { if (was === undefined) { stubSince.set(rc, t); stubVisits++; } else stubLongest = Math.max(stubLongest, t - was); }
      else if (was !== undefined) { stubLongest = Math.max(stubLongest, t - was); stubSince.delete(rc); }
      if (inStub(rc.car)) stubStillMax = Math.max(stubStillMax, tr.since);
      if (tr.since > worstStill) { worstStill = tr.since; stuckAt = [rc.car.x.toFixed(0), rc.car.y.toFixed(0), t.toFixed(0)]; }
    }
  }
  const passes = world.stats.passes;
  world.graph.nodes.forEach((node, i) => { total[Math.min(node.road, total.length - 1)] += passes[i]; });
}
console.log(`seeds ${SEEDS} x ${SECS} s; worst still on the road ${worstStill.toFixed(0)} s at ${stuckAt.join(',')}`);
console.log(`stub and T-bar: ${stubVisits} visits, the longest ${stubLongest.toFixed(0)} s inside, the longest a car stood still there ${stubStillMax.toFixed(0)} s`);
level.lanes.forEach((lane, i) => {
  if (lane.pts.length > 12 && Math.hypot(lane.pts[0][0] - lane.pts[lane.pts.length - 1][0], lane.pts[0][1] - lane.pts[lane.pts.length - 1][1]) < 1) return;
  console.log(`lane ${String(i).padStart(2)} ${names[i].padEnd(22)} w${lane.width}: ${total[i]} node passes`);
});
console.log('ring', total[level.lanes.length], 'node passes');
process.exit(0);

// ch-tctraffic.mjs - THE LEARNER TRAFFIC MEASURE (?tctraffic): the Test Centre's learner cars on
// their loops for N seconds of site time, node, deterministic per seed. Counts parks completed and
// given up, cars that made no progress for 20 s, contacts between traffic cars, give-way holds,
// and the player (a car parked on a loop, or one driving through) against the traffic.
// node tools/scratch/ch-tctraffic.mjs [seeds=2] [seconds=300] [scenario=free|block|drive]
process.env.TCMAP = '1'; process.env.TCTRAFFIC = '1'; process.env.PARKEDSYS ??= '1';
const { makeCar, reset, step, PHYSICS_STEP_SECONDS: DT } = await import('../../src/vehicle.ts');
const L = await import('../../src/lab.ts');
const { carContact, carContacts } = await import('../../src/contact.ts');
const { createTraffic } = await import('../../src/traffic.ts');
const { parkMiller } = await import('../../src/core/random.ts');
const { parkStateOf } = await import('../../src/ai/driverPark.ts');
const { pursuitInput } = await import('../../src/ai/trafficPhys.ts');
const SEEDS = +(process.argv[2] || 2), SECS = +(process.argv[3] || 300), SCEN = process.argv[4] || 'free';
L.setLevel('testcentre');
const level = L.LEVEL;
const out = [];
for (let seed = 1; seed <= SEEDS; seed++) {
  const traffic = createTraffic({ rnd: parkMiller(seed * 7919) });
  traffic.reset(null, 0);
  traffic.parkBays(level.bays);
  traffic.startLoops(level);
  const world = traffic.loopWorld();
  const player = makeCar('hatch-fwd');
  player.spec = { ...player.spec, id: 'player' };
  const loopA = world.paths[0], loopB = world.paths[1];
  let drive = 0;
  if (SCEN === 'block') { const p = loopA.pts[Math.floor(loopA.n * 0.62)]; reset(player, p.x, p.y, p.h); }
  else if (SCEN === 'drive') { drive = Math.floor(loopB.n * 0.8); const p = loopB.pts[drive]; reset(player, p.x, p.y, p.h); }
  else reset(player, -280, -210, 0);
  const track = world.cars.map((lc) => ({ lc, lastX: lc.car.x, lastY: lc.car.y, since: 0, worst: 0 }));
  const touch = new Map();
  let contacts = 0, playerContacts = 0, t = 0, steps = 0, wall = 0, minGap = 99;
  const holdPoint = [];
  while (t < SECS) {
    let input = { steer: 0, throttle: 0, brake: 1, handbrake: 1, reverse: 0 };
    if (SCEN === 'drive') {
      // the player drives loop B at 5 m/s, slower than the traffic: any contact is the traffic running into it
      while (Math.hypot(loopB.pts[drive].x - player.x, loopB.pts[drive].y - player.y) < 8) drive = (drive + 1) % loopB.n;
      const speed = Math.hypot(player.vx, player.vy);
      input = pursuitInput(player, loopB.pts[drive], speed, 5, speed, 0);
    }
    const t0 = performance.now();
    traffic.step(DT, { player, others: [], visible: () => true, held: false });
    wall += performance.now() - t0;
    L.barrierClamp(player); L.solidClamp(player); L.applyGround(player, DT);
    step(player, input, DT);
    const all = [player, ...traffic.cars];
    const before = all.map((c) => [c.vx, c.vy]);
    carContacts(all);
    t += DT; steps++;
    if (steps % 12 === 0) {
      for (let a = 0; a < all.length; a++) for (let b = a + 1; b < all.length; b++) {
        if (Math.hypot(all[a].x - all[b].x, all[a].y - all[b].y) > 7) continue;
        const key = a + ':' + b;
        if (carContact(all[a], all[b]) && t - (touch.get(key) ?? -9) > 1) {
          touch.set(key, t);
          if (a === 0) playerContacts++; else contacts++;
          if (process.env.VERBOSE) { const who = (c) => { const lc = world.cars.find((x) => x.car === c); return lc ? `${world.paths.indexOf(lc.path)}/${lc.host ? parkStateOf(lc.host).phase : '-'}/v${Math.hypot(c.vx, c.vy).toFixed(1)}` : 'parked'; }; console.log(`${t.toFixed(0)}s ${who(all[a])} ${who(all[b])} at ${all[b].x.toFixed(0)},${all[b].y.toFixed(0)}`); }
        }
        if (a === 0) minGap = Math.min(minGap, Math.hypot(all[a].x - all[b].x, all[a].y - all[b].y));
      }
      for (const tr of track) {
        const moved = Math.hypot(tr.lc.car.x - tr.lastX, tr.lc.car.y - tr.lastY);
        const phase = tr.lc.host ? parkStateOf(tr.lc.host).phase : 'ring';
        if (moved > 1.5 || phase === 'stand') { tr.lastX = tr.lc.car.x; tr.lastY = tr.lc.car.y; tr.since = 0; }
        else if (!tr.lc.blocked && !tr.lc.holding) tr.since += 12 * DT;
        tr.worst = Math.max(tr.worst, tr.since);
      }
    }
  }
  let attempts = 0, completed = 0, stuck = 0, lost = 0, rejoined = 0;
  for (const lc of world.cars) if (lc.host) { const p = parkStateOf(lc.host); attempts += p.attempts; completed += p.completed; stuck += p.stuck; lost += p.lost; rejoined += p.rejoined; }
  const s = world.stats;
  out.push({ seed, scen: SCEN, cars: world.cars.length, attempts, completed, rejoined, parkStuck: stuck, parkLost: lost,
    stuckCars: track.filter((x) => x.worst > 20).length, worstStill: +Math.max(...track.map((x) => x.worst)).toFixed(1),
    contacts, playerContacts, minGap: +minGap.toFixed(2), holds: s.holds, holdS: +s.holdSeconds.toFixed(1), putBacks: s.stuckPutBacks,
    possessions: s.possessions, msPerStep: +(wall / steps).toFixed(4) });
}
for (const row of out) console.log(JSON.stringify(row));

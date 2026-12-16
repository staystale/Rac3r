// di-roam.mjs - THE ROAMING TRAFFIC MEASURE (?tctraffic): the Test Centre's roaming learner cars for
// N seconds of site time, node, deterministic per seed. Roads used, parks done / failed per bay
// kind, wakes, cars moving at once, stuck cars, contacts, give-way holds, ms a step, and a heat map.
// node tools/scratch/di-roam.mjs [seeds=2] [seconds=600] [outDir]    (TCTRAFFIC=0: no traffic)
process.env.TCMAP = '1'; process.env.TCTRAFFIC ??= '1'; process.env.PARKEDSYS ??= '1';
const { makeCar, reset, step, PHYSICS_STEP_SECONDS: DT } = await import('../../src/vehicle.ts');
const L = await import('../../src/lab.ts');
const { carContact, carContacts } = await import('../../src/contact.ts');
const { createTraffic } = await import('../../src/traffic.ts');
const { parkMiller } = await import('../../src/core/random.ts');
const { parkStateOf } = await import('../../src/ai/driverPark.ts');
const { makeCanvas } = await import('./di-png.mjs');
const SEEDS = +(process.argv[2] || 2), SECS = +(process.argv[3] || 600), DIR = process.argv[4] || '';
const ON = process.env.TCTRAFFIC !== '0';
L.setLevel('testcentre');
const level = L.LEVEL;
for (let seed = 1; seed <= SEEDS; seed++) {
  const traffic = createTraffic({ rnd: parkMiller(seed * 7919) });
  traffic.reset(null, 0);
  traffic.parkBays(level.bays);
  traffic.startRoam(level);
  const world = traffic.roamWorld();
  const player = makeCar('hatch-fwd');
  player.spec = { ...player.spec, id: 'player' };
  reset(player, -280, -210, 0);
  const track = new Map(), touch = new Map(), failKinds = {}, doneKinds = {}, lastKind = new Map(), seen = new Map();
  const heat = new Float32Array(620 * 460);
  let contacts = 0, t = 0, steps = 0, wall = 0, maxCars = 0;
  while (t < SECS) {
    const t0 = performance.now();
    traffic.step(DT, { player, others: [], visible: () => true, held: false });
    wall += performance.now() - t0;
    step(player, { steer: 0, throttle: 0, brake: 1, handbrake: 1, reverse: 0 }, DT);
    const all = [player, ...traffic.cars];
    maxCars = Math.max(maxCars, all.length);
    carContacts(all);
    t += DT; steps++;
    if (steps % 12 !== 0 || !world) continue;
    for (let a = 0; a < all.length; a++) for (let b = a + 1; b < all.length; b++) {
      if (Math.hypot(all[a].x - all[b].x, all[a].y - all[b].y) > 7) continue;
      const key = a + ':' + b;
      if (carContact(all[a], all[b]) && t - (touch.get(key) ?? -9) > 1) {
        touch.set(key, t); contacts++;
        if (process.env.VERBOSE) console.log(`contact ${t.toFixed(0)}s at ${all[b].x.toFixed(0)},${all[b].y.toFixed(0)} v${Math.hypot(all[a].vx, all[a].vy).toFixed(1)}/${Math.hypot(all[b].vx, all[b].vy).toFixed(1)}`);
      }
    }
    for (const rc of world.cars) {
      const park = parkStateOf(rc.host);
      if (park.pick) lastKind.set(rc, park.pick.bay.kind);
      const prev = seen.get(rc) ?? { stuck: 0, lost: 0, completed: 0 };
      const kind = lastKind.get(rc) ?? '?';
      if (park.stuck + park.lost > prev.stuck + prev.lost) failKinds[kind] = (failKinds[kind] ?? 0) + park.stuck + park.lost - prev.stuck - prev.lost;
      if (park.completed > prev.completed) doneKinds[kind] = (doneKinds[kind] ?? 0) + park.completed - prev.completed;
      seen.set(rc, { stuck: park.stuck, lost: park.lost, completed: park.completed });
      const speed = Math.hypot(rc.car.vx, rc.car.vy);
      const tr = track.get(rc) ?? { lastX: rc.car.x, lastY: rc.car.y, since: 0, worst: 0 };
      track.set(rc, tr);
      const moved = Math.hypot(rc.car.x - tr.lastX, rc.car.y - tr.lastY);
      if (moved > 1.5 || (park.phase === 'stand')) { tr.lastX = rc.car.x; tr.lastY = rc.car.y; tr.since = 0; }
      else if (!rc.blocked && !rc.holding) tr.since += 12 * DT;
      if (tr.since > 20 && !tr.logged && process.env.VERBOSE) { tr.logged = 1; console.log(`still ${t.toFixed(0)}s at ${rc.car.x.toFixed(0)},${rc.car.y.toFixed(0)} phase ${park.phase} park-leg ${rc.isParkLeg} route ${rc.route ? rc.route.n + '@' + rc.at : 'none'} v ${speed.toFixed(2)} vBend ${rc.route ? rc.route.vBend[rc.at].toFixed(2) : "-"} blocked ${rc.blocked} hold ${rc.holding} heading ${rc.car.heading.toFixed(2)} aim ${rc.route ? rc.route.pts[Math.min(rc.route.n - 1, rc.at + 4)].h.toFixed(2) : "-"} pt ${rc.route ? rc.route.pts[rc.at].x.toFixed(0) + "," + rc.route.pts[rc.at].y.toFixed(0) : "-"}`); }
      tr.worst = Math.max(tr.worst, tr.since);
      if (speed > 0.5 && Math.floor(t * 100) % 3 === 0) heat[Math.floor((rc.car.y + 230)) * 620 + Math.floor(rc.car.x + 310)] += 1;
    }
  }
  const row = { seed, on: ON, cars: world?.cars.length, maxLiveCars: maxCars, contacts, msPerStep: +(wall / steps).toFixed(4) };
  if (world) {
    const s = world.stats;
    let attempts = 0, completed = 0, stuck = 0, lost = 0;
    for (const rc of world.cars) { const p = parkStateOf(rc.host); attempts += p.attempts; completed += p.completed; stuck += p.stuck; lost += p.lost; }
    const stuckCars = [...track.values()].filter((x) => x.worst > 20).length;
    const share = s.visited.reduce((sum, v) => sum + v, 0) / s.visited.length;
    Object.assign(row, { roadsUsed: +(share * 100).toFixed(1), parksDone: completed, parksTried: attempts, parkStuck: stuck, parkLost: lost,
      doneKinds, failKinds, wakes: s.wakes, selfWakes: s.selfWakes, legs: s.legs, parkLegs: s.parkLegs, noBay: s.noBay,
      movingMin: s.movingMin, movingMean: +(s.movingSum / Math.max(1, s.movingSteps)).toFixed(2), movingMax: s.movingMax,
      stuckCars, worstStill: +Math.max(0, ...[...track.values()].map((x) => x.worst)).toFixed(1),
      holds: s.holds, holdS: +s.holdSeconds.toFixed(1), holdTimeouts: s.holdTimeouts, putBacks: s.stuckPutBacks });
    if (DIR) {
      const cv = makeCanvas({ x0: -310, y0: -230, x1: 310, y1: 230 }, 2);
      for (const lane of level.lanes) for (let i = 1; i < lane.pts.length; i++) cv.line(lane.pts[i - 1][0], lane.pts[i - 1][1], lane.pts[i][0], lane.pts[i][1], lane.width, [232, 232, 232]);
      for (const bay of level.bays) cv.point(bay.x, bay.y, 1.2, [205, 205, 215]);
      let top = 0; for (const v of heat) top = Math.max(top, v);
      for (let y = 0; y < 460; y++) for (let x = 0; x < 620; x++) {
        const v = heat[y * 620 + x]; if (!v) continue;
        const k = Math.min(1, Math.log(1 + v) / Math.log(1 + Math.max(1, top / 3)));
        cv.point(x - 310 + 0.5, y - 230 + 0.5, 2.2, [255 * k, 140 * (1 - k) + 40, 60 * (1 - k)], 0.35 + 0.65 * k);
      }
      cv.save(`${DIR}/heat-seed${seed}.png`);
    }
  }
  console.log(JSON.stringify(row));
}

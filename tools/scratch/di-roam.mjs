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
// every road of the level (each lane, and the ring) as points about 3 m apart, to say which have had a pass
function roadPoints(level) {
  const roads = level.lanes.map((lane, index) => ({ name: 'lane' + index, half: lane.width / 2 + 2, pts: [] }));
  roads.push({ name: 'ring', half: level.subtrack.width / 2 + 2, pts: [] });
  level.lanes.forEach((lane, index) => {
    for (let i = 1; i < lane.pts.length; i++) {
      const [ax, ay] = lane.pts[i - 1], [bx, by] = lane.pts[i], parts = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / 3));
      for (let k = 0; k <= parts; k++) roads[index].pts.push([ax + ((bx - ax) * k) / parts, ay + ((by - ay) * k) / parts]);
    }
  });
  level.subtrack.pts.forEach((p, k) => { if (k % 2 === 0) roads[roads.length - 1].pts.push([p.x, p.y]); });
  for (const road of roads) road.hit = new Uint8Array(road.pts.length);
  return roads;
}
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
  const roads = roadPoints(level);
  let dump = null;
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
        const who = (car) => { const rc = world.cars.find((x) => x.car === car); if (!rc) return 'parked-bay'; const pk = parkStateOf(rc.host); return `${pk.phase}${pk.pick ? '/' + pk.pick.bay.lot + pk.pick.bay.kind : ''}${rc.fromBay ? '/bay' : ''}`; };
        if (process.env.VERBOSE) console.log(`contact ${who(all[a])} | ${who(all[b])} ${t.toFixed(0)}s at ${all[b].x.toFixed(0)},${all[b].y.toFixed(0)} v${Math.hypot(all[a].vx, all[a].vy).toFixed(1)}/${Math.hypot(all[b].vx, all[b].vy).toFixed(1)}`);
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
      if (rc.holdS > 10 && !rc.heldLogged && process.env.VERBOSE) { rc.heldLogged = 1; dump = { until: t + 10, x: rc.car.x, y: rc.car.y }; const near = [player, ...traffic.cars].filter((o) => o !== rc.car && Math.hypot(o.x - rc.car.x, o.y - rc.car.y) < 30).map((o) => `${o.x.toFixed(0)},${o.y.toFixed(0)} v${Math.hypot(o.vx, o.vy).toFixed(1)} off${o.engineOff ? 1 : 0}`); console.log(`held ${t.toFixed(0)}s at ${rc.car.x.toFixed(0)},${rc.car.y.toFixed(0)} others ${near.join(' | ')}`); }
      if (dump && steps % 120 === 0 && t < dump.until && Math.hypot(rc.car.x - dump.x, rc.car.y - dump.y) < 30) { const pk = parkStateOf(rc.host); console.log(`  d${t.toFixed(0)} ${world.cars.indexOf(rc)} ${rc.car.x.toFixed(1)},${rc.car.y.toFixed(1)} h${(rc.car.heading % 6.283).toFixed(2)} v${speed.toFixed(1)} ${pk.phase} hold${rc.holding ? rc.holdS.toFixed(0) : 0} blk${rc.blocked ? 1 : 0} at${rc.at}/${rc.route?.n} leg${rc.isParkLeg ? 1 : 0} off${rc.car.engineOff ? 1 : 0}` + (rc.blocked ? " ROUTE " + rc.route.pts.slice(Math.max(0, rc.at - 3), rc.at + 9).map((q) => q.x.toFixed(1) + "," + q.y.toFixed(1)).join(" ") + " NODES " + rc.route.nodes.slice(0, 6).map((nn) => world.graph.nodes[nn].x.toFixed(0) + "," + world.graph.nodes[nn].y.toFixed(0) + "r" + world.graph.nodes[nn].road).join(" ") + " NEAR " + all.filter((o) => o !== rc.car && Math.hypot(o.x - rc.car.x, o.y - rc.car.y) < 12).map((o) => `[${o.x.toFixed(1)},${o.y.toFixed(1)} h${(o.heading % 6.283).toFixed(2)} v${Math.hypot(o.vx, o.vy).toFixed(1)} ${o === player ? 'PLAYER' : world.cars.some((r) => r.car === o) ? 'roam' : 'bay'}]`).join('') : '')); }
      const tr = track.get(rc) ?? { lastX: rc.car.x, lastY: rc.car.y, since: 0, worst: 0 };
      track.set(rc, tr);
      const moved = Math.hypot(rc.car.x - tr.lastX, rc.car.y - tr.lastY);
      if (moved > 1.5 || (park.phase === 'stand')) { tr.lastX = rc.car.x; tr.lastY = rc.car.y; tr.since = 0; }
      else if (!rc.blocked && !rc.holding) tr.since += 12 * DT;
      if (tr.since > 20 && !tr.logged && process.env.VERBOSE) { tr.logged = 1; console.log(`still ${t.toFixed(0)}s at ${rc.car.x.toFixed(0)},${rc.car.y.toFixed(0)} phase ${park.phase} park-leg ${rc.isParkLeg} route ${rc.route ? rc.route.n + '@' + rc.at : 'none'} v ${speed.toFixed(2)} vBend ${rc.route ? rc.route.vBend[rc.at].toFixed(2) : "-"} blocked ${rc.blocked} hold ${rc.holding} heading ${rc.car.heading.toFixed(2)} aim ${rc.route ? rc.route.pts[Math.min(rc.route.n - 1, rc.at + 4)].h.toFixed(2) : "-"} pt ${rc.route ? rc.route.pts[rc.at].x.toFixed(0) + "," + rc.route.pts[rc.at].y.toFixed(0) : "-"}`); }
      tr.worst = Math.max(tr.worst, tr.since);
      if (speed > 0.5) for (const road of roads) for (let k = 0; k < road.pts.length; k++) { if (Math.abs(road.pts[k][0] - rc.car.x) < road.half && Math.abs(road.pts[k][1] - rc.car.y) < road.half && Math.hypot(road.pts[k][0] - rc.car.x, road.pts[k][1] - rc.car.y) < road.half) road.hit[k] = 1; }
      if (speed > 0.5 && Math.floor(t * 100) % 3 === 0) heat[Math.floor((rc.car.y + 230)) * 620 + Math.floor(rc.car.x + 310)] += 1;
    }
  }
  const row = { seed, on: ON, cars: world?.cars.length, maxLiveCars: maxCars, contacts, msPerStep: +(wall / steps).toFixed(4) };
  if (world) {
    const s = world.stats;
    let attempts = 0, completed = 0, stuck = 0, lost = 0;
    for (const rc of world.cars) { const p = parkStateOf(rc.host); attempts += p.attempts; completed += p.completed; stuck += p.stuck; lost += p.lost; }
    const stuckCars = [...track.values()].filter((x) => x.worst > 20).length;
    const share = s.passes.reduce((sum, v) => sum + (v > 0 ? 1 : 0), 0) / s.passes.length;
    const roadsPassed = roads.filter((road) => road.hit.some((v) => v)).length;
    const cells = roads.reduce((sum, road) => sum + road.pts.length, 0), cellsHit = roads.reduce((sum, road) => sum + road.hit.reduce((a2, v) => a2 + v, 0), 0);
    const missed = roads.filter((road) => !road.hit.some((v) => v)).map((road) => road.name);
    Object.assign(row, { roadsUsed: +(share * 100).toFixed(1), roadsWithAPass: `${roadsPassed}/${roads.length}`, roadLengthPassed: +(100 * cellsHit / cells).toFixed(1), missedRoads: missed, nodePassesOfMissed: Object.fromEntries(missed.filter((name) => name.startsWith('lane')).map((name) => [name, world.graph.nodes.reduce((sum, node, i) => sum + (node.road === +name.slice(4) ? s.passes[i] : 0), 0)])), leastPasses: Math.min(...s.passes), parksDone: completed, parksTried: attempts, parkStuck: stuck, parkLost: lost,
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

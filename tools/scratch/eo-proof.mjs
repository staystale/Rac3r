// eo-proof.mjs - ?tcperf BEHAVIOUR PROOF (worker EO): the Test Centre at 100 % traffic for SECS of site time, node.
// The player stands at a spot; the screen test is a box round it (HALF_X x HALF_Y m + the game's 14 m margin).
// moving count, stuck over 60 s, put-backs, contacts, give-way waits (holds), and with ?tcperf on the carried
// steps, hand-overs, and the off-road starts (a car further than OFF_M from its route within 2 s of a hand-over).
// TCPERF=1 node tools/scratch/eo-proof.mjs [seeds=2] [seconds=600] [spot=-280,-210]   (one process per mode)
process.env.TCMAP = '1'; process.env.PARKEDSYS ??= '1'; process.env.TCPARK ??= '1';
const { makeCar, reset, step, PHYSICS_STEP_SECONDS: DT } = await import('../../src/vehicle.ts');
const L = await import('../../src/lab.ts');
const { carContact, carContacts } = await import('../../src/contact.ts');
const { createTraffic } = await import('../../src/traffic.ts');
const { parkMiller } = await import('../../src/core/random.ts');
const { parkStateOf } = await import('../../src/ai/driverPark.ts');
const { lodStatsOf, isRiding } = await import('../../src/ai/roamLod.ts');
const SEEDS = +(process.argv[2] || 2), SECS = +(process.argv[3] || 600);
const spot = (process.argv[4] || '-280,-210').split(',').map(Number);
const HALF_X = 37, HALF_Y = 17, MARGIN = 14, OFF_M = 2.5;
const on = process.env.TCPERF === '1';
L.setLevel('testcentre');
const level = L.LEVEL;
const distToRoute = (rc) => {
  const route = rc.route; if (!route) return 0; let best = 1e9;
  for (let i = Math.max(0, rc.at - 6); i < Math.min(route.n, rc.at + 8); i++) best = Math.min(best, Math.hypot(route.pts[i].x - rc.car.x, route.pts[i].y - rc.car.y));
  return best;
};
const SEED0 = +(process.env.EO_SEED0 || 1);
for (let seed = SEED0; seed < SEED0 + SEEDS; seed++) {
  const traffic = createTraffic({ rnd: parkMiller(seed * 7919) });
  traffic.reset(null, 0);
  traffic.parkBays(level.bays);
  traffic.startRoam(level, 1);
  const world = traffic.roamWorld();
  const player = makeCar('hatch-fwd');
  player.spec = { ...player.spec, id: 'player' };
  reset(player, spot[0], spot[1], 0);
  const visible = (x) => false;
  const vis = (x, y) => Math.abs(x - player.x) < HALF_X + MARGIN && Math.abs(y - player.y) < HALF_Y + MARGIN;
  const touch = new Map(), still = new Map(), watchList = [];
  let contacts = 0, t = 0, steps = 0, wall = 0, maxTick = 0, stuck60 = 0, worst = 0;
  let movSum = 0, movN = 0, movMin = 1e9, movMax = 0, nextSample = 1, watched = null;
  const chk = []; const lastHand = new Map();  // {rc, until, off}
  const devLast = new Map(); let anyOffMax = 0, anyOff = 0, offLast = new Map(), offStarts = 0, handChecked = 0, maxOffAfter = 0, nearContacts = 0;
  while (t < SECS) {
    const t0 = performance.now();
    traffic.step(DT, { player, others: [], visible: vis, held: false });
    const took = performance.now() - t0;
    wall += took; maxTick = Math.max(maxTick, took);
    step(player, { steer: 0, throttle: 0, brake: 1, handbrake: 1, reverse: 0 }, DT);
    const lod = lodStatsOf(world);
    if (on && lod && !lod.watch) lod.watch = watchList;
    while (watchList.length) { const h = watchList.pop(); lastHand.set(h.roamCar, { t, forced: h.isForced }); chk.push({ rc: h.roamCar, until: t + 2, off: 0, forced: h.isForced, speed: Math.hypot(h.roamCar.car.vx, h.roamCar.car.vy), bend: h.roamCar.route ? h.roamCar.route.vBend[h.roamCar.at] : 0 }); handChecked++; }
    for (let i = chk.length - 1; i >= 0; i--) { const c = chk[i]; c.off = Math.max(c.off, distToRoute(c.rc)); if (t >= c.until) { maxOffAfter = Math.max(maxOffAfter, c.off); if (c.off > OFF_M) { offStarts++; if (process.env.EO_V) console.log('OFF', JSON.stringify({ t: +t.toFixed(1), off: +c.off.toFixed(2), forced: c.forced, speed: +c.speed.toFixed(1), bend: +c.bend.toFixed(1) })); } chk.splice(i, 1); } }
    const all = [player, ...traffic.cars];
    carContacts(all);
    t += DT; steps++;
    if (steps % 12 === 0) {
      for (let a = 0; a < all.length; a++) for (let b = a + 1; b < all.length; b++) {
        if (Math.hypot(all[a].x - all[b].x, all[a].y - all[b].y) > 7) continue;
        const key = a + ':' + b;
        if (carContact(all[a], all[b]) && t - (touch.get(key) ?? -9) > 1) { touch.set(key, t); contacts++; }
      }
      for (const rc of world.cars) {
        const dev = rc.route ? distToRoute(rc) : 0; if (parkStateOf(rc.host).phase !== 'stand') anyOffMax = Math.max(anyOffMax, dev);
        if (process.env.EO_DEV && dev > +process.env.EO_DEV && t - (devLast.get(rc) ?? -99) > 10 && (devLast.set(rc, t), true)) console.log('DEV', JSON.stringify({ t: +t.toFixed(1), id: world.cars.indexOf(rc), dev: +dev.toFixed(1), x: +rc.car.x.toFixed(1), y: +rc.car.y.toFixed(1), v: +Math.hypot(rc.car.vx, rc.car.vy).toFixed(1), ride: isRiding(rc), at: rc.at, n: rc.route.n, ph: parkStateOf(rc.host).phase, hand: lastHand.has(rc) ? +(t - lastHand.get(rc).t).toFixed(1) : null, parkLeg: rc.isParkLeg }));
        if (rc.route && dev > OFF_M && t - (offLast.get(rc) ?? -9) > 2) anyOff++;
        if (rc.route && distToRoute(rc) > OFF_M) offLast.set(rc, t);
        const ph = parkStateOf(rc.host).phase, speed = Math.hypot(rc.car.vx, rc.car.vy);
        const st = still.get(rc) ?? { s: 0, ep60: false };
        still.set(rc, st);
        if (ph !== 'stand' && speed < 0.3 && !rc.isLeaving) st.s += 12 * DT; else { st.s = 0; st.ep60 = false; }
        if (st.s > 60 && !st.ep60) { st.ep60 = true; stuck60++; if (process.env.EO_V) { const c = rc.car; const near = all.filter((o) => o !== c && Math.hypot(o.x - c.x, o.y - c.y) < 15).map((o) => [Math.round(o.x - c.x), Math.round(o.y - c.y), +Math.hypot(o.vx, o.vy).toFixed(1)]); console.log('STUCK', JSON.stringify({ t: +t.toFixed(0), x: +c.x.toFixed(1), y: +c.y.toFixed(1), ph, holding: rc.holding, holdS: +rc.holdS.toFixed(0), blocked: rc.blocked, riding: isRiding(rc), at: rc.at, n: rc.route?.n, yieldUntil: +rc.yieldUntil.toFixed(0), isLeaving: rc.isLeaving, park: !!rc.isParkLeg, still: +rc.stillS.toFixed(0), near })); for (const o of world.cars) { const k = o.car; if (Math.hypot(k.x - c.x, k.y - c.y) < 30) console.log('   CAR', JSON.stringify({ dx: +(k.x - c.x).toFixed(1), dy: +(k.y - c.y).toFixed(1), h: +k.heading.toFixed(2), v: +Math.hypot(k.vx, k.vy).toFixed(1), ph: parkStateOf(o.host).phase, hold: o.holding, holdS: +o.holdS.toFixed(0), blk: o.blocked, ride: isRiding(o), still: +o.stillS.toFixed(0), yU: +o.yieldUntil.toFixed(0), dmg: k.dmg ? +Math.max(...k.dmg).toFixed(2) : 0, eng: k.engineOff, self: o === rc, hand: lastHand.has(o) ? +(t - lastHand.get(o).t).toFixed(0) + (lastHand.get(o).forced ? 'F' : 's') : null })); } } }
        worst = Math.max(worst, st.s);
      }
    }
    if (process.env.EO_WATCH && steps % 60 === 0 && t > +process.env.EO_T0 && t < +process.env.EO_T1) { const [wx, wy] = process.env.EO_WATCH.split(',').map(Number); for (const o of world.cars) { const k = o.car; if (Math.hypot(k.x - wx, k.y - wy) < 40) console.log('W', t.toFixed(1), JSON.stringify({ id: world.cars.indexOf(o), x: +k.x.toFixed(1), y: +k.y.toFixed(1), h: +k.heading.toFixed(2), v: +Math.hypot(k.vx, k.vy).toFixed(1), ph: parkStateOf(o.host).phase, hold: o.holding, blk: o.blocked, ride: isRiding(o), at: o.at, gates: process.env.EO_GATES && o.route ? o.route.gates.map((g) => [g.stopIdx, g.entryIdx, Math.round(g.centreX), Math.round(g.centreY)]).slice(0, 4) : undefined, vb: o.route ? +o.route.vBend[o.at].toFixed(1) : 0, vw: +o.vWant.toFixed(1), n: o.route?.n, yU: +o.yieldUntil.toFixed(0), hand: lastHand.has(o) ? +(t - lastHand.get(o).t).toFixed(0) + (lastHand.get(o).forced ? 'F' : 's') : null })); } }
    if (t >= nextSample) {
      nextSample += 1;
      if (t > 120) { const m = world.balance.moving; movSum += m; movN++; movMin = Math.min(movMin, m); movMax = Math.max(movMax, m); }
    }
  }
  const s = world.stats, lod = lodStatsOf(world);
  console.log(JSON.stringify({ mode: on ? 'on' : 'off', seed, secs: SECS, movingAfter120: { min: movMin, mean: +(movSum / Math.max(1, movN)).toFixed(1), max: movMax },
    anyOffRouteEpisodes: anyOff, anyOffMax: +anyOffMax.toFixed(1), stuck60, worstStill: +worst.toFixed(0), contacts, putBacks: s.stuckPutBacks, holds: s.holds, holdS: +s.holdSeconds.toFixed(0), holdTimeouts: s.holdTimeouts,
    legs: s.legs, wakes: s.wakes, yields: s.yields, msTick: +(wall / steps).toFixed(4), maxTickMs: +maxTick.toFixed(1),
    lod: lod ? { rides: lod.rides, ridden: lod.ridden, driven: lod.driven, rideShare: +(lod.ridden / Math.max(1, lod.driven)).toFixed(2), handOvers: lod.handOvers, forced: lod.forcedOvers, offRoadStarts: offStarts, handChecked, maxOffAfter: +maxOffAfter.toFixed(2) } : null }));
}
process.exit(0);

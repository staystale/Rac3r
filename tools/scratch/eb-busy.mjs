// eb-busy.mjs - THE BUSY SITE MEASURE (?tcbusy, worker EB): the Test Centre's learner traffic at a
// setup slider share (or a set number moving at once) for N seconds of site time, node, per seed.
// moving count over time, parked count, cars stuck over 10 s, contacts, put-backs, ms a tick.
// node tools/scratch/eb-busy.mjs <shares|N=n,..> [seeds=2] [seconds=600]   e.g. 0.25,0.5,0.75,1 2 600
//   a list entry 'n12' = moving target 12 at once (capacity sweep, level numbers overridden)
process.env.TCMAP = '1'; process.env.PARKEDSYS ??= '1'; process.env.TCPARK ??= '1';
const { makeCar, reset, step, PHYSICS_STEP_SECONDS: DT } = await import('../../src/vehicle.ts');
const L = await import('../../src/lab.ts');
const { carContact, carContacts } = await import('../../src/contact.ts');
const { createTraffic } = await import('../../src/traffic.ts');
const { parkMiller } = await import('../../src/core/random.ts');
const { parkStateOf } = await import('../../src/ai/driverPark.ts');
const LIST = (process.argv[2] || '0.5').split(','), SEEDS = +(process.argv[3] || 2), SECS = +(process.argv[4] || 600);
L.setLevel('testcentre');
const level = L.LEVEL;
const { BUSY_TOP } = await import('../../src/ai/roamBusy.ts');
const baseMoving = [...level.learners.moving];
for (const entry of LIST) for (let seed = 1; seed <= SEEDS; seed++) {
  let share = +entry;
  level.learners.moving = [...baseMoving];
  // 'bLO-HI-EXTRA' = the busy top set to those numbers, slider at 100 % (?tcbusy on: TCBUSY=1)
  if (entry[0] === 'b') { const [lo, hi, extra] = entry.slice(1).split('-').map(Number); BUSY_TOP.moving = [lo, hi]; BUSY_TOP.extraParked = extra; share = 1; }
  if (entry[0] === 'n') { const n = +entry.slice(1); level.learners.moving = [n, n]; share = 0.5; }
  const traffic = createTraffic({ rnd: parkMiller(seed * 7919) });
  traffic.reset(null, 0);
  traffic.parkBays(level.bays);
  traffic.startRoam(level, share);
  const world = traffic.roamWorld();
  if (!world) { console.log(JSON.stringify({ entry, seed, none: true })); continue; }
  const player = makeCar('hatch-fwd');
  player.spec = { ...player.spec, id: 'player' };
  reset(player, -280, -210, 0);
  const touch = new Map(), still = new Map();
  const series = [], at = [10, 30, 60, 120, 300, 600];
  const slow = [];
  let maxTick = 0;
  let contacts = 0, t = 0, steps = 0, wall = 0, stuck10 = 0, stuck60 = 0, worst = 0, maxLive = 0;
  let movSum = 0, movN = 0, movMin = 1e9, movMax = 0, parkSum = 0, nextSample = 1;
  const movAfter = [];
  while (t < SECS) {
    const t0 = performance.now();
    traffic.step(DT, { player, others: [], visible: () => true, held: false });
    const took = performance.now() - t0;
    wall += took;
    if (took > 8) slow.push(+took.toFixed(0) + '@' + Math.round(t));
    maxTick = Math.max(maxTick, took);
    step(player, { steer: 0, throttle: 0, brake: 1, handbrake: 1, reverse: 0 }, DT);
    const all = [player, ...traffic.cars];
    maxLive = Math.max(maxLive, all.length);
    carContacts(all);
    t += DT; steps++;
    if (steps % 12 === 0) {
      for (let a = 0; a < all.length; a++) for (let b = a + 1; b < all.length; b++) {
        if (Math.hypot(all[a].x - all[b].x, all[a].y - all[b].y) > 7) continue;
        const key = a + ':' + b;
        if (carContact(all[a], all[b]) && t - (touch.get(key) ?? -9) > 1) { touch.set(key, t); contacts++; }
      }
      for (const rc of world.cars) {
        const ph = parkStateOf(rc.host).phase;
        const speed = Math.hypot(rc.car.vx, rc.car.vy);
        const st = still.get(rc) ?? { s: 0, ep10: false, ep60: false };
        still.set(rc, st);
        if (ph !== 'stand' && speed < 0.3 && !rc.isLeaving) st.s += 12 * DT; else { st.s = 0; st.ep10 = false; st.ep60 = false; }
        if (st.s > 10 && !st.ep10) { st.ep10 = true; stuck10++; }
        if (st.s > 60 && !st.ep60) { st.ep60 = true; stuck60++; }
        worst = Math.max(worst, st.s);
      }
    }
    if (t >= nextSample) {
      nextSample += 1;
      const parked = traffic.parked.length + world.cars.filter((rc) => parkStateOf(rc.host).phase === 'stand' && !rc.isLeaving && rc.parkedAt > 0).length;
      const moving = world.balance.moving;
      parkSum += parked;
      if (at.includes(Math.round(t))) series.push(`${Math.round(t)}s:${moving}/${parked}`);
      if (t > 120) { movSum += moving; movN++; movMin = Math.min(movMin, moving); movMax = Math.max(movMax, moving); }
    }
  }
  const s = world.stats;
  console.log(JSON.stringify({ entry, seed, target: world.moving, roamCars: world.cars.length, bayCarsLeft: traffic.parked.length,
    series: series.join(' '), movingAfter120: { min: movMin, mean: +(movSum / Math.max(1, movN)).toFixed(1), max: movMax },
    parkedMean: +(parkSum / SECS).toFixed(0), stuck10, stuck60, worstStill: +worst.toFixed(0), contacts, putBacks: s.stuckPutBacks,
    holds: s.holds, holdS: +s.holdSeconds.toFixed(0), holdTimeouts: s.holdTimeouts, legs: s.legs, wakes: s.wakes, maxLive,
    maxTickMs: +maxTick.toFixed(1), slowTicks: slow.length, slowest: slow.sort((a, b) => parseInt(b) - parseInt(a)).slice(0, 6).join(' '), yields: s.yields, msTick: +(wall / steps).toFixed(4), wallS: +(wall / 1000).toFixed(1) }));
}

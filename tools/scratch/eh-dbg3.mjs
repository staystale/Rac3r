// eh-jam.mjs - WHERE AND WHY cars stand still over 10 s and where cars touch, at a moving target n.
// node tools/scratch/eh-jam.mjs <n> <seed> <seconds>
process.env.TCMAP = '1'; process.env.PARKEDSYS ??= '1'; process.env.TCPARK ??= '1';
const { makeCar, reset, step, PHYSICS_STEP_SECONDS: DT } = await import('../../src/vehicle.ts');
const L = await import('../../src/lab.ts');
const { carContact, carContacts } = await import('../../src/contact.ts');
const { createTraffic } = await import('../../src/traffic.ts');
const { parkMiller } = await import('../../src/core/random.ts');
const { parkStateOf } = await import('../../src/ai/driverPark.ts');
const N = +(process.argv[2] || 12), SEED = +(process.argv[3] || 1), SECS = +(process.argv[4] || 600);
L.setLevel('testcentre');
const level = L.LEVEL;
if (!process.env.SHARE) level.learners.moving = [N, N];
const { BUSY_TOP, RULES_TOP } = await import('../../src/ai/roamBusy.ts'); RULES_TOP[0] = N; RULES_TOP[1] = N;
if (!process.env.SHARE) { BUSY_TOP.moving = [N, N]; BUSY_TOP.extraParked = +(process.env.EXTRA || 0); }
const traffic = createTraffic({ rnd: parkMiller(SEED * 7919) });
traffic.reset(null, 0); traffic.parkBays(level.bays); traffic.startRoam(level, process.env.SHARE ? +process.env.SHARE : process.env.TCBUSY ? 1 : 0.5);
globalThis.EHDBG = true; const world = traffic.roamWorld();
const player = makeCar('hatch-fwd'); player.spec = { ...player.spec, id: 'player' }; reset(player, -280, -210, 0);
const still = new Map(), touch = new Map();
let t = 0, steps = 0;
const info = (rc) => { const pk = parkStateOf(rc.host); return `#${world.cars.indexOf(rc)} (${rc.car.x.toFixed(0)},${rc.car.y.toFixed(0)}) ph=${pk.phase}${pk.pick ? '/' + pk.pick.bay.lot + pk.pick.bay.kind : ''} blk=${rc.blocked ? 1 : 0} hold=${rc.holding ? rc.holdS.toFixed(0) : 0} leave=${rc.isLeaving ? 1 : 0} v=${Math.hypot(rc.car.vx, rc.car.vy).toFixed(1)}`; };
const nameOf = (car) => { const rc = world.cars.find((x) => x.car === car); return rc ? info(rc) : car === player ? 'PLAYER' : `bay(${car.x.toFixed(0)},${car.y.toFixed(0)})`; };
while (t < SECS) {
  traffic.step(DT, { player, others: [], visible: () => true, held: false });
  step(player, { steer: 0, throttle: 0, brake: 1, handbrake: 1, reverse: 0 }, DT);
  const all = [player, ...traffic.cars];
  carContacts(all);
  t += DT; steps++;
  if (process.env.DUMP && Math.abs(t - +process.env.DUMP) < DT / 2) {
    const [dx0, dy0] = process.env.DUMPAT.split(',').map(Number);
    for (const c of all) { if (Math.hypot(c.x - dx0, c.y - dy0) > 30) continue; const rc = world.cars.find((r) => r.car === c);
      console.log('DUMP', rc ? info(rc) : c === player ? 'PLAYER' : 'bay', 'h=' + (c.heading % 6.283).toFixed(2), 'pos', c.x.toFixed(1), c.y.toFixed(1), rc && rc.route ? 'at ' + rc.at + '/' + rc.route.n + ' ' + rc.route.pts.slice(rc.at, rc.at + 40).filter((_, i) => i % 6 === 0).map((q) => q.x.toFixed(0) + ',' + q.y.toFixed(0)).join(' ') : ''); }
  }
  if (process.env.DUMP && Math.abs(t - +process.env.DUMP) < DT / 2) { const { aheadCap } = await import('../../src/ai/driverPark.ts'); const { parkMarked } = await import('../../src/ai/driverPark.ts'); for (const rc of world.cars) { if (Math.hypot(rc.car.x + 214, rc.car.y) > 12) continue; const cap = aheadCap(rc.car, all); console.log('CAPDBG', world.cars.indexOf(rc), 'noseCap', cap.toFixed(1), 'stillS', rc.stillS.toFixed(1), 'blocked', rc.blocked, 'yieldUntil', rc.yieldUntil.toFixed(1), 'clock', world.clock.toFixed(1), 'phase', parkStateOf(rc.host).phase, 'gates', rc.route ? rc.route.gates.map((g) => g.stopIdx + '/' + g.entryIdx + (g.rule ? 'R' : g.sense ? 'O' : 'J')).join(' ') : '-', 'at', rc.at); } }
  if (steps % 12) continue;
  for (let a = 0; a < all.length; a++) for (let b = a + 1; b < all.length; b++) {
    if (Math.hypot(all[a].x - all[b].x, all[a].y - all[b].y) > 7) continue;
    const key = a + ':' + b;
    if (carContact(all[a], all[b]) && t - (touch.get(key) ?? -9) > 3) { touch.set(key, t); console.log(`CONTACT ${t.toFixed(0)}s ${nameOf(all[a])} | ${nameOf(all[b])}`); }
  }
  for (const rc of world.cars) {
    const ph = parkStateOf(rc.host).phase, speed = Math.hypot(rc.car.vx, rc.car.vy);
    const st = still.get(rc) ?? { s: 0, ep: 0 }; still.set(rc, st);
    if (ph !== 'stand' && speed < 0.3 && !rc.isLeaving) st.s += 12 * DT; else { st.s = 0; st.ep = 0; }
    if (st.s > 10 && st.ep < 1) { st.ep = 1; const near = world.cars.filter((o) => o !== rc && Math.hypot(o.car.x - rc.car.x, o.car.y - rc.car.y) < 14).map(info).join(' ; '); console.log(`STILL10 ${t.toFixed(0)}s ${info(rc)} NEAR ${near}`); }
    if (st.s > 60 && st.ep < 2) { st.ep = 2; console.log(`STILL60 ${t.toFixed(0)}s ${info(rc)}`); }
  }
}
console.log('putBacks', world.stats.stuckPutBacks, 'holds', world.stats.holds);

// du-tcslider.mjs - THE TEST CENTRE TRAFFIC SLIDER (?tctraffic): the roaming learner cars for N s of
// site time at each slider share (traffic.startRoam(level, share)): cars made, moving at once
// (min / mean / max), contacts among cars, worst time a car stood still. node, deterministic.
// node tools/scratch/du-tcslider.mjs [seconds=120] [shares=0,0.25,0.5,0.75,1]
process.env.TCMAP = '1'; process.env.TCTRAFFIC = '1'; process.env.PARKEDSYS = '1';
const { makeCar, reset, step, PHYSICS_STEP_SECONDS: DT } = await import('../../src/vehicle.ts');
const L = await import('../../src/lab.ts');
const { carContact } = await import('../../src/contact.ts');
const { createTraffic } = await import('../../src/traffic.ts');
const { parkMiller } = await import('../../src/core/random.ts');
const SECS = +(process.argv[2] || 120);
const SHARES = (process.argv[3] || '0,0.25,0.5,0.75,1').split(',').map(Number);
L.setLevel('testcentre');
const level = L.LEVEL;
for (const share of SHARES) {
  const traffic = createTraffic({ rnd: parkMiller(7919) });
  traffic.reset(null, 0);
  traffic.parkBays(level.bays);
  traffic.startRoam(level, share);
  const world = traffic.roamWorld();
  const player = makeCar('hatch-fwd');
  player.spec = { ...player.spec, id: 'player' };
  reset(player, -280, -210, 0);
  const start = world ? world.cars.length : 0;
  let contacts = 0, steps = 0, live = 0;
  const touch = new Map();
  for (let time = 0; time < SECS; time += DT, steps++) {
    traffic.step(DT, { player, others: [], visible: () => true, held: false });
    step(player, { steer: 0, throttle: 0, brake: 1, handbrake: 1, reverse: 0 }, DT);
    if (steps % 12) continue;
    const all = traffic.cars;
    live = Math.max(live, all.length);
    for (let a = 0; a < all.length; a++) for (let b = a + 1; b < all.length; b++) {
      if (Math.hypot(all[a].x - all[b].x, all[a].y - all[b].y) > 7) continue;
      const key = a + ':' + b;
      if (carContact(all[a], all[b]) && time - (touch.get(key) ?? -9) > 1) { touch.set(key, time); contacts++; }
    }
  }
  const stats = world?.stats;
  console.log(JSON.stringify({ share, moving: world?.moving ?? null, carsAtStart: start,
    cars: world ? world.cars.length : 0, movingMin: stats?.movingMin ?? 0,
    movingMean: stats ? +(stats.movingSum / Math.max(1, stats.movingSteps)).toFixed(2) : 0,
    movingMax: stats?.movingMax ?? 0, maxLiveCars: live, contacts,
    putBacks: stats?.stuckPutBacks ?? 0, wakes: stats?.wakes ?? 0 }));
}

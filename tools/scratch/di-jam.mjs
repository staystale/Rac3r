// di-jam.mjs - who holds for whom round a place (default the east feeder), seed 2, from t0 to t1
process.env.TCMAP = '1'; process.env.TCTRAFFIC = '1'; process.env.PARKEDSYS = '1';
const { makeCar, reset, step, PHYSICS_STEP_SECONDS: DT } = await import('../../src/vehicle.ts');
const L = await import('../../src/lab.ts');
const { carContacts } = await import('../../src/contact.ts');
const { createTraffic } = await import('../../src/traffic.ts');
const { parkMiller } = await import('../../src/core/random.ts');
const { parkStateOf } = await import('../../src/ai/driverPark.ts');
const { blockerOf } = await import('../../src/ai/revRoom.ts');
L.setLevel('testcentre');
const level = L.LEVEL, seed = +(process.argv[2] || 2), t0 = +(process.argv[3] || 425), t1 = +(process.argv[4] || 450);
const cx = +(process.argv[5] || 214), cy = +(process.argv[6] || 0);
const traffic = createTraffic({ rnd: parkMiller(seed * 7919) });
traffic.reset(null, 0); traffic.parkBays(level.bays); traffic.startRoam(level);
const world = traffic.roamWorld();
const player = makeCar('hatch-fwd'); player.spec = { ...player.spec, id: 'player' }; reset(player, -280, -210, 0);
let t = 0, steps = 0;
while (t < t1) {
  traffic.step(DT, { player, others: [], visible: () => true, held: false });
  step(player, { steer: 0, throttle: 0, brake: 1, handbrake: 1, reverse: 0 }, DT);
  carContacts([player, ...traffic.cars]);
  t += DT; steps++;
  if (t < t0 || steps % 240) continue;
  console.log('--- t', t.toFixed(0));
  world.cars.forEach((rc, i) => {
    const c = rc.car; if (Math.hypot(c.x - cx, c.y - cy) > 45) return;
    const b = blockerOf(c, [player, ...traffic.cars]);
    console.log(i, c.x.toFixed(1), c.y.toFixed(1), 'h', (c.heading % 6.283).toFixed(2), 'v', Math.hypot(c.vx, c.vy).toFixed(1), parkStateOf(rc.host).phase, 'hold', rc.holding, rc.holdS.toFixed(0), 'blk', b ? `gap${b.gap.toFixed(1)} lat${b.lat.toFixed(1)}` : '-', 'at', rc.at + '/' + rc.route?.n, 'still', rc.stillS.toFixed(0), 'leg', rc.isParkLeg, 'off', c.engineOff ? 1 : 0);
  });
}

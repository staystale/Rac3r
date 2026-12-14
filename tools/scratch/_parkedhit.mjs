// tools/scratch/_parkedhit.mjs - the owner's bug (12-14): hit a Test Centre bay car, then count
// the exhaust puffs it throws over 10 s of frames (render/enginesmoke.ts emitEngineSmoke through a
// counting emitter), whether its engine voice would be heard (game/aiengines.ts rule), its
// engineOff, its throttle and its speed. PARKEDSYS=1 node tools/scratch/_parkedhit.mjs
process.env.TCMAP = '1';
const { makeCar, step, reset, PHYSICS_STEP_SECONDS: DT } = await import('../../src/vehicle.ts');
const L = await import('../../src/lab.ts');
const { carContacts } = await import('../../src/contact.ts');
const { hit } = await import('../../src/damage.ts');
const { createTraffic } = await import('../../src/traffic.ts');
const { emitEngineSmoke } = await import('../../src/render/enginesmoke.ts');
L.setLevel('testcentre');
const ROW = -58.85, HIT_AT = -90, COAST = { steer: 0, throttle: 0, brake: 0, handbrake: 0, reverse: 0 };
for (const kmh of [20, 40]) {
  const hitter = makeCar('hatch-rwd');
  reset(hitter, HIT_AT - 8, ROW, 0);
  hitter.vx = kmh / 3.6;
  const traffic = createTraffic();
  traffic.parkBays([{ x: HIT_AT, y: ROW, heading: 0, len: 5, wid: 2.5, kind: 'forward', lot: 'T',
    carId: 'hatch-rwd' }]);
  let puffs = 0, backfires = 0, maxThrottle = 0, nose = 0;
  const count = () => { puffs++; };
  const car = traffic.parked[0].car;
  for (let tick = 0; tick < 12 * 120; tick++) {
    traffic.step(DT, { player: hitter, others: [] });
    const cars = traffic.cars;
    L.applyGround(hitter, DT);
    step(hitter, COAST, DT);
    const all = [hitter, ...cars], start = all.map((each) => [each.vx, each.vy]);
    carContacts(all);
    all.forEach((each, i) => hit(each, start[i][0], start[i][1]));
    maxThrottle = Math.max(maxThrottle, car.throttleUsed || 0);
    if (tick > 2 * 120 && tick % 2 === 0 && car.dmg) {
      const before = puffs;
      emitEngineSmoke(count, () => { nose++; }, car, 1 / 60);
      void before;
    }
  }
  backfires = car.backfires || 0;
  console.log(`${kmh} km/h: dmg ${!!car.dmg} engineOff ${car.engineOff} exhaust-road-puffs ${puffs}`
    + ` backfires ${backfires} over-puffs(steam/smoke from damage) ${nose}`
    + ` maxThrottle ${maxThrottle.toFixed(2)} moved ${(car.x - HIT_AT).toFixed(2)} m`);
}

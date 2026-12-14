// tools/scratch/_tcparkhit.mjs - a hatch hits a PARKED car (the Test Centre's real parked car:
// ai/trafficParked.ts) and a plain stationary car (what an AI car at rest is: footbrake held), through
// the same sim order as game/sim.ts: speeds and damage after. node tools/scratch/_tcparkhit.mjs
process.env.TCMAP = '1';
const { makeCar, step, reset, PHYSICS_STEP_SECONDS: DT } = await import('../../src/vehicle.ts');
const L = await import('../../src/lab.ts');
const { carContacts } = await import('../../src/contact.ts');
const { hit } = await import('../../src/damage.ts');
const { createTraffic } = await import('../../src/traffic.ts');
const { stepTrafficBody } = await import('../../src/ai/trafficPhys.ts');
L.setLevel('testcentre');
const ROW = -58.85, HIT_AT = -90;
const FOOT = { steer: 0, throttle: 0, brake: 1, handbrake: 0, reverse: 0 };
const HAND = { steer: 0, throttle: 0, brake: 0, handbrake: 1, reverse: 0 };
const COAST = { steer: 0, throttle: 0, brake: 0, handbrake: 0, reverse: 0 };
const damageOf = (car) => 'bill ' + (car.dmgBill || 0).toFixed(0) + ' hits ' + (car.dmgHits || 0)
  + ' crush ' + JSON.stringify((car.crushL || []).map((v) => +v.toFixed(2)))
  + ' wheelsOff ' + JSON.stringify(car.wheelOff || []);
function run(targetId, kmh, kind) {
  const parked = kind === 'parked';
  const hitter = makeCar(process.env.HITTER || 'hatch-rwd');
  reset(hitter, HIT_AT - 8, ROW, 0);
  hitter.vx = kmh / 3.6;
  let others = [], plain = null, traffic = null;
  if (parked) {
    traffic = createTraffic();
    traffic.parkBays([{ x: HIT_AT, y: ROW, heading: 0, len: 5, wid: 2.5, kind: 'forward', lot: 'T', carId: targetId }]);
  } else {
    plain = makeCar(targetId);
    reset(plain, HIT_AT, ROW, 0);
    plain.pedals = kind === 'handbrake' ? HAND : FOOT;
  }
  let out = null;
  for (let tick = 0; tick < 5 * 120; tick++) {
    if (traffic) traffic.step(DT, { player: hitter, others: [] });
    const cars = traffic ? traffic.cars : [plain];
    L.applyGround(hitter, DT);
    step(hitter, COAST, DT);
    if (plain) { L.applyGround(plain, DT); step(plain, plain.pedals, DT); }
    const all = [hitter, ...cars], start = all.map((car) => [car.vx, car.vy]);
    carContacts(all);
    all.forEach((car, i) => hit(car, start[i][0], start[i][1]));
    if (tick === 4 * 120) {
      const target = traffic ? traffic.parked[0].car : plain;
      out = { hitter: Math.hypot(hitter.vx, hitter.vy) * 3.6, target: Math.hypot(target.vx, target.vy) * 3.6,
        moved: target.x - HIT_AT, hitterX: hitter.x, hitterDmg: damageOf(hitter), targetDmg: damageOf(target) };
    }
  }
  return out;
}
for (const targetId of ['hatch-rwd', 'transfit-van']) for (const kmh of [30, 60]) {
  for (const kind of ['parked', 'handbrake', 'footbrake']) {
    const r = run(targetId, kmh, kind);
    console.log(`${targetId.padEnd(12)} ${String(kmh).padStart(2)} km/h ${kind.padEnd(9)} hitter ${r.hitter.toFixed(1)} km/h, target ${r.target.toFixed(1)} km/h, target moved ${r.moved.toFixed(2)} m, hitter at x ${r.hitterX.toFixed(2)}`);
    console.log('     hitter dmg', r.hitterDmg, '| target dmg', r.targetDmg);
  }
}

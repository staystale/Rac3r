// _trailhill.mjs - A TRAILER ON A HILL, in node with the game's own steps (the ground, the car, the
// trailer) on the endless road with the ground rising GRADE along it: speed after 40 s flat out
// from rest, 80-0 km/h, a coast from 60 km/h, and how far a stopped rig drifts in 20 s held by the
// brake, by the handbrake alone and by nothing; reversing. node tools/scratch/_trailhill.mjs [rig,rig]
process.env.TOWING = '1';
const { makeCar, reset, step, PHYSICS_STEP_SECONDS: DT } = await import('../../src/vehicle.ts');
const L = await import('../../src/lab.ts');
const hw = await import('../../src/highway.ts');
const { createAIDriver } = await import('../../src/ai/circuit.ts');
const { aiTraits } = await import('../../src/ai/traits.ts');
const { attachTrailer, stepTrailer } = await import('../../src/physics/trailer.ts');
hw.addHighwayLevel();
L.setLevel('highway');
const level = L.LEVEL;
const RIGS = { curtain: ['scanyah-r450', 'curtain'], logs: ['volvoh-fh460', 'haulage-logs'],
  bare: ['scanyah-r450', 'none'], caravan: ['hatch-fwd', 'caravan-single', 1],
  horsebox: ['strange-l322', 'horsebox-two', 1] };

/** One run: from a speed (km/h) at a grade with fixed pedals; returns speed, distance, hitch. */
function run(rig, grade, fromKph, pedals, seconds, untilStop = false) {
  const [id, choice, isTow] = RIGS[rig];
  hw.setHighwayPreset(level, 'motorway', 'countryside');
  hw.resetHighway(level);
  level.climb = grade ? (dist) => grade * (Number.isFinite(dist) ? dist : 0) : undefined;
  const lane = level._hw.geo.centres[1] ?? level._hw.geo.centres[0];
  const start = hw.roadPose(level, 400, lane), car = makeCar(id);
  reset(car, start.x, start.y, start.h);
  for (let i = 0; i < 400 && level._hw.q?.s == null; i++) hw.stepHighway(level, car);
  if (isTow) car.towBody = choice; else car.trailerChoice = choice;
  if (choice !== 'none') attachTrailer(car);
  car.tcsOn = !!car.spec.aids?.tcs; car.absOn = !!car.spec.aids?.abs;
  const trailer = car.trailer, speed0 = fromKph / 3.6;
  for (const body of [car, trailer]) if (body) {
    body.vx = Math.cos(start.h) * speed0; body.vy = Math.sin(start.h) * speed0;
  }
  const driver = createAIDriver(level, aiTraits(4, 0, 1, 99));
  let dist = 0, time = 0;
  for (; time < seconds; time += DT) {
    const steer = fromKph || pedals.throttle
      ? driver.drive(car, DT, { cars: [], vMax: 200, lap: 1, laps: 99,
        road: { middleOff: null, hand: 1 } }).steer : 0;
    const input = { steer, throttle: 0, brake: 0, handbrake: 0, reverse: 0, ...pedals };
    L.applyGround(car, DT);
    step(car, input, DT);
    if (trailer) { L.applyGround(trailer, DT); stepTrailer(car, input.brake, DT); }
    hw.stepHighway(level, car);
    const along = car.vx * Math.cos(car.heading) + car.vy * Math.sin(car.heading);
    dist += along * DT;
    if (untilStop && along < 0.2) break;
  }
  const along = car.vx * Math.cos(car.heading) + car.vy * Math.sin(car.heading);
  const hitch = trailer ? Math.abs(Math.sin(trailer.heading - car.heading)) * 57.3 : 0;
  return { kph: +(along * 3.6).toFixed(1), dist: +dist.toFixed(2), time: +time.toFixed(1),
    hitch: +hitch.toFixed(1), free: !!trailer?.pinFree };
}
const names = (process.argv[2] || Object.keys(RIGS).join()).split(',');
for (const rig of names) for (const grade of [0, 0.04, 0.07, 0.12, -0.04, -0.07, -0.12]) {
  const pull = run(rig, grade, 0, { throttle: 1 }, 40), stop = run(rig, grade, 80, { brake: 1 }, 60, true);
  const coast = run(rig, grade, 60, {}, 15), hold = run(rig, grade, 0, { brake: 1 }, 20);
  const hand = run(rig, grade, 0, { handbrake: 1 }, 20), none = run(rig, grade, 0, {}, 20);
  const half = run(rig, grade, 0, { brake: 0.3 }, 20), back = run(rig, grade, 0, { brake: 1, reverse: 1 }, 6);
  console.log(rig.padEnd(9), `${(grade * 100).toFixed(0)}%`.padStart(4), `40s ${pull.kph}`,
    `| 80-0 ${stop.dist} m hitch ${stop.hitch}${stop.free ? ' PIN' : ''}`, `| coast60 ${coast.kph}`,
    `| drift: brake ${hold.dist} brake.3 ${half.dist} hand ${hand.dist} none ${none.dist}`,
    `| rev ${back.kph}`);
}

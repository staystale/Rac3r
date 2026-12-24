// _trailhilldbg.mjs - why a rig cannot climb, and whether the hill's pull adds up to the height it
// climbed: a trace of a launch and the work against the height. node ... <car> <trailer> <grade> [kph] [thr]
const { makeCar, reset, step, PHYSICS_STEP_SECONDS: DT } = await import('../../src/vehicle.ts');
const L = await import('../../src/lab.ts');
const hw = await import('../../src/highway.ts');
const { createAIDriver } = await import('../../src/ai/circuit.ts');
const { aiTraits } = await import('../../src/ai/traits.ts');
const { attachTrailer, stepTrailer } = await import('../../src/physics/trailer.ts');
const [id, choice, gradeArg, kph = '0', thr = '1'] = process.argv.slice(2), grade = +gradeArg;
hw.addHighwayLevel(); L.setLevel('highway');
const level = L.LEVEL;
hw.setHighwayPreset(level, 'motorway', 'countryside'); hw.resetHighway(level);
level.climb = grade ? (dist) => grade * (Number.isFinite(dist) ? dist : 0) : undefined;
const lane = level._hw.geo.centres[1], start = hw.roadPose(level, 400, lane), car = makeCar(id);
reset(car, start.x, start.y, start.h);
for (let i = 0; i < 400 && level._hw.q?.s == null; i++) hw.stepHighway(level, car);
car.trailerChoice = choice; if (choice !== 'none') attachTrailer(car);
car.tcsOn = !!car.spec.aids?.tcs; car.absOn = !!car.spec.aids?.abs;
const trailer = car.trailer;
for (const body of [car, trailer]) if (body) { body.vx = Math.cos(start.h) * kph / 3.6; body.vy = Math.sin(start.h) * kph / 3.6; }
console.log('mass', car.spec.mass, trailer?.spec.mass, 'mu', car.spec.mu, 'lf/lr', car.spec.lf, car.spec.lr, 'layout', car.spec.drive ?? car.spec.driven);
const driver = createAIDriver(level, aiTraits(4, 0, 1, 99));
const work = [0, 0]; let z0 = null, steps = 0;
for (let time = 0; time < 30; time += DT, steps++) {
  const steer = driver.drive(car, DT, { cars: [], vMax: 200, lap: 1, laps: 99, road: { middleOff: null, hand: 1 } }).steer;
  L.applyGround(car, DT); step(car, { steer, throttle: +thr, brake: 0, handbrake: 0, reverse: 0 }, DT);
  if (trailer) { L.applyGround(trailer, DT); stepTrailer(car, 0, DT); }
  [car, trailer].forEach((body, i) => { if (body) work[i] += (body.slopeLong || 0) / body.spec.mass / 9.81 * (body.vx * Math.cos(body.heading) + body.vy * Math.sin(body.heading)) * DT; });
  hw.stepHighway(level, car);
  const z = [car, trailer].map((b) => b && (b.groundF + b.groundR) / 2);
  z0 ??= z;
  if (steps % 240 === 0) console.log(time.toFixed(0), 'v', (Math.hypot(car.vx, car.vy) * 3.6).toFixed(1), 'gear', car.gear, 'rpm', car.rpm.toFixed(0), 'clutch', (car.clutch ?? 0).toFixed(2), 'spin', (car.wheelSpin || 0).toFixed(1), 'drive', car.t.driveForce?.toFixed?.(0), 'sl', (car.slopeLong || 0).toFixed(0), (trailer?.slopeLong || 0).toFixed(0), 'shift', (car.shiftTimer || 0).toFixed(2), 'z', z.map((v, i) => v == null ? '-' : (v - z0[i]).toFixed(2)).join('/'), 'work-m', work.map((w) => (-w).toFixed(2)).join('/'));
}

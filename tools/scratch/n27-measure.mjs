// n27-measure.mjs - the advanced lessons' measured numbers: run-up to a speed from rest, and the
// stopping distance from it on the ground, for the lesson cars. node tools/scratch/n27-measure.mjs [car]
const { step, reset, PHYSICS_STEP_SECONDS: dt } = await import('../../src/vehicle.ts');
const { SURFACES } = await import('../../src/world/surfaces.ts');
const { puddleSurface, dampSurface } = await import('../../src/world/wet.ts');
const { gameCar } = await import('./advancedcond.mjs');
const id = process.argv[2] || 'truenoh-ae86';
const PUD = puddleSurface(SURFACES.tarmac), DAMP = dampSurface(SURFACES.tarmac, 1);
const MPH = 0.44704;
for (const [label, ground] of [['dry tarmac', SURFACES.tarmac], ['damp', DAMP]]) {
  const car = gameCar(id); reset(car, 0, 0, Math.PI / 2); car.surface = ground;
  const got = {}; let t = 0;
  while (t < 30 && !got[40]) {
    step(car, { steer: 0, throttle: 1, brake: 0, handbrake: 0 }, dt); t += dt;
    const v = Math.hypot(car.vx, car.vy) / MPH;
    for (const mph of [30, 35, 40]) if (!got[mph] && v >= mph) got[mph] = [car.y, t];
  }
  console.log(id, label, 'run-up from rest:', Object.entries(got).map(([m, [d, s]]) => `${m} mph at ${d.toFixed(0)} m (${s.toFixed(1)} s)`).join('; '));
}
// stopping from speed on puddle / damp / dry: full brake straight, and with the pedal as a person does (0.8)
for (const [label, ground] of [['puddle', PUD], ['damp', DAMP], ['dry', SURFACES.tarmac]]) {
  for (const mph of [30, 36, 40]) for (const pedal of [1, 0.7]) {
    const car = gameCar(id); reset(car, 0, 0, Math.PI / 2); car.surface = SURFACES.tarmac;
    const v0 = mph * MPH; car.vx = 0; car.vy = v0; car.gear = 3; car.rpm = 3500;
    for (let i = 0; i < 120; i++) step(car, { steer: 0, throttle: 0.3, brake: 0, handbrake: 0 }, dt);
    car.surface = ground; const y0 = car.y, v1 = Math.hypot(car.vx, car.vy);
    let t = 0;
    while (t < 20 && Math.hypot(car.vx, car.vy) > 0.3) { step(car, { steer: 0, throttle: 0, brake: pedal, handbrake: 0 }, dt); t += dt; }
    console.log(id, label, mph, 'mph (', v1.toFixed(1), 'm/s ) pedal', pedal, 'stops in', (car.y - y0).toFixed(1), 'm,', t.toFixed(1), 's');
  }
}

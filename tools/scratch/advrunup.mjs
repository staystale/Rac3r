// advrunup.mjs - HOW MANY METRES A LESSON'S CAR NEEDS FROM REST: full throttle along a straight, the ground by place
// (dry road, then puddle from the pan's edge), the distance to each speed. node tools/scratch/advrunup.mjs [car]
const { step, reset, PHYSICS_STEP_SECONDS: dt } = await import('../../src/vehicle.ts');
const { SURFACES } = await import('../../src/world/surfaces.ts');
const { puddleSurface } = await import('../../src/world/wet.ts');
const { gameCar } = await import('./advancedcond.mjs');
const id = process.argv[2] || 'truenoh-ae86', PUD = puddleSurface(SURFACES.tarmac);
for (const [label, panAt] of [['all dry tarmac', 1e9], ['dry road to y 55, then puddle', 55], ['puddle all the way', -1e9]]) {
  const car = gameCar(id); reset(car, 0, 4, Math.PI / 2);
  const got = {}; let t = 0;
  while (t < 20 && !got[12.5]) {
    car.surface = car.y < panAt ? SURFACES.tarmac : PUD;
    step(car, { steer: 0, throttle: 1, brake: 0, handbrake: 0 }, dt); t += dt;
    const v = Math.hypot(car.vx, car.vy);
    for (const target of [11.11, 12.5]) if (!got[target] && v >= target) got[target] = [car.y - 4, t];
  }
  console.log(id, label + ':', Object.entries(got).map(([v, [m, s]]) => `${(v * 3.6).toFixed(0)} km/h after ${m.toFixed(0)} m (${s.toFixed(1)} s)`).join('; ') || 'never reaches 40 km/h in 20 s');
}

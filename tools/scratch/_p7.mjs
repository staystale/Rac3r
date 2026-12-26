const { step, reset, PHYSICS_STEP_SECONDS: dt } = await import('../../src/vehicle.ts');
const { SURFACES } = await import('../../src/world/surfaces.ts');
const { dampSurface } = await import('../../src/world/wet.ts');
const { gameCar } = await import('./advancedcond.mjs');
const { streetDriver } = await import('./advdrivers.mjs');
const car = gameCar('kiya-pickanto'); car.surface = dampSurface(SURFACES.tarmac, 1); reset(car, 2, 24, Math.PI / 2);
const drv = streetDriver(10), memo = {}; let t = 0, maxY = 0;
while (t < 40 && !(car.x > 100)) { const o = drv(car, t, memo); step(car, { steer: 0, throttle: 0, brake: 0, handbrake: 0, ...o }, dt); t += dt; if (car.x > 0 && car.y > 40) maxY = Math.max(maxY, car.y); if (Math.abs((t * 2) % 1) < dt * 2 && car.y > 40 && car.x < 60) console.log(t.toFixed(1), car.x.toFixed(1), car.y.toFixed(1), 'v', Math.hypot(car.vx, car.vy).toFixed(1), 'h', (car.heading * 57.3).toFixed(0)); }
console.log('max y', maxY.toFixed(1), 'x at end', car.x.toFixed(0), 'y', car.y.toFixed(1));

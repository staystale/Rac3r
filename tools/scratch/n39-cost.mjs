// n39-cost.mjs - cost of one AI step's rollsense reading (tipEase), microseconds, switch on and off.
process.env.ROLLSENSE = process.argv[2] || '';
const { makeCar, reset } = await import('../../src/vehicle.ts');
const { tipEase } = await import('../../src/physics/tip.ts');
const car = makeCar('estate-4x4'); reset(car, 0, 0, 0);
car._tipPull = 9; car.air = 0;
const input = { steer: 0.3, throttle: 1, brake: 0 };
for (let k = 0; k < 2e5; k++) tipEase(car, input, 0.8);
const began = performance.now(), count = 2e6;
let sink = 0;
for (let k = 0; k < count; k++) sink += tipEase(car, input, 0.8).steer;
const micro = (performance.now() - began) * 1000 / count;
console.log('ROLLSENSE', process.env.ROLLSENSE || 'off', (micro).toFixed(3), 'us per call', sink > 0 ? '' : '');

// n39-ease.mjs - what the driver's ease does at a pull / tip point ratio, by skill, and the plan's cap
process.env.ROLLSENSE = '1';
process.env.LOWSTAY = process.argv[2] || '';
const { makeCar, reset } = await import('../../src/vehicle.ts');
const { tipEase, tipPoint } = await import('../../src/physics/tip.ts');
const { tipCapOf, tipShareOf } = await import('../../src/ai/tipplan.ts');
const car = makeCar('routemonster'); reset(car, 0, 0, 0); car.air = 0;
console.log('LOWSTAY', process.env.LOWSTAY || 'off', '| bus: ratio -> steer kept, throttle kept (steer 1, throttle 1)');
for (const skill of [0, 0.5, 1]) {
  const row = [0.6, 0.7, 0.8, 0.9, 0.95, 1, 1.05].map((ratio) => {
    car._tipPull = ratio * tipPoint(car);
    const out = tipEase(car, { steer: 1, throttle: 1 }, skill);
    return `${ratio}: ${out.steer.toFixed(2)}/${out.throttle.toFixed(2)}`;
  });
  console.log('skill', skill, row.join('  '));
}
for (const id of ['routemonster', 'transfit-van', 'strange-l322', 'estate-4x4', 'volvoh-850t5r', 'mxfiver-na']) {
  const spec = makeCar(id).spec;
  const caps = [0, 0.5, 1].map((skill) => {
    const cap = tipCapOf(spec, tipShareOf(skill));
    return `skill ${skill}: ${cap === undefined ? 'none' : (cap / 9.81).toFixed(2) + ' g'}`;
  });
  console.log(id.padEnd(15), 'tip', (tipPoint({ spec }) / 9.81).toFixed(2), 'g |', caps.join(' | '));
}

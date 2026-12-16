// di-pick.mjs - how long one park decision takes (pickBay with no ring, pickBayFor): the hitch a car's
// decision costs the frame. node tools/scratch/di-pick.mjs [n=30]
process.env.TCMAP = '1'; process.env.TCTRAFFIC = '1'; process.env.PARKEDSYS ??= '1';
const L = await import('../../src/lab.ts');
const { pickBay, pickBayFor } = await import('../../src/ai/parkPick.ts');
const { planCarOf } = await import('../../src/ai/parkPlan.ts');
const { roadCar } = await import('../../src/ai/trafficDrop.ts');
const { parkMiller } = await import('../../src/core/random.ts');
L.setLevel('testcentre');
const level = L.LEVEL, draw = parkMiller(5), N = +(process.argv[2] || 30);
const ids = ['hatch-fwd', 'kiya-pickanto', 'mini-fwd'];
const times = [], wakes = [];
for (let i = 0; i < N; i++) {
  const car = roadCar(ids[i % 3]); car.x = -100 + i * 5; car.y = 0;
  const t0 = performance.now();
  const pick = pickBay(level, null, planCarOf(car.spec), { self: car, others: [], busyLots: [] }, draw);
  times.push(performance.now() - t0);
  const full = level.bays.filter((b) => b.carId);
  const bay = full[Math.floor(draw() * full.length)];
  const t1 = performance.now();
  pickBayFor(level, null, planCarOf(car.spec), bay);
  wakes.push(performance.now() - t1);
}
const stat = (a) => `first ${a[0].toFixed(0)} ms, median ${[...a].sort((x, y) => x - y)[a.length >> 1].toFixed(0)} ms, max ${Math.max(...a).toFixed(0)} ms`;
console.log('pickBay', stat(times)); console.log('pickBayFor', stat(wakes));

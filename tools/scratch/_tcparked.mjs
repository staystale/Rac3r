// tools/scratch/_tcparked.mjs - the Test Centre's parked real cars as the game holds them: count,
// mass range, and that each sits inside its bay. node tools/scratch/_tcparked.mjs
process.env.TCMAP = '1';
const L = await import('../../src/lab.ts');
L.setLevel('testcentre');
const level = L.LEVEL;
const cars = level.cones.filter((cone) => cone.carId);
let off = 0;
for (const bay of level.bays.filter((one) => one.carId)) {
  const car = cars.find((one) => Math.hypot(one.x - bay.x, one.y - bay.y) < 0.5);
  if (!car) off++;
}
console.log('parked cars', cars.length, 'bays marked', level.bays.filter((one) => one.carId).length, 'bays without a car at the middle', off);
console.log('ids', [...new Set(cars.map((one) => one.carId))].length);

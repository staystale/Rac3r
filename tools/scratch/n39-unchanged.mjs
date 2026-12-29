// n39-unchanged.mjs - what ?rollsense must NOT move: every roster car with a centre of gravity of
// 1 m or more (lorries, buses), and every trailer of the garage, as tip point and as a lean's path.
// Run with and without ROLLSENSE=1 and diff the two outputs: no line may differ.
if (process.env.ROLLSENSE === undefined) delete process.env.ROLLSENSE;
const { makeCar, reset, PHYSICS_STEP_SECONDS: DT } = await import('../../src/vehicle.ts');
const { ROSTER } = await import('../../src/cars.ts');
const { attachTrailer, TRAILER_CHOICES } = await import('../../src/physics/trailer.ts');
const { tipPoint, stepTip, tipCheck } = await import('../../src/physics/tip.ts');
const lean = (car) => {
  car.roll = { phase: 'tipping', phi: 0.01, w: 0, still: 0 };
  car.t = { ay: -9 };
  car._tipPull = -9;
  let out = '';
  for (let k = 0; k < 240; k++) out = stepTip(car, DT) + ':' + car.roll?.phi?.toFixed(9);
  return out;
};
const rows = [];
for (const row of ROSTER) {
  const car = makeCar(row.id);
  const high = car.spec.cg || car.spec.cgH || 0.52;
  if (high < 1) continue;
  reset(car, 0, 0, 0);
  rows.push(`${row.id} tip ${tipPoint(car).toFixed(9)} lean ${lean(car)}`);
}
for (const choice of TRAILER_CHOICES) {
  const tractor = makeCar('scanyah-r450');
  reset(tractor, 0, 0, 0);
  tractor.trailerChoice = choice.id;
  const trailer = attachTrailer(tractor);
  if (!trailer) continue;
  rows.push(`trailer ${choice.id} tip ${tipPoint(trailer).toFixed(9)} lean ${lean(trailer)}`);
}
console.log(rows.join('\n'));
console.log('rows', rows.length);

// cy-field.mjs - the AI car a drift event deals: FIELD=1 (default) = the Drift Pro series at its race
// levels (game/driftdeal.ts), FIELD=0 = CAR (default drift-s13) at its stock row.
const { makeCar } = await import('../../src/vehicle.ts');
const { driftFieldIds, fitDriftBuild } = await import('../../src/game/driftdeal.ts');
export function dealtCar(index, count, seed) {
  if (process.env.FIELD === '0') return { id: process.env.CAR || 'drift-s13', car: makeCar(process.env.CAR || 'drift-s13') };
  const id = driftFieldIds(count, seed)[index], car = makeCar(id);
  fitDriftBuild(car, id);
  return { id, car };
}

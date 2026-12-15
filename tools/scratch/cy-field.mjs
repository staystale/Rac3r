// cy-field.mjs - the AI car a drift event deals: FIELD=1 (default) = the Drift Pro series at its race
// levels (game/driftdeal.ts; set S13ROAD=1 DRIFTSPEC=1 S15=1 RX7=1 CHASER=1 SKYLINE=1 SUPRADRIFT=1
// ZDRIFT=1 E46DRIFT=1 for the batch-16 cars), FIELD=0 = CAR (default drift-s13) at its stock row.
const { makeCar } = await import('../../src/vehicle.ts');
const { driftFieldIds, fitDriftBuild } = await import('../../src/game/driftdeal.ts');
export function dealtCar(index, count, seed) {
  if (process.env.FIELD === '0') return { id: process.env.CAR || 'drift-s13', car: makeCar(process.env.CAR || 'drift-s13') };
  const id = driftFieldIds(count, seed)[index], car = makeCar(id);
  fitDriftBuild(car, id);
  return { id, car };
}

// n39-kinds.mjs - every roster car: kind, class, cg, track, mu, tip point g (measure only)
const { ROSTER, makeCar } = await import('../../src/cars.ts').then(async (m) => ({ ROSTER: m.ROSTER, makeCar: (await import('../../src/vehicle.ts')).makeCar }));
const { tipPoint } = await import('../../src/physics/tip.ts');
for (const row of ROSTER) {
  const car = makeCar(row.id);
  console.log(row.id.padEnd(22), String(row.kind).padEnd(9), String(row.cls).padEnd(7), 'cg', car.spec.cg, 'trk', car.spec.trackWidth, 'mu', car.spec.mu, 'tipG', (tipPoint(car) / 9.81).toFixed(2), 'give', car.spec.tipGive);
}

// n25-cars.mjs - road cars by drivetrain with and without a race version (for the drift probe)
const { ROSTER } = await import('../../src/cars.ts');
const { rallyLevels } = await import('../../src/carlevels.ts');
const { makeCar } = await import('../../src/vehicle.ts');
const pat = new RegExp(process.env.PAT || 'm135|golf|wrx|impreza|civic|mx5|miata|corolla|focus|type|ae86|370|gt86|brz|rs3|evo', 'i');
for (const row of ROSTER) {
  if (!pat.test(row.id + ' ' + row.name)) continue;
  const car = makeCar(row.id);
  console.log(row.id.padEnd(26), row.name.padEnd(34), 'cls', row.cls, 'drive', car.spec.drive ?? car.spec.drivetrain ?? '?', 'race', rallyLevels(row.id) ? 'yes' : 'no', 'kW', Math.round((car.spec.power ?? 0) / 1000));
}

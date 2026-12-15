// cy-deal.mjs - what a drift-event car is, dealt stock or at its race levels (switches by env:
// S13ROAD=1 DRIFTSPEC=1 S15=1 ...): id, mass, power (kW), steer lock, aids. node tools/scratch/cy-deal.mjs [ids]
const { makeCar } = await import('../../src/vehicle.ts');
const L = await import('../../src/lab.ts');
const CL = await import('../../src/carlevels.ts');
L.setLevel('ebisoo');
const ids = process.argv.slice(2).length ? process.argv.slice(2) : ['drift-s13', 'sylvya-s15', 'madza-rx7', 'toyoter-chasah', 'nissun-skylane', 'toyoter-soopra', 'nissun-350zed', 'em3-e46'];
const show = (tag, car) => console.log(tag.padEnd(34), 'mass', Math.round(car.spec.mass), 'peakkW', car.spec.peakKw ?? car.spec.power ?? '-', 'mods.power', (car.mods.power ?? 1).toFixed(2), 'mods.mass', (car.mods.mass ?? 1).toFixed(2), 'steerMax', car.spec.steerMax, 'aids', JSON.stringify(car.spec.aids), 'drive', car.spec.drive, 'caR', car.spec.caR?.toFixed?.(0));
for (const id of ids) {
  let car; try { car = makeCar(id); } catch (e) { console.log(id, 'no car', String(e).slice(0, 60)); continue; }
  show(id + ' STOCK', car);
  const race = CL.rallyLevels(id);
  if (!race) { console.log('   no race levels'); continue; }
  const car2 = makeCar(id);
  Object.assign(car2.mods, CL.levelMods(id, race));
  Object.assign(car2.spec, CL.rallyBuildSpec(id, race) || {});
  show(id + ' RACE ' + JSON.stringify(Object.values(race)), car2);
}

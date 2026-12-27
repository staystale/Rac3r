// advancedcond.mjs - THE CAR AS THE GAME PREPARES IT, against the bare makeCar the node checks used
// (game/menuflow.ts launchSession: applyTyre, levelMods, faultMods, levelSpecOf, the levels). Prints what
// differs (mods, levels, tyre, spec fields) and the speed each reaches in 5 s of full throttle on tarmac.
// node tools/scratch/advancedcond.mjs [car,car]
const { makeCar, step, reset, neutralInput, PHYSICS_STEP_SECONDS: dt } = await import('../../src/vehicle.ts');
const { lendTyre } = await import('../../src/missions/lenttyre.ts');
const { levelMods, levelsOf, faultMods } = await import('../../src/carlevels.ts');
const { levelSpecOf } = await import('../../src/levelspec.ts');
const { SURFACES } = await import('../../src/world/surfaces.ts');
export function gameCar(id, saved, tyreId) {
  const car = makeCar(id);
  lendTyre(car.spec, tyreId || '');
  const levels = levelsOf(id, saved);
  Object.assign(car.mods, levelMods(id, levels));
  car._massMod0 = car.mods.mass;
  Object.assign(car.mods, faultMods(levels));
  Object.assign(car.spec, levelSpecOf(id, levels));
  car.levels = levels;
  car.tyreWear = [0, 0, 0, 0];
  return car;
}
if (import.meta.url === new URL(process.argv[1], 'file:///').href || process.argv[1].endsWith('advancedcond.mjs')) {
  const ids = (process.argv[2] || 'truenoh-ae86,drift-s13,kiya-pickanto').split(',');
  const accel = (car, surf) => {
    car.surface = SURFACES[surf]; reset(car, 0, 0, 0);
    for (let t = 0; t < 5; t += dt) step(car, { ...neutralInput(), throttle: 1 }, dt);
    return Math.hypot(car.vx, car.vy);
  };
  for (const id of ids) {
    const bare = makeCar(id), game = gameCar(id);
    const diff = (a, b) => Object.keys({ ...a, ...b }).filter((k) => JSON.stringify(a[k]) !== JSON.stringify(b[k]) && typeof (a[k] ?? b[k]) !== 'function');
    console.log(`\n${id}: levels ${JSON.stringify(game.levels)}`);
    console.log('  mods that differ:', diff(bare.mods, game.mods).map((k) => `${k} ${JSON.stringify(bare.mods[k])} -> ${JSON.stringify(game.mods[k])}`).join('; ') || 'none');
    console.log('  spec that differs:', diff(bare.spec, game.spec).map((k) => `${k} ${JSON.stringify(bare.spec[k])?.slice(0, 40)} -> ${JSON.stringify(game.spec[k])?.slice(0, 40)}`).join('; ') || 'none');
    console.log(`  5 s full throttle, tarmac: bare ${accel(makeCar(id), 'tarmac').toFixed(1)} m/s, game-prepared ${accel(gameCar(id), 'tarmac').toFixed(1)} m/s; wet: bare ${accel(makeCar(id), 'wet').toFixed(1)}, game ${accel(gameCar(id), 'wet').toFixed(1)}`);
  }
}

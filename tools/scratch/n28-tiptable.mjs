// n28-tiptable.mjs - WHICH CARS LIFT BY GRIP ALONE: steady cornering on warm flat tarmac (g, the
// tyres at the heat of their most grip) against the car's tip point (physics/tip.ts), for every car
// with levels: as it comes, and at level 10 in all five on the grippiest set the shop fits to it.
//   node tools/scratch/n28-tiptable.mjs [ID,..] ; ALSO=ID:6/4/6/5/6,.. adds a car at its own levels
import { LINK_NAMES } from './n28-link.mjs';
for (const name of LINK_NAMES) process.env[name.toUpperCase()] = '1';
const { makeCar, step, reset, PHYSICS_STEP_SECONDS: DT } = await import('../../src/vehicle.ts');
const { SURFACES } = await import('../../src/lab.ts');
const { ROSTER, TYRES, tyreFits, applyTyre } = await import('../../src/cars.ts');
const { levelMods, stockLevels } = await import('../../src/carlevels.ts');
const { levelSpecOf } = await import('../../src/levelspec.ts');
const { tipPoint, tipCheck } = await import('../../src/physics/tip.ts');
const ids = process.argv[2]?.split(',');
const make = (id, levels, tyre) => {
  const car = makeCar(id);
  car.spec = { ...car.spec };
  applyTyre(car.spec, tyre);
  Object.assign(car.mods, levelMods(id, levels));
  Object.assign(car.spec, levelSpecOf(id, levels));
  reset(car, 0, 0, 0);
  const opt = car.spec.tyreOpt || [65, 110];
  car.tyreT = Array(4).fill(car.spec.tyre?.peak ?? (opt[0] + opt[1]) / 2);
  car.surface = SURFACES.tarmac;
  return car;
};
function corner(id, levels, tyre) {
  const v0 = 22;
  let best = 0;
  for (let steer = 0.04; steer <= 0.6; steer += 0.04) {
    const car = make(id, levels, tyre), heat = [...car.tyreT];
    car.vx = v0; car.gear = 3;
    let sum = 0, n = 0, bad = false;
    for (let k = 0; k * DT < 3.5 && !bad; k++) {
      car.surface = SURFACES.tarmac; car.tyreT = [...heat];
      step(car, { steer, throttle: car.t.vLong < v0 ? 0.5 : 0, brake: 0, handbrake: 0 }, DT);
      if (Math.abs(Math.atan2(car.t.vLat, Math.abs(car.t.vLong))) > 0.2) bad = true;
      if (k * DT > 2.5) { sum += Math.abs(car.t.vLong * car.yawRate); n++; }
    }
    if (!bad && n) best = Math.max(best, sum / n / 9.81);
  }
  return best;
}
const rows = [];
for (const row of ROSTER) {
  if (ids && !ids.includes(row.id)) continue;
  const stock = stockLevels(row.id);
  if (!stock) continue;
  const fits = TYRES.filter((tyre) => tyreFits(tyre, row)).sort((a, b) => b.grip.tarmac - a.grip.tarmac), set = fits[0]?.id ?? '';
  const full = Object.fromEntries(Object.keys(stock).map((key) => [key, 10]));
  try {
    const tip = tipPoint(make(row.id, full, set)) / 9.81, asIs = corner(row.id, stock, ''), stockOn = corner(row.id, stock, set), most = corner(row.id, full, set), fullOwn = corner(row.id, full, '');
    rows.push({ id: row.id, cls: row.cls, set, tip, asIs, stockOn, fullOwn, most });
  } catch (err) { console.log('FAILED', row.id, String(err).slice(0, 120)); }
}
rows.sort((a, b) => b.most / b.tip - a.most / a.tip);
console.log('car | class | tip g | as it comes | best set, stock levels | all 10, own set | all 10, best set | set | share of tip');
for (const one of rows) console.log(['T ' + one.id, one.cls, one.tip.toFixed(2), one.asIs.toFixed(2), one.stockOn.toFixed(2), one.fullOwn.toFixed(2), one.most.toFixed(2), one.set || 'own', (one.most / one.tip).toFixed(2)].join(' | '));
// (what the game itself says of a car pulled that hard: LOWSTAY=1 for the switch)
const lifts = rows.filter((one) => tipCheck({ ...make(one.id, stockLevels(one.id), ''), roll: null, air: 0, _tipPull: one.most * 9.81 }));
const cgOf = (one) => { const car = make(one.id, stockLevels(one.id), ''); return car.spec.cg || car.spec.cgH || 0.52; };
console.log('GAME: all 10, best set, lifts', lifts.length, 'of', rows.length, '| low', lifts.filter((one) => cgOf(one) <= 0.6).length, '| tall', lifts.filter((one) => cgOf(one) > 0.6).length);
const count = (key) => rows.filter((one) => one[key] > one.tip).length;
console.log('cars', rows.length, '| lift: as they come', count('asIs'), '| best set, stock levels', count('stockOn'), '| all 10, own set', count('fullOwn'), '| all 10, best set', count('most'));
for (const one of (process.env.ALSO || '').split(',').filter(Boolean)) {
  const [id, text] = one.split(':'), row = ROSTER.find((each) => each.id === id), [engine, body, suspension, drivetrain, quality] = text.split('/').map(Number);
  for (const set of ['', 'road-sport', 'ms-sporty', 'semi-slick']) if (!set || tyreFits(TYRES.find((tyre) => tyre.id === set), row)) console.log('ALSO', id, text, set || 'own set', corner(id, { engine, body, suspension, drivetrain, quality }, set).toFixed(2), 'g, tips at', (tipPoint(make(id, stockLevels(id), set)) / 9.81).toFixed(2));
}

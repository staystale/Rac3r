// tyrerangecheck.mjs - THE TYRE TABLE, walked whole (coverage test, CLAUDE.md rule 12), with the
// tyre range: every tyre is in a brand, has all nine surfaces, a price, a
// wear rate, a class and rim that fit at least one roster car, drives (finite physics on every
// surface) and wears; and DOMINANCE: no tyre costs more than another it shares a class with and
// grips less on every surface. Exit 1 on any gap.
//   node tools/tyrerangecheck.mjs
const { TYRES, TYRE_BRANDS, TYRE_SURFS, CLASSES, ROSTER, applyTyre, tyreFits } =
  await import('../src/cars.ts');
const { makeCar, step, reset, PHYSICS_STEP_SECONDS } = await import('../src/vehicle.ts');
const { SURFACES } = await import('../src/lab.ts');

const fails = [];
const check = (ok, msg) => { if (!ok) { fails.push(msg); console.log('  FAIL ' + msg); } };
const classIds = new Set(CLASSES.map((cls) => cls.id));
const brandIds = new Set(TYRE_BRANDS.map((brand) => brand.id));
const surfs = TYRE_SURFS.map(([surf]) => surf);

check(new Set(TYRES.map((tyre) => tyre.id)).size === TYRES.length, 'tyre ids are unique');
check(TYRE_BRANDS.length === new Set(TYRE_BRANDS.map((brand) => brand.id)).size, 'brand ids unique');
for (const brand of TYRE_BRANDS) {
  check(TYRES.some((tyre) => tyre.brand === brand.id), `brand ${brand.name} has a tyre`);
}
const carOf = new Map();
for (const tyre of TYRES) {
  const tag = tyre.name + ' (' + tyre.id + ')';
  check(brandIds.has(tyre.brand), `${tag}: its brand is listed`);
  check(Number.isInteger(tyre.price) && tyre.price >= 0, `${tag}: price a whole number >= 0`);
  check((tyre.wearK ?? 1) >= 0.5 && (tyre.wearK ?? 1) <= 2, `${tag}: wear rate 0.5..2`);
  for (const surf of surfs) {
    const grip = tyre.grip[surf];
    check(Number.isFinite(grip) && grip >= 0.5 && grip <= 2.5, `${tag}: ${surf} grip ${grip}`);
  }
  // ?tyres2: every tyre states its reliability (puncture multiplier), 0.5..2
  if (TYRES.some((other) => other.punct !== undefined)) {
    check(Number.isFinite(tyre.punct) && tyre.punct >= 0.5 && tyre.punct <= 2,
      `${tag}: reliability ${tyre.punct}`);
  }
  for (const cls of tyre.fits) check(classIds.has(cls), `${tag}: class ${cls} exists`);
  const cars = ROSTER.filter((row) => tyreFits(tyre, row));
  check(cars.length > 0, `${tag}: fits at least one roster car`);
  carOf.set(tyre.id, cars.find((row) => row.cls === 'road') || cars[0]);
}

// every tyre drives: finite physics on all nine surfaces, and wear grows on tarmac
for (const tyre of TYRES) {
  const row = carOf.get(tyre.id);
  if (!row) continue;
  const car = makeCar(row.id);
  applyTyre(car.spec, tyre.id);
  check(car.spec.tyre && car.spec.tyre.id === tyre.id || tyre.id === 'pre-spun',
    `${tyre.name}: fitted on ${row.id}`);
  reset(car, 0, 0, 0);
  car.vx = 20;
  for (const surf of surfs) {
    car.surface = SURFACES[surf];
    for (let i = 0; i < 100; i++) {
      step(car, { steer: 0.1, throttle: 0.5, brake: 0, handbrake: 0 }, PHYSICS_STEP_SECONDS);
    }
    check(Number.isFinite(car.x) && Number.isFinite(car.vx) && car.tyreT.every(Number.isFinite),
      `${tyre.name}: finite on ${surf}`);
  }
  check(Math.max(...(car.tyreWear || [0])) > 0, `${tyre.name}: wears`);
}

// tyres that cost more than a cheaper one and grip less on every surface TODAY (before the range):
// each has a job the nine grip numbers do not show (the period factory sets of the old cars, the
// drift tyre's slide, the drag radial's launch); listed, not changed (no unasked changes)
const SPECIAL_ROLE = new Set(['polyglass', 'radial-ta', 'et-street', 'drift']);
// DOMINANCE: B costs more than A, they share a class, and B grips less than A on EVERY surface
let weak = 0;
for (const cheap of TYRES) {
  for (const dear of TYRES) {
    if (dear.price <= cheap.price || !dear.fits.some((cls) => cheap.fits.includes(cls))) continue;
    const worse = surfs.filter((surf) => dear.grip[surf] < cheap.grip[surf]).length;
    const better = surfs.filter((surf) => dear.grip[surf] > cheap.grip[surf]).length;
    check(worse < surfs.length || SPECIAL_ROLE.has(dear.id), `${dear.name} (${dear.price}) is worse on every surface than `
      + `${cheap.name} (${cheap.price})`);
    if (better === 0) {
      weak++;
      console.log(`  weak ${dear.name} (${dear.price}, wear x${dear.wearK ?? 1}) never beats `
        + `${cheap.name} (${cheap.price}, wear x${cheap.wearK ?? 1}) on grip`);
    }
  }
}
console.log(`tyrerangecheck: ${TYRES.length} tyres, ${TYRE_BRANDS.length} brands, ${weak} weak pairs, `
  + (fails.length ? `FAIL (${fails.length})` : 'ok'));
process.exit(fails.length ? 1 : 0);

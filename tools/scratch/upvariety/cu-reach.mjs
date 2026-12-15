// cu-reach.mjs - UPGRADE VARIETY step 2/4: which cars reach which SERIES at all-10, the level gate
// (today: BODY + ENGINE ranges of the series' cars) vs the spec gate (kW/t band + drive), and the
// proofs: the 126 not in GT3, every build in its series at its race levels, none at stock.
//   UPVARIETY=1 node tools/scratch/upvariety/cu-reach.mjs
import { FIX } from '../../../src/core/fixes.ts';
import { ROSTER } from '../../../src/cars.ts';
import { levelsOf, rallyLevels, stockLevels, STAT_NAMES } from '../../../src/carlevels.ts';
import { CAR_CLASSES, classLabel, buildClassAt, seriesReachOf } from '../../../src/carclass.ts';
import { bandOf, specAt } from '../../../src/seriesspec.ts';
import { ASSIGNED } from '../../../src/upgradeprofiles.ts';
const all10 = Object.fromEntries(STAT_NAMES.map((s) => [s, 10]));
const series = CAR_CLASSES.filter((c) => c.family !== 'road' && (c.builds || []).length);
const racer = (id) => /^R\d$/.test(ASSIGNED[id] || '');
const cars = ROSTER.filter((r) => !racer(r.id) && stockLevels(r.id));
console.log('series with builds:', series.length, ' cars:', cars.length);
// the band table, native kW/t
const bands = series.map((c) => ({ c, band: bandOf(c.cars, c.builds) }));
const fmt = (n) => n.toFixed(0);
console.log('\nSERIES BANDS (kW/t of the series own cars at race spec)');
for (const { c, band } of bands) console.log(classLabel(c).padEnd(26), c.family.padEnd(9), fmt(band.low), '-', fmt(band.high), band.drives.join('/'), 'cars', c.cars.length, 'builds', c.builds.length);
// reach at all-10: today's gate = level ranges (all 10 within body/engine max => every car reaches every series), spec gate
console.log('\nREACH at all-10 (non-racer cars):');
FIX.upvariety = true;
const reach = new Map(bands.map(({ c }) => [c, []]));
for (const r of cars) for (const c of seriesReachOf(r.id)) reach.get(c).push(r.id);
for (const { c, band } of bands) {
  const ids = reach.get(c);
  const inc = ids.length;
  console.log(classLabel(c).padEnd(26), 'today', cars.length, ' spec', String(inc).padStart(3), ' e.g.', ids.slice(0, 5).join(','));
}
// the proofs
const gt3 = bands.find(({ c }) => c.type === 'GT3').c;
const fyat = specAt('fyat-126', levelsOf('fyat-126', all10));
console.log('\n126 at all-10:', JSON.stringify(fyat), ' reaches:', seriesReachOf('fyat-126').map(classLabel).join(',') || 'none');
console.log('126 in GT3:', seriesReachOf('fyat-126').includes(gt3));
let bad = 0;
for (const { c } of bands) for (const id of c.builds) {
  const race = rallyLevels(id), stock = stockLevels(id);
  for (const on of [false, true]) {
    FIX.upvariety = on;
    const atRace = buildClassAt(id, race) === c, atStock = buildClassAt(id, stock) === c;
    if (!atRace || atStock) { bad++; console.log('  MISMATCH', on ? 'spec' : 'level', id, classLabel(c), 'atRace', atRace, 'atStock', atStock); }
  }
  FIX.upvariety = true;
  const top = buildClassAt(id, levelsOf(id, all10)) === c;
  console.log('  ', id.padEnd(18), classLabel(c).padEnd(22), 'race', specAt(id, race).kwPerTonne.toFixed(0), 'stock', specAt(id, stock).kwPerTonne.toFixed(0), 'all10', specAt(id, levelsOf(id, all10)).kwPerTonne.toFixed(0), top ? 'in series at all-10' : 'out of series at all-10');
}
console.log('builds checked, mismatches:', bad);
// reach by archetype (cars that can be fitted for each series)
console.log('\nREACH BY ARCHETYPE (cars that can be fitted for the series: of n)');
const archs = [...new Set(cars.map((r) => ASSIGNED[r.id] || '-'))];
console.log('arch   n   ' + bands.map(({ c }) => classLabel(c).slice(0, 9).padEnd(9)).join(' '));
for (const a of archs) {
  const ids = cars.filter((r) => (ASSIGNED[r.id] || '-') === a).map((r) => r.id);
  console.log(a.padEnd(7), String(ids.length).padEnd(3), bands.map(({ c }) => String(ids.filter((id) => reach.get(c).includes(id)).length).padEnd(9)).join(' '));
}

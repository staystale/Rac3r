// _classfit.mjs - where a car that does not suit its class would fit (?ownlimits): for each car the
// gap to the pace target of every road class of its type (and of the types named), stock and at its
// limits: + slower than the target, - quicker as sold, % of a lap on tarmac. No car is moved.
//   node tools/scratch/_classfit.mjs [OVER, 2] [MOST, 4]
for (const name of ['cars26', 'cars27', 'inclass', 'fieldblend', 'allblend', 'statlimits', 'onecard',
  'ownlimits', 'storyevents', 'newevents', 'careerramp']) process.env[name.toUpperCase()] = '1';
const { CAR_CLASSES, classLabel, carClassOf } = await import('../../src/carclass.ts');
const { figureOf, raisedUnder } = await import('../../src/story/ownlimits.ts');
const { kwPerTonneOf } = await import('../../src/story/events.ts').then((all) => all.kwPerTonneOf
  ? all : import('../../src/story/carpace.ts'));
const { stockLevels } = await import('../../src/carlevels.ts');
const { roadIdOf } = await import('../../src/raceversions.ts');
const OVER = Number(process.argv[2] ?? 2), MOST = Number(process.argv[3] ?? 4), WORTH = 0.096;
const STATS = ['engine', 'body', 'suspension', 'drivetrain'], ground = 'tarmac';
const lapOf = (value, target) => ((value / target) ** -WORTH - 1) * 100;
const middle = (list) => [...list].sort((one, two) => one - two)[list.length >> 1];
const upTo = (id, over) => Object.fromEntries(STATS.map((stat) => [stat,
  Math.min(10, stockLevels(id)[stat] + over)]));
const raised = (id, over, target) => figureOf(id, raisedUnder(id, ground, upTo(id, over), target,
  () => true), ground);
const road = CAR_CLASSES.filter((each) => each.family === 'road').map((each) => {
  const ids = [...new Set(each.cars.map(roadIdOf))].filter((id) => stockLevels(id)
    && figureOf(id, stockLevels(id), ground) > 0);
  return { ...each, ids, label: classLabel(each) };
}).filter((each) => each.ids.length);
const targetWithout = (each, carId) => { const ids = each.ids.filter((id) => id !== carId);
  return ids.length ? middle(ids.map((id) => raised(id, OVER, Infinity))) : NaN; };
for (const each of road) {
  if (each.ids.length < 3) continue;
  const rows = each.ids.map((id) => ({ id, top: lapOf(raised(id, MOST, targetWithout(each, id)),
    targetWithout(each, id)) })).sort((one, two) => two.top - one.top);
  const odd = rows.filter((row) => Math.abs(row.top) > 3);
  console.log('CLASS', each.label, '| cars', each.ids.length, '| off by over 3 %:', odd.map((row) =>
    row.id + ' ' + row.top.toFixed(1)).join(', ') || 'none');
  for (const row of odd) {
    const types = each.type === 'Supercar' ? ['Supercar', 'Sports', 'Muscle', 'Lightweight']
      : each.type === 'Sports' ? ['Sports', 'Muscle', 'Supercar', 'Lightweight'] : [each.type];
    const tries = road.filter((other) => other !== each && types.includes(other.type)
      && other.ids.length >= 2).map((other) => { const target = targetWithout(other, row.id);
      return { label: other.label, top: lapOf(raised(row.id, MOST, target), target),
        sold: lapOf(figureOf(row.id, stockLevels(row.id), ground), target) }; })
      .sort((one, two) => Math.abs(one.top) - Math.abs(two.top)).slice(0, 4);
    console.log('   ', row.id.padEnd(22), row.top.toFixed(1).padStart(5), '->', tries.map((other) =>
      other.label + ' ' + other.top.toFixed(1)).join(' | '));
  }
}
// (cars named after the numbers: their gap in every class of a like type, limited to MOST)
for (const carId of process.argv.slice(4)) {
  const own = road.find((each) => each.ids.includes(carId)) ?? carClassOf(carId);
  if (!stockLevels(carId)) { console.log('CAR', carId, 'no levels'); continue; }
  const like = { Supercar: ['Supercar', 'Sports', 'Muscle'], Sports: ['Sports', 'Muscle', 'Supercar'] };
  console.log('CAR', carId, STATS.map((stat) => stockLevels(carId)[stat]).join('/'), 'now in', own?.type, own?.band);
  for (const other of road.filter((each) => (like[own?.type] ?? [own?.type]).includes(each.type))) {
    const target = targetWithout(other, carId);
    if (!target) continue;
    console.log('   ', other.label.padEnd(24), 'cars', String(other.ids.length).padStart(2), 'as sold',
      lapOf(figureOf(carId, stockLevels(carId), ground), target).toFixed(1).padStart(5), 'at its limits',
      lapOf(raised(carId, MOST, target), target).toFixed(1).padStart(5));
  }
}

// n46-gap.mjs - the lap-time gap between the best and worst car of each circuit event, same driver,
// by the pace figures (story/carpace.ts): as sold, and each car built to its limits.
//   node tools/scratch/n46-gap.mjs [event id: list its cars]      (OWNLIMITS=1: per-car limits)
for (const name of ['storyevents', 'morecircuits', 'moreevents', 'earlyevents', 'clearcards',
  'eventlimit', 'clearlimits', 'careerramp', 'frontrunners', 'rivalmix2', 'fieldblend',
  'allblend', 'statlimits', 'onecard', 'inclass', 'cars26', 'cars27', 'newevents', 'mixrounds'])
  process.env[name.toUpperCase()] = '1';
const { EVENTS, carLimitOf, poolOf, fitsBracket } = await import('../../src/story/events.ts');
const { groundOf, paceFigure, partsWorth } = await import('../../src/story/carpace.ts');
const { stockLevels } = await import('../../src/carlevels.ts');
const { roadIdOf } = await import('../../src/raceversions.ts');
const { specAt } = await import('../../src/seriesspec.ts');
const WORTH = 0.096; // a lap is quicker by the figure to this power
const wanted = process.argv[2], rows = [], json = [];
const figure = (id, levels, ground) => paceFigure(id, specAt(id, levels)?.kwPerTonne ?? NaN, ground)
  * partsWorth(id, levels, ground);
const four = (levels) => [levels.engine, levels.body, levels.suspension, levels.drivetrain].join('/');
for (const event of EVENTS) {
  if (event.coming || event.kind !== 'circuit' || !event.rivals) continue;
  const ground = groundOf(event), cars = [];
  for (const id of new Set(poolOf(event).map(roadIdOf))) {
    const stock = stockLevels(id), limit = carLimitOf(event, id);
    if (!stock || !limit) continue;
    const full = { ...stock };
    for (const stat of ['engine', 'body', 'suspension', 'drivetrain']) full[stat] = Math.max(stock[stat], limit[stat]);
    const sold = figure(id, stock, ground), top = figure(id, full, ground);
    if (sold && top) cars.push({ id, stock, full, sold, top, ok: fitsBracket(event, id, full) });
  }
  if (cars.length < 2) continue;
  const mid = (key) => cars.map((car) => car[key]).sort((a, b) => a - b)[cars.length >> 1];
  const lap = (value, middle) => ((value / middle) ** -WORTH - 1) * 100;
  const spread = (key) => { const all = cars.map((car) => [lap(car[key], mid(key)), car.id]).sort((a, b) => a[0] - b[0]); return { best: all[0], worst: all.at(-1), gap: all.at(-1)[0] - all[0][0] }; };
  rows.push({ id: event.id, rep: event.rep, many: cars.length, sold: spread('sold'), top: spread('top') });
  if (wanted === event.id) {
    for (const car of cars.sort((a, b) => b.top - a.top)) console.log(car.id.padEnd(20), 'sold', four(car.stock), lap(car.sold, mid('sold')).toFixed(1).padStart(5) + '%', ' limits', four(car.full).padEnd(10), lap(car.top, mid('top')).toFixed(1).padStart(5) + '%', car.ok ? '' : 'OUT OF CLASS');
  }
}
if (!wanted) {
  console.log('event'.padEnd(26), 'rep cars | as sold: gap best worst | at limits: gap best worst  (% of a lap)');
  const f = (spreadOf) => spreadOf.gap.toFixed(1).padStart(5) + ' ' + spreadOf.best[1] + ' ' + spreadOf.best[0].toFixed(1) + ' / ' + spreadOf.worst[1] + ' ' + spreadOf.worst[0].toFixed(1);
  for (const row of rows) console.log(row.id.padEnd(26), String(row.rep).padStart(4), String(row.many).padStart(3), '|', f(row.sold), '|', f(row.top));
  const mean = (key) => (rows.reduce((sum, row) => sum + row[key].gap, 0) / rows.length).toFixed(2);
  console.log(rows.length, 'events, mean gap as sold', mean('sold'), 'at limits', mean('top'));
}

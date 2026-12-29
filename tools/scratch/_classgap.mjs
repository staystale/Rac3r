// _classgap.mjs - how far apart the cars of each event's bracket are, in lap time by the measured
// pace figures (story/carpace.ts): as sold, and each built right up to the event's limits.
//   node tools/scratch/_classgap.mjs [event id: list its cars]
for (const name of ['storyevents', 'morecircuits', 'moreevents', 'earlyevents', 'clearcards',
  'eventlimit', 'clearlimits', 'careerramp', 'frontrunners', 'rivalmix2', 'fieldblend',
  'allblend', 'statlimits', 'inclass', 'cars26', 'cars27', 'newevents', 'mixrounds'])
  process.env[name.toUpperCase()] = '1';
const { EVENTS, limitOf, poolOf, fitsBracket } = await import('../../src/story/events.ts');
const { limitsOf } = await import('../../src/story/carlimits.ts');
const { groundOf, paceFigure, partsWorth } = await import('../../src/story/carpace.ts');
const { stockLevels } = await import('../../src/carlevels.ts');
const { roadIdOf } = await import('../../src/raceversions.ts');
const { specAt } = await import('../../src/seriesspec.ts');
const WORTH = 0.096; // a lap is quicker by the figure to this power
const wanted = process.argv[2], rows = [];
const figure = (id, levels, ground) => paceFigure(id, specAt(id, levels)?.kwPerTonne ?? NaN, ground)
  * partsWorth(id, levels, ground);
for (const event of EVENTS) {
  if (event.coming || !limitOf(event) || event.kind !== 'circuit') continue;
  const ground = groundOf(event), limit = limitOf(event), cars = [];
  for (const id of new Set(poolOf(event).map(roadIdOf))) {
    const stock = stockLevels(id);
    if (!stock) continue;
    const goal = limitsOf(event, id, { ...stock, engine: 10, body: 10, suspension: 10,
      drivetrain: 10 })?.goal;
    const full = goal && figure(id, goal, ground), sold = figure(id, stock, ground);
    if (full && sold) cars.push({ id, stock, goal, sold, full });
  }
  if (cars.length < 2) continue;
  // THE IDEA: every car may go as far as the middle car's full build, times SLACK, by its own levels
  const slack = Number(process.env.SLACK || 1.1), middle = cars.map((car) => car.full).sort((a, b) => a - b)[cars.length >> 1];
  for (const car of cars) {
    let best = car.stock, bestFigure = car.sold;
    for (let grip = car.stock.suspension; grip <= 10; grip++) for (let gears = car.stock.drivetrain; gears <= Math.min(10, grip + 1); gears++)
      for (let engine = car.stock.engine; engine <= 10; engine++) for (let body = car.stock.body; body <= 10; body++) {
        if (Math.max(engine - car.stock.engine, body - car.stock.body, grip - car.stock.suspension) - Math.min(engine - car.stock.engine, body - car.stock.body, grip - car.stock.suspension) > 2) continue;
        const levels = { ...car.stock, engine, body, suspension: grip, drivetrain: gears }, value = figure(car.id, levels, ground);
        if (value > bestFigure && value <= middle * slack && fitsBracket(event, car.id, levels)) { best = levels; bestFigure = value; }
      }
    car.even = bestFigure; car.evenLevels = best;
  }
  const mid = (key) => cars.map((car) => car[key]).sort((a, b) => a - b)[cars.length >> 1];
  const lap = (value, middle) => ((value / middle) ** -WORTH - 1) * 100;
  const spread = (key) => { const all = cars.map((car) => lap(car[key], mid(key))).sort((a, b) => a - b); return [all[0], all.at(-1), all.at(-1) - all[0]]; };
  rows.push({ id: event.id, rep: event.rep, many: cars.length, sold: spread('sold'), full: spread('full'), even: spread('even') });
  if (wanted === event.id) {
    console.log(event.name, 'rep', event.rep, 'limits', JSON.stringify(limit));
    const four = (levels) => [levels.engine, levels.body, levels.suspension, levels.drivetrain].join('/');
    for (const car of cars.sort((a, b) => b.full - a.full)) console.log(car.id.padEnd(20), 'sold', four(car.stock), lap(car.sold, mid('sold')).toFixed(1).padStart(5) + '%', ' full', four(car.goal).padEnd(10), lap(car.full, mid('full')).toFixed(1).padStart(5) + '%', ' own limit', four(car.evenLevels).padEnd(10), lap(car.even, mid('full')).toFixed(1).padStart(5) + '%');
  }
}
if (!wanted) {
  console.log('event'.padEnd(26), 'rep cars | as sold: best worst gap | at the limit: best worst gap  (% of a lap from the middle car)');
  for (const row of rows.sort((a, b) => b.full[2] - a.full[2])) console.log(row.id.padEnd(26), String(row.rep).padStart(4), String(row.many).padStart(3), '|', row.sold.map((v) => v.toFixed(1)).join('  '), '|', row.full.map((v) => v.toFixed(1)).join('  '), '| own', row.even.map((v) => v.toFixed(1)).join('  '));
  const mean = (key) => (rows.reduce((sum, row) => sum + row[key][2], 0) / rows.length).toFixed(1);
  console.log(rows.length, 'events, mean gap as sold', mean('sold'), 'at the limit', mean('full'), 'own limits', mean('even'));
}

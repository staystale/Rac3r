// _earlycaps.mjs - what lower limits do to the low rep events (?ownlimits): a pace target of the
// middle car raised OVER levels a part, and no car more than MOST levels a part over its own stock.
// For each pair: the gap best to worst at the limits, what a stock middle car and the worst stock
// car lose to the target (% of a lap), the highest level any car may have, the levels to buy.
//   node tools/scratch/_earlycaps.mjs [MAX rep, 100] [MIN rep, 0]
for (const name of ['storyevents', 'morecircuits', 'moreevents', 'earlyevents', 'clearcards',
  'eventlimit', 'clearlimits', 'careerramp', 'frontrunners', 'rivalmix2', 'fieldblend', 'allblend',
  'statlimits', 'onecard', 'inclass', 'cars26', 'cars27', 'newevents', 'mixrounds', 'grassovals',
  'ownlimits']) process.env[name.toUpperCase()] = '1';
const { EVENTS, poolOf, fitsBracket, specOf, limitOf } = await import('../../src/story/events.ts');
const { targetOf, figureOf, raisedUnder } = await import('../../src/story/ownlimits.ts');
const { groundOf } = await import('../../src/story/carpace.ts');
const { stockLevels } = await import('../../src/carlevels.ts');
const { roadIdOf } = await import('../../src/raceversions.ts');
const MAX = Number(process.argv[2] ?? 100), MIN = Number(process.argv[3] ?? 0), WORTH = 0.096;
const STATS = ['engine', 'body', 'suspension', 'drivetrain'];
const PAIRS = [['now', 10], [1, 2], [1, 3], [1, 4], [2, 3], [2, 4]];
const lapOf = (value, target) => ((value / target) ** -WORTH - 1) * 100;
const middle = (list) => [...list].sort((one, two) => one - two)[list.length >> 1];
const sums = {};
for (const event of EVENTS) {
  if (event.coming || event.rep > MAX || event.rep < MIN || !specOf(event)) continue;
  const ground = groundOf(event);
  const ids = [...new Set(poolOf(event).map(roadIdOf))].filter((id) => stockLevels(id)
    && figureOf(id, stockLevels(id), ground) > 0);
  if (ids.length < 3) continue;
  const line = [];
  const upTo = (id, over) => Object.fromEntries(STATS.map((stat) =>
    [stat, Math.min(10, stockLevels(id)[stat] + over)]));
  const inside = (id) => (levels) => fitsBracket(event, id, levels);
  for (const [over, most] of PAIRS) {
    const target = over === 'now' ? targetOf(event) : middle(ids.map((id) => figureOf(id,
      raisedUnder(id, ground, upTo(id, over), Infinity, inside(id)), ground)));
    const rows = ids.map((id) => {
      const stock = stockLevels(id), levels = raisedUnder(id, ground, upTo(id, most), target, inside(id));
      return { top: lapOf(figureOf(id, levels, ground), target),
        sold: lapOf(figureOf(id, stock, ground), target),
        high: Math.max(...STATS.map((stat) => levels[stat])),
        many: STATS.reduce((sum, stat) => sum + levels[stat] - stock[stat], 0) };
    });
    const tops = rows.map((row) => row.top), solds = rows.map((row) => row.sold);
    const out = { gap: Math.max(...tops) - Math.min(...tops), mid: middle(solds),
      worst: Math.max(...solds), high: Math.max(...rows.map((row) => row.high)),
      buy: middle(rows.map((row) => row.many)) };
    const key = over + '/' + most;
    (sums[key] ??= []).push(out);
    line.push(key + ': ' + out.gap.toFixed(1) + ' | ' + out.mid.toFixed(1) + ' | ' + out.high);
  }
  const caps = limitOf(event);
  console.log(String(event.rep).padStart(3), event.id.padEnd(24), STATS.map((stat) => caps[stat]).join('/'), ' ', line.join('   '));
}
console.log('target over / most over own stock: gap at the limits | stock middle car behind | highest level');
for (const [key, all] of Object.entries(sums)) {
  const mean = (name) => (all.reduce((sum, each) => sum + each[name], 0) / all.length).toFixed(1);
  console.log('MEAN', key.padEnd(7), 'gap', mean('gap'), 'stock middle behind', mean('mid'), 'stock worst behind',
    mean('worst'), 'highest', Math.max(...all.map((each) => each.high)), 'levels to buy (middle car)', mean('buy'));
}

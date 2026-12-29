// _earlylimits.mjs - the upgrade limits of the low rep events (?ownlimits on): for each event up to
// MAX rep its class limits, each car's own limits (levels over stock: least, middle, most), what a
// stock car loses to a car at its limits (% of a lap), and the events with no level rule.
//   node tools/scratch/_earlylimits.mjs [MAX rep, 200]
for (const name of ['storyevents', 'morecircuits', 'moreevents', 'earlyevents', 'clearcards',
  'eventlimit', 'clearlimits', 'careerramp', 'frontrunners', 'rivalmix2', 'fieldblend', 'allblend',
  'statlimits', 'onecard', 'inclass', 'cars26', 'cars27', 'newevents', 'mixrounds', 'grassovals',
  'ownlimits']) process.env[name.toUpperCase()] = '1';
const { EVENTS, poolOf, limitOf, specOf, bracketWords } = await import('../../src/story/events.ts');
const { targetOf, figureOf, ownLimitOf } = await import('../../src/story/ownlimits.ts');
const { groundOf } = await import('../../src/story/carpace.ts');
const { stockLevels } = await import('../../src/carlevels.ts');
const { roadIdOf } = await import('../../src/raceversions.ts');
const MAX = Number(process.argv[2] ?? 200), WORTH = 0.096;
const STATS = ['engine', 'body', 'suspension', 'drivetrain'];
const four = (levels) => STATS.map((stat) => levels?.[stat] ?? '-').join('/');
const lapOf = (value, target) => ((value / target) ** -WORTH - 1) * 100;
for (const event of [...EVENTS].sort((one, two) => one.rep - two.rep)) {
  if (event.coming || event.rep > MAX) continue;
  const ids = [...new Set((poolOf(event) ?? []).map(roadIdOf))].filter((id) => stockLevels(id));
  const head = [event.rep, event.kind, event.id, bracketWords(event), 'cars ' + ids.length].join(' | ');
  if (!specOf(event)) {
    console.log('NO LIMITS', head, '| rivals', event.rivals);
    continue;
  }
  const target = targetOf(event), ground = groundOf(event);
  const rows = ids.map((id) => {
    const stock = stockLevels(id), own = ownLimitOf(event, id);
    const over = own ? STATS.reduce((sum, stat) => sum + Math.max(0, own[stat] - stock[stat]), 0) : NaN;
    return { id, stock, own, over, sold: lapOf(figureOf(id, stock, ground), target),
      high: own ? Math.max(...STATS.map((stat) => own[stat])) : NaN };
  }).filter((row) => row.over >= 0).sort((one, two) => one.over - two.over);
  if (!rows.length) { console.log('LIMITS', head, '| class', four(limitOf(event)), '| no figures'); continue; }
  const mid = rows[rows.length >> 1], most = rows.at(-1);
  const sold = rows.map((row) => row.sold).sort((one, two) => one - two);
  console.log('LIMITS', head, '| class', four(limitOf(event)), '| own levels over stock', rows[0].over,
    mid.over, most.over, '| highest', Math.max(...rows.map((row) => row.high)), '| most:', most.id,
    four(most.stock), '->', four(most.own), '| stock car behind the target: middle',
    sold[sold.length >> 1].toFixed(1) + '% worst', sold.at(-1).toFixed(1) + '%');
}

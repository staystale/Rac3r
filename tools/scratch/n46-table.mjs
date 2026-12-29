// n46-table.mjs - every event with a field, by rep (?ownlimits): the levels over stock the target and
// each car stand at (OVER / MOST), the highest level any car may have, the gap at the limits (best
// to worst, % of a lap), how far the middle and the worst car are behind the target as sold, and
// the cars more than 2.5 % off the target at their limits.
//   OWNLIMITS=1 node tools/scratch/n46-table.mjs
for (const name of ['storyevents', 'morecircuits', 'moreevents', 'earlyevents', 'clearcards',
  'eventlimit', 'clearlimits', 'careerramp', 'frontrunners', 'rivalmix2', 'fieldblend', 'allblend',
  'statlimits', 'onecard', 'inclass', 'cars26', 'cars27', 'newevents', 'mixrounds', 'grassovals',
  'ownlimits', 'classfit'].filter((name) => name !== 'classfit' || process.env.CLASSFIT)) process.env[name.toUpperCase()] = '1';
const { EVENTS, poolOf, carLimitOf, specOf } = await import('../../src/story/events.ts');
const { targetOf, figureOf, reachOf } = await import('../../src/story/ownlimits.ts');
const { groundOf } = await import('../../src/story/carpace.ts');
const { stockLevels } = await import('../../src/carlevels.ts');
const { roadIdOf } = await import('../../src/raceversions.ts');
const STATS = ['engine', 'body', 'suspension', 'drivetrain'], WORTH = 0.096;
const lapOf = (value, target) => ((value / target) ** -WORTH - 1) * 100;
const middle = (list) => [...list].sort((one, two) => one - two)[list.length >> 1];
console.log('rep event | over/most | highest | gap at limits | middle stock behind | worst stock behind | cars >2.5 % off the target at their limits');
for (const event of EVENTS.filter((each) => !each.coming && each.rivals && specOf(each)).sort((one, two) => one.rep - two.rep)) {
  const target = targetOf(event), ground = groundOf(event);
  const ids = [...new Set(poolOf(event).map(roadIdOf))].filter((id) => stockLevels(id));
  const rows = ids.map((id) => {
    const stock = stockLevels(id), limit = carLimitOf(event, id), top = { ...stock };
    for (const stat of STATS) top[stat] = Math.max(stock[stat], limit[stat]);
    return { id, sold: lapOf(figureOf(id, stock, ground), target), top: lapOf(figureOf(id, top, ground), target),
      high: Math.max(...STATS.map((stat) => top[stat])) };
  });
  const tops = rows.map((row) => row.top), reach = reachOf(event);
  const off = rows.filter((row) => Math.abs(row.top) > 2.5).map((row) => row.id + ' ' + row.top.toFixed(1)).join(', ');
  const gap = Math.max(...tops) - Math.min(...tops);
  console.log(String(event.rep).padStart(4), event.id.padEnd(26), reach ? reach.over + '/' + reach.most : 'open', '|', Math.max(...rows.map((row) => row.high)),
    '|', gap.toFixed(1) + (gap > 5 ? ' !' : ''), '|', middle(rows.map((row) => row.sold)).toFixed(1), '|', Math.max(...rows.map((row) => row.sold)).toFixed(1), '|', off);
}

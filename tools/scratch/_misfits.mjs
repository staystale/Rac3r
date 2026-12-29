// _misfits.mjs - the cars that do not suit their event's class (?ownlimits): for each circuit event
// the gap best to worst (% of a lap) by the pace figures under several rules for how far apart a
// car's parts may be raised (2, 3, 4 levels, or only among the parts not held by the class), and
// for every car over MIN % off the target: its levels, what holds it, its power to weight.
//   node tools/scratch/_misfits.mjs [MIN % of a lap, 2]
for (const name of ['storyevents', 'morecircuits', 'moreevents', 'earlyevents', 'clearcards',
  'eventlimit', 'clearlimits', 'careerramp', 'frontrunners', 'rivalmix2', 'fieldblend', 'allblend',
  'statlimits', 'onecard', 'inclass', 'cars26', 'cars27', 'newevents', 'mixrounds', 'ownlimits']) {
  process.env[name.toUpperCase()] = '1';
}
const { EVENTS, poolOf, fitsBracket, bracketWords } = await import('../../src/story/events.ts');
const { targetOf, figureOf } = await import('../../src/story/ownlimits.ts');
const { groundOf } = await import('../../src/story/carpace.ts');
const { stockLevels } = await import('../../src/carlevels.ts');
const { roadIdOf } = await import('../../src/raceversions.ts');
const { specAt } = await import('../../src/seriesspec.ts');
const { carClassOf, classLabel } = await import('../../src/carclass.ts');
const MIN = Number(process.argv[2] ?? 2), WORTH = 0.096, TOP = 10;
const ORDER = ['engine', 'suspension', 'body', 'drivetrain'];
const lapOf = (value, target) => ((value / target) ** -WORTH - 1) * 100;
const RULES = { two: { apart: 2 }, three: { apart: 3 }, four: { apart: 4 },
  free: { apart: 2, isFree: true } };

function raise(event, id, target, rule) {
  const stock = stockLevels(id), levels = { ...stock }, stuck = new Map(), ground = groundOf(event);
  const gain = (stat) => levels[stat] - stock[stat];
  for (;;) {
    const counted = rule.isFree ? ORDER.filter((stat) => !stuck.has(stat)) : ORDER;
    const least = Math.min(...counted.map(gain));
    const next = ORDER.filter((stat) => !stuck.has(stat) && levels[stat] < TOP
      && gain(stat) - least < rule.apart).sort((one, two) => gain(one) - gain(two))[0];
    if (!next) return { levels, stuck };
    const tried = { ...levels, [next]: levels[next] + 1 };
    if (figureOf(id, tried, ground) > target) stuck.set(next, 'pace');
    else if (!fitsBracket(event, id, tried)) stuck.set(next, 'class');
    else levels[next]++;
  }
}
const four = (levels) => ORDER.map((stat) => levels[stat]).join('/');
const totals = {};
for (const event of EVENTS) {
  if (event.coming || event.kind !== 'circuit' || !event.rivals) continue;
  const target = targetOf(event), ground = groundOf(event);
  if (!target) continue;
  const ids = [...new Set(poolOf(event).map(roadIdOf))].filter((id) => stockLevels(id)
    && figureOf(id, stockLevels(id), ground) > 0);
  const out = [], builds = {};
  for (const [name, rule] of Object.entries(RULES)) {
    builds[name] = ids.map((id) => {
      const made = raise(event, id, target, rule);
      return { id, ...made, off: lapOf(figureOf(id, made.levels, ground), target) };
    }).sort((one, two) => one.off - two.off);
    const gap = builds[name].at(-1).off - builds[name][0].off;
    (totals[name] ??= []).push(gap);
    out.push(name + ' ' + gap.toFixed(1));
  }
  console.log('EVENT', event.id, 'rep', event.rep, 'cars', ids.length, '|', bracketWords(event), '|', out.join('  '));
  for (const row of builds.free) {
    const two = builds.two.find((each) => each.id === row.id);
    if (Math.abs(two.off) < MIN && Math.abs(row.off) < MIN) continue;
    const stock = stockLevels(row.id), spec = specAt(row.id, stock), own = carClassOf(row.id);
    console.log('   ', row.id.padEnd(22), 'now', two.off.toFixed(1).padStart(5), four(two.levels).padEnd(11),
      'free', row.off.toFixed(1).padStart(5), four(row.levels).padEnd(11), 'stock', four(stock),
      'held', [...row.stuck].map(([stat, why]) => stat[0] + ':' + why).join(','), '| kW/t',
      Math.round(spec?.kwPerTonne ?? 0), '|', own ? classLabel(own) : '-');
  }
}
for (const [name, gaps] of Object.entries(totals)) {
  console.log('MEAN', name, (gaps.reduce((sum, each) => sum + each, 0) / gaps.length).toFixed(2));
}

// n46-lists.mjs - (a) cars quicker as sold than the slowest car is at the top its class allows,
// (b) cars slower than the event's target figure even at the top their class allows (?ownlimits), by how much of a lap, with the circuit event
// whose target figure is nearest the car's own (a neighbouring class to move it to).
//   OWNLIMITS=1 node tools/scratch/n46-lists.mjs [MIN % of a lap, default 1.7]
for (const name of ['storyevents', 'morecircuits', 'moreevents', 'earlyevents', 'clearcards',
  'eventlimit', 'clearlimits', 'careerramp', 'frontrunners', 'rivalmix2', 'fieldblend',
  'allblend', 'statlimits', 'onecard', 'inclass', 'cars26', 'cars27', 'newevents', 'mixrounds', 'ownlimits'])
  process.env[name.toUpperCase()] = '1';
const { EVENTS, carLimitOf, poolOf, bracketWords } = await import('../../src/story/events.ts');
const { targetOf } = await import('../../src/story/ownlimits.ts');
const { groundOf, paceFigure, partsWorth } = await import('../../src/story/carpace.ts');
const { stockLevels } = await import('../../src/carlevels.ts');
const { roadIdOf } = await import('../../src/raceversions.ts');
const { specAt } = await import('../../src/seriesspec.ts');
const MIN = Number(process.argv[2] ?? 1.7), WORTH = 0.096;
const figure = (id, levels, ground) => paceFigure(id, specAt(id, levels)?.kwPerTonne ?? NaN, ground) * partsWorth(id, levels, ground);
const events = EVENTS.filter((event) => !event.coming && event.kind === 'circuit' && event.rivals);
const lapOf = (value, target) => ((value / target) ** -WORTH - 1) * 100;
const nearest = (value, event) => {
  const best = events.filter((each) => each !== event && groundOf(each) === groundOf(event) && targetOf(each) > 0)
    .sort((one, two) => Math.abs(Math.log(targetOf(one) / value)) - Math.abs(Math.log(targetOf(two) / value)))[0];
  return best ? best.id + ' (rep ' + best.rep + ', ' + bracketWords(best) + ')' : '-';
};
for (const event of events) {
  const target = targetOf(event), ground = groundOf(event);
  if (!target) continue;
  const tops = [];
  for (const id of new Set(poolOf(event).map(roadIdOf))) {
    const stock = stockLevels(id), limit = carLimitOf(event, id);
    if (!stock || !limit) continue;
    const full = { ...stock };
    for (const stat of ['engine', 'body', 'suspension', 'drivetrain']) full[stat] = Math.max(stock[stat], limit[stat]);
    tops.push({ id, figure: figure(id, full, ground) });
  }
  const floor = tops.sort((one, two) => one.figure - two.figure)[0];
  for (const id of new Set(poolOf(event).map(roadIdOf))) {
    const stock = stockLevels(id), limit = carLimitOf(event, id);
    if (!stock || !limit) continue;
    const full = { ...stock };
    for (const stat of ['engine', 'body', 'suspension', 'drivetrain']) full[stat] = Math.max(stock[stat], limit[stat]);
    const sold = lapOf(figure(id, stock, ground), target), top = lapOf(figure(id, full, ground), target);
    const quick = lapOf(figure(id, stock, ground), floor.figure);
    if (quick < -MIN) console.log('(a) QUICK AS SOLD', event.id.padEnd(26), id.padEnd(20), quick.toFixed(1).padStart(6) + '% of a lap quicker than the slowest car at its top (' + floor.id + ') | nearer class:', nearest(figure(id, stock, ground), event));
    if (top > MIN) console.log('(b) SLOW AT TOP  ', event.id.padEnd(26), id.padEnd(20), '+' + top.toFixed(1).padStart(5) + '% at limits ' + [full.engine, full.body, full.suspension, full.drivetrain].join('/') + ' | nearer class:', nearest(figure(id, full, ground), event));
  }
}

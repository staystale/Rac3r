// _progress.mjs - THE CLIMB THROUGH THE EVENTS: each event by the rep it opens at, how quick its
// stock cars are, its ENGINE and BODY limits against them, and its quickest rival's driver and car.
// Run with the link's switches as env.
const { EVENTS, poolOf, kwPerTonneOf, limitOf, bracketWords } =
  await import('../../src/story/events.ts');
const { FIELD_BY_REP } = await import('../../src/story/fieldblend.ts');
const { stockLevels } = await import('../../src/carlevels.ts');
const { roadIdOf } = await import('../../src/raceversions.ts');
const mid = (list) => list.slice().sort((one, two) => one - two)[Math.floor(list.length / 2)];
console.log('rows', JSON.stringify(FIELD_BY_REP));
for (const event of EVENTS.filter((each) => !each.coming)
  .sort((one, two) => one.rep - two.rep || one.kind.localeCompare(two.kind))) {
  const pool = poolOf(event), limit = limitOf(event);
  const powers = pool.map(kwPerTonneOf).filter((each) => each !== null);
  const stocks = pool.map((entry) => stockLevels(roadIdOf(entry))).filter(Boolean);
  const at = (stat) => (stocks.length ? mid(stocks.map((each) => each[stat])) : '-');
  console.log([String(event.rep).padStart(4), event.kind.padEnd(8), event.licence.padEnd(7),
    event.id.padEnd(26), 'stock kW/t ' + Math.round(mid(powers) ?? 0) + ' (' + Math.round(
      Math.min(...powers)) + '-' + Math.round(Math.max(...powers)) + ')',
    'levels E' + at('engine') + ' B' + at('body'),
    limit ? 'limit E' + limit.engine + ' B' + limit.body : 'no level limit',
    'rivals ' + event.rivals, bracketWords(event)].join(' | '));
}

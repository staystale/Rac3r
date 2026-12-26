// n27-finish.mjs: does the bracket's AI finish on every venue of the ?moreevents events? One run per
// (event, venue): a field of the event's median-power road car, dealt as the event deals it (career
// ramp at the rep it opens, its mix's kinds), run by n25-evfield.mjs (circuits, ovals, rallycross,
// grass) or, on a stage or a hill (one timed run), the stand-in race of n25-evrace.mjs.
//   node tools/scratch/n27-finish.mjs eventId ...      env: LAPS (2), CONC (3), SEED (0 = the event's)
import { execFile } from 'node:child_process';
Object.assign(process.env, { STORY: '1', STORYEVENTS: '1', MORECIRCUITS: '1', MOREEVENTS: '1',
  HARUNAPASS: '1', LAGUNASECA: '1', MORECLIMBS: '1', IMOLA: '1', ZANDVOORT: '1', REDBULLRING: '1',
  INTERLAGOS: '1', HILLDRIFT: '1', FUDJIDRIFT: '1', MOREDRIFT: '1' });
const { EVENTS, poolOf, kwPerTonneOf, lapsOf } = await import('../../src/story/events.ts');
const { dealSeedOf } = await import('../../src/story/eventrun.ts');
const { addStageLevels } = await import('../../src/stagegen.ts');
addStageLevels();
const { LEVELS } = await import('../../src/world/levels/index.ts');
const ids = process.argv.slice(2), LAPS = process.env.LAPS || '2', CONC = +(process.env.CONC || 3);
const events = EVENTS.filter((each) => ids.includes(each.id));
const medianCar = (event) => {
  const roster = poolOf(event).filter((id) => !id.includes(':'))
    .sort((one, two) => (kwPerTonneOf(one) ?? 0) - (kwPerTonneOf(two) ?? 0));
  return roster[Math.floor(roster.length / 2)];
};
const mixSpec = (mix, count) => [mix.base, ...mix.extra.map(([kind, many]) => kind + ':'
  + Math.min(many, count))].join(';');
const isStage = (event, venue) => event.kind === 'hill' || event.kind === 'rally'
  || !!LEVELS.find((level) => level.id === venue)?.stage;
let cells = events.flatMap((event) => [...new Set(event.venues)].map((venue) => ({ event, venue })));
// ONEVENUE=1: one cell per venue (the first event that uses it)
if (process.env.ONEVENUE) cells = cells.filter((cell, order) => cells.findIndex((other) => other.venue === cell.venue) === order);
const run = (cell) => new Promise((resolve) => {
  const { event, venue } = cell, count = event.rivals + 1, car = medianCar(event);
  const seed = String(dealSeedOf(event.id, 0, event.venues.indexOf(venue)));
  const stage = isStage(event, venue);
  const args = stage ? ['tools/scratch/n25-evrace.mjs', venue, car, '2', String(count), seed, '1']
    : ['tools/scratch/n25-evfield.mjs', venue, car, '2', String(count), seed,
      String(Math.min(+LAPS, lapsOf(event, venue)))];
  const env = { ...process.env, CAREERRAMP: '1', ...(stage ? { EVENT: event.id, REP: String(event.rep),
    SEASON: '0', FRONT: '0', PLAYER: 'decent', PCAR: 'stock' } : { TUNE: 'ramp:' + event.rep,
    EVMIX: mixSpec(event.mix, event.rivals) }) };
  execFile('node', args, { maxBuffer: 1e7, env, timeout: 14 * 60 * 1000 }, (error, out) => {
    const text = String(out), json = text.match(/JSON (.*)/);
    const data = json ? JSON.parse(json[1]) : null;
    const want = stage ? 1 : Math.min(+LAPS, lapsOf(event, venue));
    const lapLines = [...text.matchAll(/\| laps (\d+) \[/g)].map((hit) => +hit[1]);
    resolve({ id: event.id, venue, car, cars: count, stage, error: data ? '' : String(error).slice(0, 80),
      finished: stage ? (data && data.fin != null ? 'stand-in yes' : 'stand-in NO')
        : lapLines.filter((laps) => laps >= want).length + '/' + lapLines.length,
      resets: data?.resets ?? '', incidents: data?.incidents ?? '', raceS: data?.raceS ?? data?.fin ?? '',
      contactPerCar: data ? +data.contactPerCar.toFixed(1) : '' });
  });
});
const out = [];
for (let at = 0; at < cells.length; at += CONC) {
  out.push(...await Promise.all(cells.slice(at, at + CONC).map(run)));
}
for (const row of out) console.log(Object.values(row).join(' | '));

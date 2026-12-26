// moreeventscheck.mjs - node test of ?moreevents (src/story/moreevents.ts, game/gridlook.ts): the
// new rows are sound (venues are levels, bands are classes, grids and reps are the owner's, an
// event on a switched-off track is left out), switch off = the table as before, and a few seeds
// of every event's grid never repeat a model while the pool has one left, and a repeated model
// never shares a close body colour or a race number. node tools/moreeventscheck.mjs
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const SELF = fileURLToPath(import.meta.url);
const ON = { MORECIRCUITS: '1', STORYEVENTS: '1', STORY: '1', ARDS: '1', HARUNAPASS: '1',
  LAGUNASECA: '1', MORECLIMBS: '1', IMOLA: '1', ZANDVOORT: '1', REDBULLRING: '1',
  INTERLAGOS: '1', MOREEVENTS: '1' };
const SEEDS = 8;

if (process.argv[2] === 'ids') {
  const E = await import('../src/story/events.ts');
  console.log(JSON.stringify(E.EVENTS.map((each) => [each.id, each.rivals])));
  process.exit(0);
}
const run = (env) => JSON.parse(spawnSync(process.execPath, [SELF, 'ids'], { encoding: 'utf8',
  env: { ...process.env, ...env } }).stdout);
Object.assign(process.env, ON);
const E = await import('../src/story/events.ts');
const M = await import('../src/story/moreevents.ts');
const G = await import('../src/game/grid.ts');
const { game, shared } = await import('../src/game/state.ts');
const { colourDistance, CLOSE_SHADES } = await import('../src/game/gridlook.ts');
const { roadIdOf } = await import('../src/raceversions.ts');
const { LEVELS } = await import('../src/world/levels/index.ts');
const { addStageLevels } = await import('../src/stagegen.ts');
const { CAR_CLASSES } = await import('../src/carclass.ts');
const L = await import('../src/story/eventladder.ts');
const { frontOf } = await import('../src/story/frontrunners.ts');
addStageLevels();

let failed = 0;
const check = (what, ok, detail = '') => {
  console.log((ok ? 'ok   ' : 'FAIL ') + what + (detail ? ' - ' + detail : ''));
  if (!ok) failed++;
};
const levelIds = new Set(LEVELS.map((level) => level.id));
check('24 new rows, ids unique in the table', M.MORE_EVENTS.length === 24
  && new Set(E.EVENTS.map((each) => each.id)).size === E.EVENTS.length);
check('every venue is a level, every band a class', M.MORE_EVENTS.every((each) =>
  each.venues.every((id) => levelIds.has(id)) && E.bandClassesOf(each).length
  === each.bands.length));
check('rounds: the listed tracks, 3 where one or two are listed', M.MORE_EVENTS.every((each) =>
  each.venues.length >= 3));
check('no event opens before its class', M.MORE_EVENTS.every((each) =>
  E.bandClassesOf(each).every((carClass) => L.classRepOf(carClass) <= each.rep)));
check('mixes fit their grids', M.MORE_EVENTS.every((each) =>
  each.mix.extra.reduce((sum, [, count]) => sum + count, 0) <= each.rivals));
const night = E.EVENTS.find((each) => each.id === 'hairuna-after-dark');
check('HAIRUNA AFTER DARK is always at night', !!night && night.hour >= 21);
check('the two small grids are all pros', ['five-to-survive', 'four-figure-excess'].every((id) => {
  const row = E.EVENTS.find((each) => each.id === id);
  return row.mix.base === 'PROS' && !row.mix.extra.length;
}));
check('bigger grids on seven events', Object.entries(M.BIGGER_GRIDS).every(([id, rivals]) =>
  E.EVENTS.find((each) => each.id === id)?.rivals === rivals));

// switch off: the same ids and rivals as the table before; one track off: its events are left out
const off = run({ MOREEVENTS: '' }), base = run({ MOREEVENTS: '', MORECIRCUITS: '1' });
check('?moreevents off = the table as before', JSON.stringify(off) === JSON.stringify(base)
  && !off.some(([id]) => id === 'bumper-to-bumper'));
const noLaguna = run({ LAGUNASECA: '' }).map(([id]) => id);
check('a track switched off leaves its event out', !noLaguna.includes('corkscrew-cup')
  && noLaguna.includes('nerd-run'));

// the grids: a few seeds of every event, with a car of the bracket and a car out of it
const rows = E.EVENTS.filter((each) => each.rivals && each.venues.length && !each.roadCars);
const { setActiveLevel } = await import('../src/world/state.ts');
setActiveLevel({ id: 'stub' });
shared.aiCarMode = 'class';
let grids = 0, repeats = 0, bad = [];
for (const event of rows) {
  const pool = E.poolOf(event);
  const players = [pool.find((id) => !id.includes('#')), 'fiester-mk7'];
  for (const player of players) {
    game.car = { spec: { id: player, num: 7 }, levels: null };
    shared.aiPool = pool;
    shared.aiFront = frontOf(event, 1);
    for (let seed = 1; seed <= SEEDS; seed++) {
      let deal;
      try { deal = G.dealFieldAgain(event.rivals, seed * 7919); } catch (error) {
        bad.push(event.id + ' ' + error.message);
        break;
      }
      grids++;
      const models = deal.dealt.map(roadIdOf), bodies = G.AI_LIVERIES.map((each) => each[0]);
      const left = new Set(pool.map(roadIdOf).filter((id) => id !== roadIdOf(player)));
      const distinct = new Set(models).size;
      if (distinct < Math.min(models.length, left.size)) bad.push(event.id + ' repeats early');
      if (new Set(deal.nums).size !== deal.nums.length || deal.nums.includes(7)) {
        bad.push(event.id + ' number');
      }
      models.forEach((model, slot) => {
        models.forEach((other, at) => {
          if (at <= slot || other !== model) return;
          repeats++;
          const gap = colourDistance(bodies[deal.looks[slot]], bodies[deal.looks[at]]);
          if (gap < CLOSE_SHADES) bad.push(event.id + ' close colours ' + Math.round(gap));
        });
      });
    }
  }
}
check(grids + ' grids dealt (' + repeats + ' repeated pairs): no early repeat, no close colour, '
  + 'no shared number', !bad.length, [...new Set(bad)].slice(0, 5).join('; '));
console.log(failed ? failed + ' FAILED' : 'ALL OK');
process.exit(failed ? 1 : 0);

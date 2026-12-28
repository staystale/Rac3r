// n31-dealtime.mjs - HOW LONG A FIELD TAKES TO DEAL (withGradedCars, then each rival's levels), the
// first time and again, with and without ?statlimits, a process each.   node tools/scratch/n31-dealtime.mjs
import { spawnSync } from 'node:child_process';
import { LINK_NAMES } from './n28-link.mjs';
if (!process.env.SIDE) {
  for (const side of ['off', 'on', 'off', 'on']) process.stdout.write(spawnSync(process.execPath, ['tools/scratch/n31-dealtime.mjs'], { encoding: 'utf8', env: { ...process.env, SIDE: side } }).stdout);
  process.exit(0);
}
for (const name of [...LINK_NAMES, 'inclass', 'earlyevents', 'mixrounds', 'fieldblend', 'allblend', 'clearcards', 'clearlimits', ...(process.env.SIDE === 'on' ? ['statlimits'] : [])]) process.env[name.toUpperCase()] = '1';
const { EVENTS } = await import('../../src/story/events.ts');
const { frontOf } = await import('../../src/story/frontrunners.ts');
const { frontLevelsFor } = await import('../../src/game/aiupgrades.ts');
const { withGradedCars, blendOfField } = await import('../../src/story/fieldblend.ts');
const { roadIdOf } = await import('../../src/raceversions.ts');
const out = [];
for (const id of ['cheap-hatch-cup', 'club-cross-cup', 'saloon-series', 'five-to-survive']) {
  const event = EVENTS.find((each) => each.id === id), times = [];
  for (let nth = 0; nth < 2; nth++) {
    const began = performance.now();
    let front = frontOf(event, 1 + nth, undefined, event.rep);
    front = withGradedCars(event, front, blendOfField(event, event.rep, 7 + nth, front.slots), event.rep);
    front.pool.slice(0, event.rivals).forEach((entry, i) => frontLevelsFor(front, roadIdOf(entry), 7, i));
    times.push((performance.now() - began).toFixed(0));
  }
  out.push(id + ' ' + times.join(' then ') + ' ms');
}
console.log('statlimits', process.env.SIDE, '|', out.join(' | '));

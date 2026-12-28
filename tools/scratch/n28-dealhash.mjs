// n28-dealhash.mjs - every event's field over 12 seasons (its cars and their levels, dealt as
// game/grid.ts deals them) as one hash an event: the same in two versions = the same deal.
// (four processes share the events)
//   node tools/scratch/n28-dealhash.mjs [SEASONS=12]   env INCLASS=1: with ?inclass
import { createHash } from 'node:crypto';
import { spawn } from 'node:child_process';
import { LINK_NAMES } from './n28-link.mjs';
const SHARE = process.env.SHARE, SHARES = 4;
if (SHARE === undefined) {
  const texts = await Promise.all(Array.from({ length: SHARES }, (unused, at) => new Promise((done) => {
    const child = spawn(process.execPath, process.argv.slice(1), { env: { ...process.env, SHARE: String(at) }, stdio: ['ignore', 'pipe', 'inherit'] });
    let text = '';
    child.stdout.on('data', (data) => { text += data; });
    child.on('exit', (code) => done(code ? 'FAILED ' + code : text));
  })));
  const lines = texts.join('').split('\n').filter((line) => line).sort(), deals = lines.filter((line) => line.startsWith('DEAL'));
  console.log(lines.join('\n'));
  console.log('ALL', deals.length, 'events', deals.reduce((sum, line) => sum + +line.split(' ')[3], 0), 'rivals', createHash('sha256').update(deals.join('\n')).digest('hex').slice(0, 16));
  process.exit(0);
}
for (const name of LINK_NAMES) process.env[name.toUpperCase()] = '1';
const { EVENTS, poolOf } = await import('../../src/story/events.ts');
const { frontOf } = await import('../../src/story/frontrunners.ts');
const { frontLevelsFor } = await import('../../src/game/aiupgrades.ts');
const { uniqueModels } = await import('../../src/game/gridlook.ts');
const { dealSeedOf } = await import('../../src/story/eventrun.ts');
const { startSlotByRep } = await import('../../src/story/gridplace.ts');
const { roadIdOf } = await import('../../src/raceversions.ts');
const { canBeRival } = await import('../../src/carclass.ts');
const { lcg } = await import('../../src/core/random.ts');
let rivals = 0, turn = 0;
for (const event of EVENTS) {
  if (!event.rivals || event.coming || !event.venues.length || turn++ % SHARES !== +SHARE) continue;
  rivals = 0;
  const whole = poolOf(event), able = whole.filter(canBeRival), pool = able.length ? able : whole, one = createHash('sha256'), fronts = new Map();
  const rep = event.rep;
  for (let season = 1; season <= +(process.argv[2] || 12); season++) event.venues.forEach((unused, round) => {
    const seed = dealSeedOf(event.id, season, round), slot = startSlotByRep(event.ladder ? 'ladder' : 'lower', rep, event.rivals, seed, event.rep);
    const key = season + '/' + slot;
    if (!fronts.has(key)) fronts.set(key, frontOf(event, season, event.kind === 'hill' || event.kind === 'rally' ? undefined : slot, rep));
    const front = fronts.get(key), rnd = lcg(seed >>> 0), out = [];
    while (out.length < event.rivals) { const deck = pool.slice(); for (let i = deck.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; } out.push(...deck); }
    let field = out.slice(0, event.rivals);
    const quick = front ? front.quick.filter(canBeRival) : [];
    front?.slots.forEach((at, order) => { if (quick.length && at < event.rivals) field[at] = quick[front.pick[order] % quick.length]; });
    field = uniqueModels(field, pool, front?.slots ?? []);
    field.forEach((entry, at) => { one.update(entry + JSON.stringify(front && frontLevelsFor(front, roadIdOf(entry), seed, at)) + (front?.slots ?? []).join()); rivals++; });
  });
  console.log('DEAL', event.id, one.digest('hex').slice(0, 12), rivals);
}

// n28-dealhash.mjs - every event's field over 12 seasons (its cars and their levels, dealt as
// game/grid.ts deals them) as one hash an event: the same in two versions = the same deal.
//   node tools/scratch/n28-dealhash.mjs [SEASONS=12]   env INCLASS=1: with ?inclass
import { createHash } from 'node:crypto';
import { LINK_NAMES } from './n28-link.mjs';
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
const all = createHash('sha256');
let rivals = 0, events = 0;
for (const event of EVENTS) {
  if (!event.rivals || event.coming || !event.venues.length) continue;
  const whole = poolOf(event), able = whole.filter(canBeRival), pool = able.length ? able : whole, one = createHash('sha256');
  for (const rep of [event.rep, event.rep + 200]) for (let season = 1; season <= +(process.argv[2] || 12); season++) event.venues.forEach((unused, round) => {
    const seed = dealSeedOf(event.id, season, round), slot = startSlotByRep(event.ladder ? 'ladder' : 'lower', rep, event.rivals, seed, event.rep);
    const front = frontOf(event, season, event.kind === 'hill' || event.kind === 'rally' ? undefined : slot, rep), rnd = lcg(seed >>> 0), out = [];
    while (out.length < event.rivals) { const deck = pool.slice(); for (let i = deck.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; } out.push(...deck); }
    let field = out.slice(0, event.rivals);
    const quick = front ? front.quick.filter(canBeRival) : [];
    front?.slots.forEach((at, order) => { if (quick.length && at < event.rivals) field[at] = quick[front.pick[order] % quick.length]; });
    field = uniqueModels(field, pool, front?.slots ?? []);
    field.forEach((entry, at) => { one.update(entry + JSON.stringify(front && frontLevelsFor(front, roadIdOf(entry), seed, at))); rivals++; });
  });
  const hash = one.digest('hex').slice(0, 12); all.update(hash); events++;
  console.log('DEAL', event.id, hash);
}
console.log('DEAL ALL', events, 'events', rivals, 'rivals', all.digest('hex').slice(0, 16));

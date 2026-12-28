// _n30events.mjs - which events have Turnip Hollow or Shale Night, and their rounds' laps (scratch):
// GRASSOVALS=1 MIXROUNDS=1 EARLYEVENTS=1 MOREEVENTS=1 node tools/scratch/_n30events.mjs
import { EVENTS, lapsOf } from '../../src/story/events.ts';
import { hasHeats, heatLaps } from '../../src/story/mixrounds.ts';
const roundLaps = (event, round) => (hasHeats(event)
  ? heatLaps(event, round, lapsOf(event, event.venues[round])) : lapsOf(event, event.venues[round]));
let count = 0;
for (const event of EVENTS) {
  if (!event.venues.some((venue) => venue.startsWith('grassoval-'))) continue;
  count++;
  const rounds = event.venues.map((venue, i) => `${i + 1}:${venue}x${roundLaps(event, i)}`);
  console.log(event.kind.padEnd(6), event.id.padEnd(26), 'rep', String(event.rep).padStart(3), rounds.join('  '));
}
console.log('events with a new oval:', count, 'of', EVENTS.length);

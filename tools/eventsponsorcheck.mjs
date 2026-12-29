// eventsponsorcheck.mjs - the sponsored events as a table, and the checks: every sponsor is a real
// brand with deals, open at the event's career point (its window, read as the deals read it), about
// one event in three, every kind of racing, small names early and big ones late.
// REPLADDER=1 MOREEVENTS=1 EARLYEVENTS=1 MORECIRCUITS=1 MIXROUNDS=1 STORYEVENTS=1 node tools/eventsponsorcheck.mjs
import { EVENTS } from '../src/story/events.ts';
import { EVENT_SPONSORS } from '../src/story/eventsponsors.ts';
import { DEAL_ROWS, rowOf } from '../src/story/dealdata.ts';
import { careerPoint } from '../src/story/repscale.ts';
import { brandOf } from '../src/stickers.ts';

let failures = 0;
const check = (ok, what) => { if (!ok) { failures += 1; console.log('FAIL: ' + what); } };
const events = EVENTS.filter((event) => !event.coming);
const rows = events.filter((event) => EVENT_SPONSORS[event.id]).sort((left, right) => left.rep - right.rep);
console.log('EVENT | TYPE | OPENS AT REP | SPONSOR (rank, window in career points) | WHY');
for (const event of rows) {
  const sponsor = EVENT_SPONSORS[event.id], row = rowOf(sponsor.brand), point = Math.round(careerPoint(event.rep));
  check(!!row && row.deals.length > 0, event.id + ': sponsor ' + sponsor.brand + ' has no deals');
  check(row && point >= row.from && point <= row.until, event.id + ': ' + sponsor.brand + ' is not open at point ' + point);
  console.log(event.name.padEnd(28), event.kind.padEnd(8), String(event.rep).padStart(4), (brandOf(sponsor.brand)?.name ?? sponsor.brand).padEnd(30), 'rank ' + row?.rank, 'window ' + row?.from + '-' + (row?.until === Infinity ? 'open' : row?.until), '(point ' + point + ')', ' ' + sponsor.why);
}
for (const id of Object.keys(EVENT_SPONSORS)) check(events.some((event) => event.id === id), id + ' is not an event');
const share = rows.length / events.length;
console.log(`\n${rows.length} of ${events.length} events (${(share * 100).toFixed(0)} %) have a sponsor`);
check(share > 0.28 && share < 0.4, 'about one in three');
const kinds = new Set(events.map((event) => event.kind));
const covered = new Set(rows.map((event) => event.kind));
console.log('kinds of racing with a sponsored event: ' + [...covered].join(', ') + '; without: ' + [...kinds].filter((kind) => !covered.has(kind)).join(', '));
for (const kind of kinds) if (kind !== 'trackday') check(covered.has(kind), 'no sponsored ' + kind + ' event');
const early = rows.filter((event) => event.rep <= 100).map((event) => rowOf(EVENT_SPONSORS[event.id].brand).rank);
const late = rows.filter((event) => event.rep >= 600).map((event) => rowOf(EVENT_SPONSORS[event.id].brand).rank);
check(Math.max(...early) <= 2 && Math.min(...late) >= 4, 'small names early, big ones late');
console.log(failures ? failures + ' FAILURES' : 'eventsponsorcheck OK');
void DEAL_ROWS;
process.exit(failures ? 1 : 0);

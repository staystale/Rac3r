// dealeventlen.mjs - how many km one Story event is (a round: laps x the lap length), by the rep
// it opens at, and so how many events each distance deal lasts. Run with the owner's switches:
// REPLADDER=1 MOREEVENTS=1 EARLYEVENTS=1 MORECIRCUITS=1 MIXROUNDS=1 STORYEVENTS=1 node tools/dealeventlen.mjs
import { EVENTS, lapsOf } from '../src/story/events.ts';
import { LAP_METRES } from '../src/world/levels/laplengths.ts';
import * as D from '../src/story/dealdata.ts';
import { careerPoint, repAtPoint } from '../src/story/repscale.ts';

const rounds = [];
for (const event of EVENTS) {
  if (event.coming) continue;
  for (const venue of event.venues) {
    const metres = LAP_METRES[venue];
    if (!metres) continue;
    rounds.push({ rep: event.rep, km: lapsOf(event, venue) * metres / 1000, kind: event.kind });
  }
}
const median = (list) => { const sorted = [...list].sort((a, b) => a - b); return sorted[Math.floor(sorted.length / 2)] ?? 0; };
console.log(`${rounds.length} rounds of ${EVENTS.length} events (rep it opens at, km a round)`);
const bands = [[0, 100], [100, 250], [250, 400], [400, 600], [600, 800], [800, 1000], [1000, 1400]];
const perBand = {};
for (const [from, to] of bands) {
  const here = rounds.filter((round) => round.rep >= from && round.rep < to).map((round) => round.km);
  perBand[from] = median(here) || null;
  console.log(`rep ${from}-${to}: ${here.length} rounds, km a round: median ${median(here).toFixed(1)}, min ${Math.min(...here).toFixed(1)}, max ${Math.max(...here).toFixed(1)}`);
}
// a highway run is 3-10 km mostly (story/highwayrun.ts), a street race is on a road of its own
console.log('\nDISTANCE DEALS: km and events at a real round length (events = km / km a round; the higher deal counts only some km: x2 events if half count). OVER 15 EVENTS marked.');
const rows = D.DEAL_ROWS.filter((row) => row.deals.some((entry) => ['K1', 'F2'].includes(D.splitDeal(entry).code)));
for (const row of rows) {
  for (const entry of row.deals.filter((each) => ['K1', 'F2'].includes(D.splitDeal(each).code))) {
    const step = Number(D.splitDeal(entry).param), [low, high] = D.DISTANCE_STEPS[step];
    const rep = D.DEAL_WINDOW_READING === 'point' ? repAtPoint(row.from) : row.from;
    const band = [...bands].reverse().find(([from]) => rep >= from)[0];
    const km = perBand[band] ?? perBand[0];
    const cells = [[low, 1], [high, 1], [low, 2], [high, 2]].map(([payments, slow]) => {
      const events = Math.round(payments * step / km * slow);
      return events + (events > 15 ? '*' : '');
    });
    console.log(`${row.brand.padEnd(10)} ${entry.padEnd(8)} opens rep ${String(rep).padEnd(4)} (point ${Math.round(careerPoint(rep))}) km a round ${km.toFixed(1)}; ${low}-${high} payments = ${low * step}-${high * step} km; events easy ${cells[0]}-${cells[1]}, higher (half the km count) ${cells[2]}-${cells[3]}   (* over 15); payments that fit 12 easy events: ${(12 * km / step).toFixed(1)}`);
  }
}

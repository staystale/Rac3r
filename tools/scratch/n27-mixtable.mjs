// n27-mixtable.mjs: the rivalmix2 field by rep and event: kinds dealt and the heat added.
import { EVENTS } from '../../src/story/events.ts';
import { kindsByRep, heatOf, sharesAt, frontStepsAt } from '../../src/story/rivalmix2.ts';
for (const id of ['banger-bash', 'squalls-sprint', 'folk-friday', 'club-cross-cup', 'cheap-hatch-cup', 'big-hatch-challenge']) {
  const ev = EVENTS.find((e) => e.id === id);
  for (const rep of [20, 100, 400, 700, 1000]) {
    const k = kindsByRep(ev, rep, 12345), c = {}; k.forEach((x) => { c[x] = (c[x] || 0) + 1; });
    const h = heatOf(ev, rep);
    console.log(id.padEnd(20), String(rep).padEnd(5), JSON.stringify(c), 'agg +' + (h.aggression ?? 0).toFixed(2), 'def +' + (h.defence ?? 0).toFixed(2), 'steps', frontStepsAt(rep));
  }
}

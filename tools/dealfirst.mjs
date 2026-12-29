// dealfirst.mjs - HOW GOOD THE FIRST OFFERS ARE under the loyalty cap: at each rep, 600 offers from
// a fresh career (every sponsor NEW), the mean grade and the share at grade 1, against the grade
// the offers had before loyalty (the sponsor's size, a first deal never above it), and at each
// step of trust. REPLADDER=1 node tools/dealfirst.mjs
import * as O from '../src/story/dealoffers.ts';
import * as D from '../src/story/dealdata.ts';
import * as L from '../src/story/dealloyalty.ts';
import { seededRandom, storyDay } from '../src/story/storyday.ts';

const REPS = [100, 150, 250, 400, 600, 800, 1000];
const mean = (list) => list.reduce((sum, each) => sum + each, 0) / Math.max(1, list.length);
console.log('rep   level  NEW(grade, % at 1)   REGULAR   TRUSTED   FAVOURITE   before loyalty (size, first deal never above)');
for (const rep of REPS) {
  const cells = [];
  let before = [];
  for (const points of [0, 15, 40, 80]) {
    const grades = [];
    for (let seed = 1; seed <= 600; seed += 1) {
      const state = O.newDeals();
      state.counter = 1; state.done = [{ brand: 'x', count: 1 }];
      for (const row of D.DEAL_ROWS) if (row.kind !== 'place') L.addLoyalty(state, row.brand, points);
      const offer = O.rollOffer(seededRandom(seed), rep, state, storyDay(20000 * 86400000).day);
      if (!offer) continue;
      grades.push(offer.grade);
      if (points === 0) {
        const row = D.rowOf(offer.brand);
        const roll = [-1, 0, 0, 1][Math.floor(seededRandom(seed * 7)() * 4)];
        before.push(Math.min(10, Math.max(1, row.rank + Math.min(0, roll))));
      }
    }
    cells.push(mean(grades).toFixed(2) + ' (' + (100 * grades.filter((each) => each === 1).length / Math.max(1, grades.length)).toFixed(0) + ' %)');
  }
  console.log(String(rep).padStart(4), O.repRankOf(O.windowRep(rep)).toFixed(1).padStart(6), cells.join('   '), '  ', mean(before).toFixed(2));
}

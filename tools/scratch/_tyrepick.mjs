// _tyrepick.mjs [track temperature C] [car id] - the tyres a field of 20 fits on dry tarmac at that
// temperature (ai/tyrechoice.ts), and every tyre's score and price as the choice sees them
import { TYRES, ROSTER, tyreFits } from '../../src/cars.ts';
import { SURFACES } from '../../src/world/surfaces.ts';
import { chooseTyre, tyreScore } from '../../src/ai/tyrechoice.ts';

const trackC = Number(process.argv[2] ?? 1), carId = process.argv[3] ?? 'ordi-arrs4avant';
const conditions = { surfaces: [SURFACES.tarmac], trackC }, row = ROSTER.find((each) => each.id === carId);
const list = TYRES.filter((tyre) => tyreFits(tyre, row)).map((tyre) => [tyre.id, tyre.price,
  +tyreScore(tyre, conditions).toFixed(3), tyre.opt?.join('-') ?? '-', tyre.cold ?? '-', tyre.grip.tarmac]).sort((one, two) => two[2] - one[2]);
console.log('id, price, score, window, cold, tarmac'); for (const each of list.slice(0, 14)) console.log(each.join('  '));
for (const skill of [0.7, 0.8, 0.9, 1]) {
  const picks = {};
  for (let seed = 1; seed <= 400; seed++) { const id = chooseTyre(carId, 'pre-spun', skill, seed * 7919, conditions); picks[id] = (picks[id] ?? 0) + 1; }
  console.log('skill', skill, Object.entries(picks).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([id, n]) => `${id} ${(n / 4).toFixed(0)}%`).join(', '));
}

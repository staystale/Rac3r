// cu-flat.mjs - the flat steps (a level that adds nothing) with ?upvariety on: stat, level, and the
// gain the level before and after.  UPVARIETY=1 node tools/scratch/upvariety/cu-flat.mjs
import { ROSTER } from '../../../src/cars.ts';
import { levelMods, levelsOf, stockLevels, rallyLevels } from '../../../src/carlevels.ts';
const KEY = { engine: ['power', 1, 'power x'], body: ['mass', -1, 'mass x'] };
for (const row of ROSTER) {
  const id = row.id, stock = stockLevels(id);
  for (const stat of ['engine', 'body']) {
    const [key, dir] = KEY[stat];
    const at = (l) => levelMods(id, levelsOf(id, { ...stock, [stat]: l }))[key];
    for (let l = stock[stat] + 1; l <= 10; l++) {
      if ((at(l) - at(l - 1)) * dir > 1e-9) continue;
      const pct = (a, b) => ((b / a - 1) * 100).toFixed(1) + '%';
      const race = rallyLevels(id);
      console.log(id.padEnd(16), stat.toUpperCase().padEnd(6), 'level', l, key, 'step into it', pct(at(l - 2 < stock[stat] ? stock[stat] : l - 2), at(l - 1)), '| this step', pct(at(l - 1), at(l)), '| step after', l < 10 ? pct(at(l), at(l + 1)) : '-', '| stock', stock[stat], 'race', race ? race[stat] : '-', 'values', at(l - 1).toFixed(3), at(l).toFixed(3));
    }
  }
}

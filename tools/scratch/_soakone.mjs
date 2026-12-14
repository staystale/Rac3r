// one cell per ground: seconds the stain lasts. FLUIDSOAK=1 node tools/scratch/_soakone.mjs
import * as L from '../../src/lab.ts';
import * as W from '../../src/world/wear.ts';
import * as O from '../../src/world/oil.ts';
import { SURFACES } from '../../src/world/surfaces.ts';
L.setLevel('lab');
const out = [];
for (const base of Object.keys(O.SOAK_S)) {
  W.clearWear();
  const cell = W.getCell(900, 900, true); cell.base = base; cell.orig = base; cell.cover = null;
  O.spillOil(900 * W.WEAR_CELL + 0.7, 900 * W.WEAR_CELL + 0.7, 3, 'oil');
  const covered = cell.cover; let sec = 0;
  while (cell.cover && sec < 200) { O.stepOil(1); sec++; }
  out.push(base + ' ' + (covered || 'no stain') + ' gone ' + sec + ' s');
}
console.log(out.join('\n'));

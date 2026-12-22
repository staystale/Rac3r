// gn-at.mjs - the lap's point (real m, game frame) at the given real lap metres:
//   node tools/scratch/gn-at.mjs 300 620 ...
import { lapLine, STEP_M } from './gn-lap.mjs';
const line = lapLine();
for (const metres of process.argv.slice(2).map(Number))
  console.log(metres, line[Math.round(metres / STEP_M)].map((v) => +v.toFixed(1)).join(', '));

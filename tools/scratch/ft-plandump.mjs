// ft-plandump.mjs - round 5 (node only): a level's racing line and speed plan, per point: dist, offset, R, plan m/s, mu
// WIDELINE=1 node tools/scratch/ft-plandump.mjs level car out.json
import fs from 'fs';
for (const [k, v] of Object.entries(process.env)) if (k.startsWith('FDX_')) globalThis['__' + k.slice(4)] = +v;
import * as L from '../../src/lab.ts';
import { addStageLevels } from '../../src/stagegen.ts';
addStageLevels();
const { racingLine, profileOf, planBrakeOf } = await import('../../src/ai/line.ts');
const { makeCar } = await import('../../src/vehicle.ts');
const { aiTraits } = await import('../../src/ai/traits.ts');
const [lv, car, out] = process.argv.slice(2);
L.setLevel(lv);
const traits = aiTraits(+(process.env.DIFF ?? 4), 0, 1);
const line = racingLine(L.LEVEL), spec = makeCar(car || 'hatch-rwd').spec;
const prof = profileOf(line, spec, line, planBrakeOf(line, traits), traits.paceK);
const rows = []; let t = 0;
for (let i = 0; i < line.n; i++) { const p = line.pts[i], nx = line.pts[(i + 1) % line.n]; t += Math.hypot(nx.x - p.x, nx.y - p.y) / Math.max(2, prof[i]); rows.push([+p.dist.toFixed(1), +p.off.toFixed(2), +Math.min(p.R, 9999).toFixed(0), +prof[i].toFixed(1), +p.mu.toFixed(2), +p.x.toFixed(1), +p.y.toFixed(1)]); }
console.log(lv, car, 'closed', line.closed, 'n', line.n, 'sp', line.sp.toFixed(2), 'plan time', t.toFixed(1), 'width', L.LEVEL.subtrack.width, 'total', L.LEVEL.subtrack.totalDist.toFixed(0));
if (out) fs.writeFileSync(out, JSON.stringify(rows));
process.exit(0);

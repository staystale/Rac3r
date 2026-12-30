import fs from 'node:fs';
import { L, prepLevel } from './_n37lib.mjs';
import { racingLine } from '../../src/ai/line.ts';
const ai = Object.values(JSON.parse(fs.readFileSync('C:/Users/Admin/Desktop/G/_ailaps1229b/ai.json')))[0];
const own = Object.values(JSON.parse(fs.readFileSync('C:/Users/Admin/Desktop/G/_ailaps1229b/owner.json'))).find((r) => r.time === 64.383);
prepLevel('croughed'); const line = racingLine(L.LEVEL), step = L.LEVEL.subtrack.totalDist / line.n;
const e = ai.ranks.find((r) => r.rank === 'EXPERT').prof;
for (let d = 340; d <= 420; d += 4) console.log(d, 'line', line.pts[Math.round(d / step)].off.toFixed(1), 'EXPERT lat', e.lat[d], 'v', (e.v[d]*3.6).toFixed(0), 'owner', own.prof.lat[d].toFixed(1));

// fd-dump.mjs - the racing line round a point as JSON (WIDELINE=1 for the wide line):
// node tools/scratch/fd-dump.mjs level cx cy radiusM out.json
import fs from 'fs';
import * as L from '../../src/lab.ts';
import { addStageLevels } from '../../src/stagegen.ts';
addStageLevels();
const { racingLine } = await import('../../src/ai/line.ts');
const [lv, cx, cy, rad, out] = process.argv.slice(2);
L.setLevel(lv);
const line = racingLine(L.LEVEL), sub = L.LEVEL.subtrack, hw = sub.width / 2, n = line.n;
const near = (p) => Math.hypot(p.x - +cx, p.y - +cy) < +rad;
const idx = []; for (let i = 0; i < n; i++) if (near(sub.pts[i])) idx.push(i);
const pick = (f) => idx.map((i) => f(i));
fs.writeFileSync(out, JSON.stringify({ hw, cx: +cx, cy: +cy,
  left: pick((i) => [sub.pts[i].x + sub.pts[i].nx * hw, sub.pts[i].y + sub.pts[i].ny * hw]),
  right: pick((i) => [sub.pts[i].x - sub.pts[i].nx * hw, sub.pts[i].y - sub.pts[i].ny * hw]),
  centre: pick((i) => [sub.pts[i].x, sub.pts[i].y]), line: pick((i) => [line.pts[i].x, line.pts[i].y]) }));
process.exit(0);

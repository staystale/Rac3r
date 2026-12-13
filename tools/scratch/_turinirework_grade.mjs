// _turinirework_grade.mjs - grade of the game's ground along the road (10 m windows) and its steepest stretches.
// [TURINI_ROAD_FILE=abs] TURINIGRADE=0.3 node [--import ./tools/scratch/turini/rework/register.mjs] tools/scratch/_turinirework_grade.mjs [tag]
import * as L from '../../src/lab.ts';
import { writeFileSync } from 'node:fs';
L.setLevel('turini'); const sub = L.LEVEL.subtrack, fin = L.LEVEL.stage.finish, W = 10, STEP = 5;
const f = (d) => { const p = L.onTrack(sub, d, 0, {}); return L.LEVEL.climb(d, p.x, p.y, 0); };
const s = []; for (let d = 5; d + W < fin; d += STEP) s.push({ d, g: (f(d + W) - f(d)) / W * 100 });
const ab = s.map((x) => Math.abs(x.g)).sort((a, b) => a - b), q = (p) => ab[Math.floor(p * (ab.length - 1))];
const over = (t) => s.filter((x) => x.g > t).length * STEP;
console.log(process.argv[2] || 'grade', 'dial', process.env.TURINIGRADE || '1(off)', 'finish', fin.toFixed(0), 'rise', (f(fin) - f(0)).toFixed(0), 'mean %', ((f(fin) - f(0)) / fin * 100).toFixed(1), '| median', q(.5).toFixed(1), 'p90', q(.9).toFixed(1), 'p99', q(.99).toFixed(1), 'max', q(1).toFixed(1), '| m over 6%', over(6), '8%', over(8), '10%', over(10), '15%', over(15), '20%', over(20));
// steepest stretches over a threshold, merged
const thr = +(process.env.THR || 0.7) * q(1); const out = []; let cur = null;
for (const x of s) if (x.g > thr) { if (cur && x.d <= cur.end + STEP) { cur.end = x.d + W; cur.gs.push(x.g); } else { cur = { start: x.d, end: x.d + W, gs: [x.g] }; out.push(cur); } }
const top = out.map((c) => ({ from: Math.round(c.start), to: Math.round(c.end), max: +Math.max(...c.gs).toFixed(1), mean: +(c.gs.reduce((a, b) => a + b) / c.gs.length).toFixed(1) })).sort((a, b) => b.max - a.max).slice(0, 8);
console.log(JSON.stringify(top));
writeFileSync(`tools/scratch/turini/rework/out/grade-${process.argv[2] || 'x'}.json`, JSON.stringify({ series: s.filter((_, i) => i % 4 === 0), top }));

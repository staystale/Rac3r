// _turinirework_lay.mjs <name> <a> <b> <bends e.g. R131,L185,R126,L118> [iters]
import { fitted, dists } from './_turinirework_geo.mjs';
import { anneal, cost, chain } from './turini/rework/lay.mjs';
import { writeFileSync } from 'node:fs';
const [name, a, b, bs, iters] = [process.argv[2], +process.argv[3], +process.argv[4], process.argv[5], +(process.argv[6] || 30000)];
const road = fitted.road, d = dists(road);
const idx = (m) => { let k = 0; while (d[k] < m) k++; return k; };
const pose = (m) => { const i = idx(m), n = road[Math.min(road.length - 1, i + 2)], p = road[Math.max(0, i - 2)]; return { x: road[i][0], y: road[i][1], h: Math.atan2(n[1] - p[1], n[0] - p[0]) }; };
const A = pose(a), B = pose(b);
const bends = bs.split(',').map((t) => ({ dir: t[0] === 'R' ? 1 : -1, deg: +t.slice(1) }));
const old = []; for (let m = a; m <= b; m += 4) old.push(road[idx(m)]);
const xs = old.map((p) => p[0]), ys = old.map((p) => p[1]), pad = 220;
const fixed = []; for (let m = 0; m <= d.at(-1); m += 6) { if (m >= a && m <= b) continue; const p0 = road[idx(m)], p = [p0[0], p0[1], m < a ? (m > a - 60 ? 1 : 0) : (m < b + 60 ? 2 : 0)]; if (p[0] > Math.min(...xs) - pad && p[0] < Math.max(...xs) + pad && p[1] > Math.min(...ys) - pad && p[1] < Math.max(...ys) + pad) fixed.push(p); }
const NOFIXTAG = 0; const ctx = { G: +(process.env.LAYG || 22), Gfix: 14, along: 50, Rmin: 11, Rmax: 40, aMin: 60, aMax: 230, wFid: 3, wLen: 1, wPrior: 0.5, old, fixed, target: (b - a) * 1.1, sMax: +(process.env.SMAX || 0) || undefined };
const init = process.env.INIT ? JSON.parse(process.env.INIT) : null;
let best = null;
for (let seed = 1; seed <= +(process.env.SEEDS || 6); seed++) { const r = anneal(A, B, bends, ctx, (seed + +(process.env.SEEDOFF || 0)) * 7919, iters, init, +(process.env.TSCALE || 1)); console.error('seed', seed, 'k', r.c.k.toFixed(0), 'cross', r.c.cross, 'minGap', r.c.minGap.toFixed(1), 'pos', r.c.posErr.toFixed(2), 'h', r.c.hErr.toFixed(1), 'len', r.c.len.toFixed(0), 'fid', r.c.fid.toFixed(1)); if (!best || r.c.k < best.c.k) best = r; }
console.log(name, JSON.stringify({ a, b, bends: bs, p: best.p, cross: best.c.cross, minGap: +best.c.minGap.toFixed(1), len: +best.c.len.toFixed(0), oldLen: b - a, pos: +best.c.posErr.toFixed(2), h: +best.c.hErr.toFixed(1) }));
writeFileSync(`tools/scratch/turini/rework/lay-${name}.json`, JSON.stringify({ a, b, A, B, bends, p: best.p, pts: best.c.pts }));

// _turinirework_split.mjs - split-point candidates: straight, no other leg near, near equal shares.
// node tools/scratch/_turinirework_split.mjs [road-new|old] [parts=2,3]
import { fitted, dists, nearLeg } from './_turinirework_geo.mjs';
import { readFileSync } from 'node:fs';
const which = process.argv[2] || 'road-new';
const road = which === 'old' ? fitted.road : JSON.parse(readFileSync('tools/scratch/turini/rework/road-new.json', 'utf8')).road;
const rises = which === 'old' ? fitted.rises : JSON.parse(readFileSync('tools/scratch/turini/rework/road-new.json', 'utf8')).rises;
const d = dists(road), L = d.at(-1), { gap } = nearLeg(road, 60);
const hd = (i) => { const n = road[Math.min(road.length - 1, i + 1)], p = road[Math.max(0, i - 1)]; return Math.atan2(n[1] - p[1], n[0] - p[0]); };
const W = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const idx = (m) => { let k = 0; while (k < d.length - 1 && d[k] < m) k++; return k; };
function straightness(m, span = 30) { let worst = 0; const h0 = hd(idx(m)); for (let s = -span; s <= span; s += 10) worst = Math.max(worst, Math.abs(W(hd(idx(Math.min(L, Math.max(0, m + s)))) - h0))); return worst * 57.3; }
export function candidates(target, win = 260) { const out = []; for (let m = Math.max(100, target - win); m <= Math.min(L - 100, target + win); m += 5) { const g = Math.min(...[-40, -20, 0, 20, 40].map((s) => gap[idx(m + s)])); out.push({ m, bend: straightness(m), gap: g }); } return out; }
console.log(which, 'length', L.toFixed(0), 'rise', (rises.at(-1) - rises[0]).toFixed(0));
for (const parts of (process.argv[3] || '2,3').split(',').map(Number)) {
  const cuts = []; for (let k = 1; k < parts; k++) { const t = L * k / parts; const cs = candidates(t).filter((x) => x.gap > +(process.env.GAPMIN || 30)).sort((a, b) => a.bend - b.bend || Math.abs(a.m - t) - Math.abs(b.m - t)); console.log('  cut', k, 'of', parts, 'best 4:', cs.slice(0, 4).map((c) => c.m + ' (' + c.bend.toFixed(0) + ' deg/60m, gap ' + c.gap.toFixed(0) + ')').join('; ')); cuts.push(cs[0]); }
  const pos = [0, ...cuts.map((c) => c.m), L]; console.log(parts, 'stages: cuts', cuts.map((c) => `${c.m} (bend ${c.bend.toFixed(0)} deg/100m, nearest other leg ${c.gap.toFixed(0)} m)`).join(' | '), '=> lengths', pos.slice(1).map((m, i) => (m - pos[i]).toFixed(0)).join(' / '), 'rise each', pos.slice(1).map((m, i) => (rises[idx(m)] - rises[idx(pos[i])]).toFixed(0)).join(' / '));
}

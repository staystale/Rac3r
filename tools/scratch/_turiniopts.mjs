// _turiniopts.mjs - Col de Turini rise profiles, measured offline: the game's (flattenHairpinRise, ZONE 70 / EASE 40), shorter flat zones,
// an even spread, a scaled climb; each with its grade stats and its hairpin leg gap + ground slope (the wall the flattening exists to avoid).
// Scratch only: nothing in src changes (a copy of flattenHairpinRise with its constants as arguments).
import * as K from './turini/climblib.mjs'; import { writeFileSync } from 'node:fs';
const L = K.L; K.loadTurini();
const road = K.fitted.road, raw = K.fitted.rises, dist = K.roadDist, total = dist.at(-1);
const apexes = (() => { const hd = (i) => { const n = road[Math.min(road.length-1,i+1)], p = road[Math.max(0,i-1)]; return Math.atan2(n[1]-p[1], n[0]-p[0]); }; const out = []; let lo = 0, hi = 0;
  for (let i = 0; i < road.length; i++) { while (dist[i]-dist[lo] > 20) lo++; while (hi < road.length-1 && dist[hi]-dist[i] < 20) hi++; const t = Math.abs(Math.atan2(Math.sin(hd(hi)-hd(lo)), Math.cos(hd(hi)-hd(lo)))); if (t >= 1.75 && (!out.length || dist[i]-out.at(-1) > 40)) out.push(dist[i]); } return out; })();
function keepFn(ZONE, EASE) { return (spot) => { let share = 1; for (const a of apexes) { const off = Math.abs(spot-a); const s = off <= ZONE ? 0 : off >= ZONE+EASE ? 1 : Math.pow((off-ZONE)/EASE, 2) * (3-2*(off-ZONE)/EASE); share = Math.min(share, s); } return share; }; }
function profile({ ZONE, EASE, even = false, scale = 1 }) {
  const keep = keepFn(ZONE, EASE), kept = [0];
  for (let i = 1; i < road.length; i++) { const k = keep((dist[i]+dist[i-1])/2), ds = dist[i]-dist[i-1]; kept.push(kept[i-1] + (even ? k * ds : (raw[i]-raw[i-1]) * k)); }
  const tot = raw.at(-1) - raw[0], sc = tot / kept.at(-1) * scale;
  return kept.map((v) => raw[0] + v * sc);
}
const at = (r, d) => { let lo = 0, hi = dist.length-1; while (hi-lo > 1) { const m = (lo+hi) >> 1; if (dist[m] <= d) lo = m; else hi = m; } return r[lo] + (r[hi]-r[lo]) * (d-dist[lo]) / ((dist[hi]-dist[lo]) || 1); };
function stats(r) { const g = []; for (let d = 0; d + 10 <= total; d += 5) g.push((at(r, d+10)-at(r, d)) / 10 * 100); const a = g.map(Math.abs).sort((x,y)=>x-y), q = (f) => a[Math.floor(f*(a.length-1))]; const over = (t) => g.filter((x) => x > t).length * 5;
  return { med: +q(.5).toFixed(1), p90: +q(.9).toFixed(1), p99: +q(.99).toFixed(1), max: +q(1).toFixed(1), m10: over(10), m15: over(15), m20: over(20), m25: over(25), upMean: +(g.filter((x)=>x>0).reduce((s,x)=>s+x,0)/g.filter((x)=>x>0).length).toFixed(1) }; }
function legGap(r) { let mx = 0, where = 0; for (let i = 0; i < road.length; i++) for (let j = i+1; j < road.length; j++) { if (dist[j]-dist[i] < 40) continue; if (Math.hypot(road[i][0]-road[j][0], road[i][1]-road[j][1]) < 12) { const d = Math.abs(r[i]-r[j]); if (d > mx) { mx = d; where = dist[i]; } } } return { gapM: +mx.toFixed(1), at: Math.round(where) }; }
function groundSlope(r) { K.useRises(r); let mx = 0, atD = 0; const all = [];
  for (const a of apexes) { const p = L.onTrack(L.LEVEL.subtrack, a, 0, {}); for (let dx = -16; dx <= 16; dx += 2) for (let dy = -16; dy <= 16; dy += 2) { const x = p.x+dx, y = p.y+dy; const h = (xx, yy) => { const q = L.querySubtrack(L.LEVEL.subtrack, xx, yy); const d = q.trackDist; return L.LEVEL.climb(d, xx, yy, q.dist - L.LEVEL.subtrack.width/2); };
    const s = Math.hypot((h(x+1,y)-h(x-1,y))/2, (h(x,y+1)-h(x,y-1))/2); all.push(s); if (s > mx) { mx = s; atD = a; } } }
  all.sort((a,b)=>a-b); return { maxSlopePct: +(mx*100).toFixed(0), p99: +(all[Math.floor(.99*all.length)]*100).toFixed(0), at: Math.round(atD) }; }
const cfgs = { 'raw (no flattening)': { r: raw }, 'GAME  zone70/ease40': { r: K.flatRises }, 'zone45/ease30': { r: profile({ ZONE: 45, EASE: 30 }) }, 'zone30/ease30': { r: profile({ ZONE: 30, EASE: 30 }) }, 'zone25/ease20': { r: profile({ ZONE: 25, EASE: 20 }) },
  'GAME zones, even spread': { r: profile({ ZONE: 70, EASE: 40, even: true }) }, 'zone45/30, even spread': { r: profile({ ZONE: 45, EASE: 30, even: true }) }, 'zone30/30, even spread': { r: profile({ ZONE: 30, EASE: 30, even: true }) },
  'GAME zones, climb x0.6': { r: profile({ ZONE: 70, EASE: 40, scale: 0.6 }) }, 'zone45/30, climb x0.75': { r: profile({ ZONE: 45, EASE: 30, scale: 0.75 }) }, 'zone45/30 even, x0.75': { r: profile({ ZONE: 45, EASE: 30, even: true, scale: 0.75 }) } };
const out = {};
console.log('hairpin apexes', apexes.length);
for (const [name, c] of Object.entries(cfgs)) { const row = { ...stats(c.r), leg: legGap(c.r), ground: groundSlope(c.r), totalRise: +(c.r.at(-1)-c.r[0]).toFixed(0) }; out[name] = row; console.log(name.padEnd(26), JSON.stringify(row)); }
K.useRises('game'); writeFileSync('tools/scratch/turini/opts.json', JSON.stringify(out, null, 1));

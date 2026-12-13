// _turiniprofile.mjs - the same climb test over a CANDIDATE rise profile (a proposal measured, no game code changed).
// PROFILE=game|even70|even45|even45x75|raw node tools/scratch/_turiniprofile.mjs  (-> tools/scratch/turini/prof-<PROFILE>.json)
import * as K from './turini/climblib.mjs'; import { writeFileSync } from 'node:fs';
K.loadTurini();
const road = K.fitted.road, raw = K.fitted.rises, dist = K.roadDist;
const apexes = (() => { const hd = (i) => { const n = road[Math.min(road.length-1,i+1)], p = road[Math.max(0,i-1)]; return Math.atan2(n[1]-p[1], n[0]-p[0]); }; const out = []; let lo = 0, hi = 0;
  for (let i = 0; i < road.length; i++) { while (dist[i]-dist[lo] > 20) lo++; while (hi < road.length-1 && dist[hi]-dist[i] < 20) hi++; const t = Math.abs(Math.atan2(Math.sin(hd(hi)-hd(lo)), Math.cos(hd(hi)-hd(lo)))); if (t >= 1.75 && (!out.length || dist[i]-out.at(-1) > 40)) out.push(dist[i]); } return out; })();
const keepFn = (ZONE, EASE) => (spot) => { let share = 1; for (const a of apexes) { const off = Math.abs(spot-a); const s = off <= ZONE ? 0 : off >= ZONE+EASE ? 1 : Math.pow((off-ZONE)/EASE, 2) * (3-2*(off-ZONE)/EASE); share = Math.min(share, s); } return share; };
function profile({ ZONE, EASE, even = false, scale = 1 }) { const keep = keepFn(ZONE, EASE), kept = [0];
  for (let i = 1; i < road.length; i++) { const k = keep((dist[i]+dist[i-1])/2), ds = dist[i]-dist[i-1]; kept.push(kept[i-1] + (even ? k * ds : (raw[i]-raw[i-1]) * k)); }
  const tot = raw.at(-1) - raw[0], sc = tot / kept.at(-1) * scale; return kept.map((v) => raw[0] + v * sc); }
const P = process.env.PROFILE || 'game';
const rises = { game: 'game', raw, even70: profile({ ZONE: 70, EASE: 40, even: true }), even45: profile({ ZONE: 45, EASE: 30, even: true }), even45x75: profile({ ZONE: 45, EASE: 30, even: true, scale: 0.75 }) }[P];
K.useRises(rises);
const STRETCHES = [[710, 880], [4120, 4190], [430, 585], [5505, 5600], [3565, 3715], [5740, 5900], [1800, 1935]];
const CARS = [['wrz-awd', null, '4WD WRZ'], ['wrz-awd', 'studded', '4WD WRZ studded'], ['delta-integrale', null, '4WD Delta'], ['rally-4x4', null, '4WD Quattro S1'], ['escourt-rs2000', null, 'RWD Escourt'], ['kit-2l', null, 'FWD Maxxi']];
const SURFS = [['winter', 2.5], ['lvl:0.5', 3.5], ['lvl:0.25', 4.5], ['packed', 2.5], ['dry', 6]];
const grade = (a, b) => ((K.rise(b) - K.rise(a)) / (b - a) * 100), rows = [];
for (const [surf, aLat] of SURFS) for (const [carId, tyre, label] of CARS) for (const [a, b] of STRETCHES) for (const v0 of [0, 40 / 3.6]) {
  K.setWeather(surf); const r = K.climb({ carId, tyre, from: a, to: b, v0, aLat, maxS: 45 }); r.surfaceSet = surf; r.stretch = `${a}-${b}`; r.meanGrade = +grade(a, b).toFixed(1); r.label = label; delete r.prof; rows.push(r); }
writeFileSync(`tools/scratch/turini/prof-${P}.json`, JSON.stringify(rows));
console.log(P, 'done', rows.length);

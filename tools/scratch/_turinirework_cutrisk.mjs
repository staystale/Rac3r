// _turinirework_cutrisk.mjs - the track-cut rule (game/order.ts: off the road = centre > 3.5 + 1 m from the nearest centre line;
// the gain on rejoining = progress jump - metres driven; +1 s per 5 m, at least 2 s, from 15 m gained) applied to leg pairs:
// a car that crosses from leg i to leg j (centre gap g) gains about |d_i - d_j| - g. Per section: pairs with gap < GAPMAX.
import { fitted, dists, nearLeg, sections } from './_turinirework_geo.mjs';
import { readFileSync } from 'node:fs';
const neu = JSON.parse(readFileSync('tools/scratch/turini/rework/road-new.json', 'utf8')).road;
function risk(road, GAPMAX) {
  const d = dists(road), n = road.length, out = [], sec = sections(road, 22, 40, 40);
  for (const s of sec) { let pairs = 0, pen = [], minG = 1e9, walk = 0;
    for (let i = 0; i < n; i += 2) { if (d[i] < s.from - 30 || d[i] > s.to + 30) continue; for (let j = i; j < n; j += 2) { if (d[j] - d[i] < 40) continue; if (d[j] > s.to + 60) break;
      const g = Math.hypot(road[i][0] - road[j][0], road[i][1] - road[j][1]); minG = Math.min(minG, g); if (g < GAPMAX) { const gain = d[j] - d[i] - g; if (gain >= 15) { pairs++; pen.push(Math.max(2, Math.round(gain / 5))); if (g < 9) walk++; } } } }
    pen.sort((a, b) => a - b); out.push({ from: Math.round(s.from), to: Math.round(s.to), minGap: +minG.toFixed(1), crossPairs: pairs, freeSkipPairs: walk, penMedian: pen.length ? pen[pen.length >> 1] : 0, penMax: pen.length ? pen.at(-1) : 0 }); }
  return out;
}
for (const [name, r] of [['OLD', fitted.road], ['NEW', neu]]) { console.log(name, 'pairs of road points on different legs (>=40 m of road apart) under 16 m centre to centre; pen = seconds if crossed'); console.table(risk(r, 16)); }

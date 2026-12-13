import { fitted, dists } from './_turinirework_geo.mjs';
import { readFileSync } from 'node:fs';
const lay = JSON.parse(readFileSync(process.argv[2], 'utf8')), road = fitted.road, d = dists(road), cd = dists(lay.pts);
for (let i = 0; i < lay.pts.length; i++) { const p = lay.pts[i]; for (let j = 0; j < road.length; j += 2) { if (d[j] >= lay.a && d[j] <= lay.b) continue; const g = Math.hypot(p[0] - road[j][0], p[1] - road[j][1]); if (g < 12 && cd[i] > 30 && cd.at(-1) - cd[i] > 30) console.log('chain arc', cd[i].toFixed(0), 'of', cd.at(-1).toFixed(0), 'vs old road m', d[j].toFixed(0), 'gap', g.toFixed(1)); } }

import { fitted, dists } from './_turinirework_geo.mjs';
import { readFileSync } from 'node:fs';
const neu = JSON.parse(readFileSync('tools/scratch/turini/rework/road-new.json', 'utf8')).road, old = fitted.road, d = dists(old);
const bins = {}; for (let i = 0; i < old.length; i += 2) { let md = 1e18; for (const q of neu) { const dd = (q[0] - old[i][0]) ** 2 + (q[1] - old[i][1]) ** 2; if (dd < md) md = dd; } md = Math.sqrt(md); const b = Math.floor(d[i] / 250) * 250; (bins[b] = bins[b] || []).push(md); }
for (const [b, a] of Object.entries(bins)) console.log(b, 'mean', (a.reduce((x, y) => x + y) / a.length).toFixed(1), 'max', Math.max(...a).toFixed(1));

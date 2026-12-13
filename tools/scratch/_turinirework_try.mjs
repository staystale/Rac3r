import { fitted, dists, sections } from './_turinirework_geo.mjs';
import { relax } from './turini/rework/relax.mjs';
import { picture } from './turini/rework/pics.mjs';
const G = +(process.argv[2] || 22);
const t0 = Date.now(); const out = relax(fitted.road, { G });
const d1 = dists(out); console.log('ms', Date.now() - t0, 'length', d1[d1.length - 1].toFixed(0), 'was', dists(fitted.road).at(-1).toFixed(0));
for (const x of sections(out, G - 1, 40, 40)) console.log(x.from.toFixed(0), x.to.toFixed(0), x.min.toFixed(1));
picture(`tools/scratch/turini/rework/try-G${G}.png`, [out], { w: 900, h: 1300, limit: G, labelEvery: 500 });

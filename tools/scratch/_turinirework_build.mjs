// _turinirework_build.mjs - assemble the proposed Turini road: node tools/scratch/_turinirework_build.mjs [G=22]
// writes tools/scratch/turini/rework/road-new.mjs (TURINI_ROAD/TURINI_RISE) and road-new.json (fitted 1 m, for the pictures)
import { fitted, dists, sections } from './_turinirework_geo.mjs';
import { splice, resampleRoad, write } from './turini/rework/assemble.mjs';
import { relax } from './turini/rework/relax.mjs';
import { fitClimbRoad } from '../../src/world/levels/climbcurves.ts';
import { writeFileSync } from 'node:fs';
const G = +(process.argv[2] || 22), R = 'tools/scratch/turini/rework/';
const sp = splice([R + 'lay-s1.json', R + 'lay-s3.json']); console.log('spliced', JSON.stringify(sp.notes));
const rel = relax(sp.road, { G, ALONG: 60, iters: 500, hold: 80 });
const two = resampleRoad(rel, sp.rises, 2);
write(R + 'road-new.mjs', two.pts, two.vals);
const fit = fitClimbRoad(two.pts, two.vals);
const d = dists(fit.road); console.log('new length', d.at(-1).toFixed(0), 'was', dists(fitted.road).at(-1).toFixed(0), 'points2m', two.pts.length, 'fit maxShift', fit.maxShiftM.toFixed(2));
writeFileSync(R + 'road-new.json', JSON.stringify({ road: fit.road.map((p) => [+p[0].toFixed(2), +p[1].toFixed(2)]), rises: fit.rises.map((v) => +v.toFixed(2)) }));
for (const x of sections(fit.road, G - 0.01, 60, 40)) console.log('still close', x.from.toFixed(0), x.to.toFixed(0), x.min.toFixed(1));

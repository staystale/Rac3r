import { dists } from './_turinirework_geo.mjs';
import { Canvas, view, bboxOf } from './turini/rework/draw.mjs';
import { drawRoad } from './turini/rework/pics.mjs';
import { readFileSync } from 'node:fs';
const R = 'tools/scratch/turini/rework/', neu = JSON.parse(readFileSync(R + 'road-new.json', 'utf8')).road, d = dists(neu);
const cv = new Canvas(900, 1300), vw = view(bboxOf(neu, 40), 900, 1300, 30);
drawRoad(cv, vw, neu, { limit: 0, labelEvery: 500, fs: 2, tick: 2 });
const at = (m) => vw.map(neu[d.findIndex((v) => v >= m)]);
for (const [m, c, t] of [[2997, [220, 40, 40], 'SPLIT 2997 (2 STAGES)'], [1910, [40, 120, 220], '1910'], [4235, [40, 120, 220], '4235']]) { const [x, y] = at(m); cv.ring(x, y, 9, 3, c); cv.text(t, x + 14, y - 4, 3, c); }
cv.text('2 STAGES: 0-2997 / 2997-6044   3 STAGES: 0-1910 / 1910-4235 / 4235-6044', 10, 1280, 2, [30, 30, 30]);
cv.save(R + 'split-points.png');

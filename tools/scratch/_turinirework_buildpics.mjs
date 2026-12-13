// _turinirework_buildpics.mjs - before/after overview and per-section close-ups of the BUILT road (tools/scratch/turini/build/)
import { fitted, dists, sections } from './_turinirework_geo.mjs';
import { Canvas, view, bboxOf } from './turini/rework/draw.mjs';
import { drawRoad, legend } from './turini/rework/pics.mjs';
import { fitClimbRoad } from '../../src/world/levels/climbcurves.ts';
import { TURINI_REWORK_ROAD, TURINI_REWORK_RISE } from '../../src/world/levels/venues/turini-rework.ts';
const R = 'tools/scratch/turini/build/', neu = fitClimbRoad(TURINI_REWORK_ROAD, TURINI_REWORK_RISE).road, old = fitted.road;
const dO = dists(old), dN = dists(neu), LIM = 22;
// 1. overview side by side, same scale
const all = [...old, ...neu], bb = bboxOf(all, 40), W = 1500, H = 1300;
{ const cv = new Canvas(W, H), half = W / 2;
  const vw = view(bb, half, H, 30), shift = (f) => (p) => { const q = vw.map(p); return [q[0] + f, q[1]]; };
  drawRoad(cv, { s: vw.s, map: shift(0) }, old, { limit: LIM, labelEvery: 500, fs: 2, tick: 2 });
  drawRoad(cv, { s: vw.s, map: shift(half) }, neu, { limit: LIM, labelEvery: 500, fs: 2, tick: 2 });
  cv.rect(half - 1, 0, 2, H, [150, 150, 150]); cv.text('BEFORE', 20, H - 40, 4, [20, 20, 20]); cv.text('AFTER', half + 20, H - 40, 4, [20, 20, 20]);
  cv.rect(10, 10, 14, 8, [215, 60, 50]); cv.text('LEGS UNDER ' + LIM + ' M APART', 30, 11, 2, [30, 30, 30]);
  cv.save(R + 'overview-before-after.png'); }
// 2. overlay: old light red, new blue
{ const cv = new Canvas(900, 1300), vw = view(bb, 900, 1300, 30);
  const o = old.map(vw.map), n = neu.map(vw.map); cv.line(o, Math.max(1.5, 7 * vw.s), [235, 170, 160]); cv.line(n, Math.max(1.2, 6 * vw.s), [40, 70, 120]);
  cv.rect(10, 10, 14, 8, [235, 170, 160]); cv.text('BEFORE', 30, 11, 2, [30, 30, 30]); cv.rect(10, 24, 14, 8, [40, 70, 120]); cv.text('AFTER', 30, 25, 2, [30, 30, 30]); cv.save(R + 'overview-overlay.png'); }
// 3. close-ups per section (old clusters, minAlong 40)
const secs = sections(old, LIM, 40, 40); const idx = (d, m) => { let k = 0; while (k < d.length - 1 && d[k] < m) k++; return k; };
secs.forEach((s, n) => {
  const a = Math.max(0, s.from - 60), b = Math.min(dO.at(-1), s.to + 60), seg = old.slice(idx(dO, a), idx(dO, b));
  // new road points within 40 m of the old section's bbox, plus the matching stretch
  const ob = bboxOf(seg, 0); const near = neu.filter((p) => p[0] > ob.x0 - 70 && p[0] < ob.x1 + 70 && p[1] > ob.y0 - 70 && p[1] < ob.y1 + 70);
  const bbx = bboxOf([...seg, ...near], 25), w = 760, h = 900, cv = new Canvas(w * 2 + 6, h), cvA = new Canvas(w, h), cvB = new Canvas(w, h), vw = view(bbx, w, h, 20);
  const sh = (f) => (p) => { const q = vw.map(p); return [q[0] + f, q[1]]; };
  const fit = (r, d) => r.filter((p) => p[0] > bbx.x0 && p[0] < bbx.x1 && p[1] > bbx.y0 && p[1] < bbx.y1);
  drawRoad(cvA, { s: vw.s, map: sh(0) }, old, { limit: LIM, labelEvery: 100, fs: 2, tick: 2.5, every: 100 });
  drawRoad(cvB, { s: vw.s, map: sh(0) }, neu, { limit: LIM, labelEvery: 100, fs: 2, tick: 2.5, every: 100 });
  cv.blit(cvA, 0, 0); cv.blit(cvB, w + 6, 0); cv.rect(w, 0, 6, h, [150, 150, 150]); cv.text('BEFORE S' + (n + 1), 14, h - 34, 4, [20, 20, 20]); cv.text('AFTER S' + (n + 1), w + 20, h - 34, 4, [20, 20, 20]);
  cv.text(Math.round(150 / vw.s) + ' M', w - 100, h - 34, 2, [30, 30, 30]); cv.rect(w - 100 - 0, h - 20, 100 * 0 + 150 * vw.s * 0 + 40, 0, [0, 0, 0]);
  cv.save(R + `closeup-s${n + 1}-${Math.round(s.from)}-${Math.round(s.to)}.png`);
});
console.log('sections', secs.length);

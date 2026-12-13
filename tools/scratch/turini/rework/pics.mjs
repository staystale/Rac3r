// pics.mjs - road pictures: overview and close-ups, close-leg zones marked red.
import { Canvas, view, bboxOf } from './draw.mjs';
import { dists, nearLeg } from '../../_turinirework_geo.mjs';
const ROAD_W = 7, VERGE = 2.5;
export function drawRoad(cv, vw, road, o = {}) {
  const d = dists(road), { gap } = nearLeg(road, 30), pts = road.map(vw.map);
  const lim = o.limit || 22; // centre gap below which a leg counts as close (red)
  const wpx = Math.max(1.2, ROAD_W * vw.s), vpx = Math.max(wpx + 1, (ROAD_W + 2 * VERGE) * vw.s);
  const col = o.col || [60, 90, 130];
  if (o.verge !== false) cv.line(pts, vpx, [215, 225, 215]);
  // road in segments coloured by close-leg state
  let run = [pts[0]], bad = gap[0] < lim;
  const flush = () => { if (run.length > 1) cv.line(run, wpx, bad ? [215, 60, 50] : col); };
  for (let i = 1; i < pts.length; i++) { const b = gap[i] < lim; if (b !== bad) { run.push(pts[i]); flush(); run = [pts[i]]; bad = b; } else run.push(pts[i]); }
  flush();
  cv.line(pts, Math.max(0.6, wpx * 0.12), [255, 255, 255], 0.8);
  // ticks every 100 m (labels every 500 on overview, every 100 on close-ups)
  const every = o.labelEvery || 100;
  for (let m = 0; m <= d[d.length - 1]; m += (o.every || 100)) { let k = 0; while (k < d.length - 1 && d[k] < m) k++; const [x, y] = pts[k]; cv.dot(x, y, o.tick || 2.5, [20, 20, 20]); if (m % (o.every||100) === 0) cv.text(m, x + 4, y - 3, o.fs || 2, [20, 20, 20]); }
  const [sx, sy] = pts[0]; cv.dot(sx, sy, 5, [0, 150, 60]); const [ex, ey] = pts[pts.length - 1]; cv.dot(ex, ey, 5, [200, 0, 160]);
}
export function legend(cv, lines) { let y = 8; for (const [c, t] of lines) { cv.rect(8, y, 14, 8, c); cv.text(t, 28, y + 1, 2, [30, 30, 30]); y += 14; } }
export function picture(path, roads, { w = 1200, h = 1200, bbox, title, limit, labelEvery, fs, tick, extra, every } = {}) {
  const cv = new Canvas(w, h), all = roads.flat(), bb = bbox || bboxOf(all, 40), vw = view(bb, w, h, 30);
  for (const [i, r] of roads.entries()) drawRoad(cv, vw, r, { limit, labelEvery, fs, tick, every, col: i ? [120, 140, 170] : [40, 70, 120], verge: i === 0 });
  if (extra) extra(cv, vw);
  legend(cv, [[[40, 70, 120], title || 'road'], [[215, 60, 50], 'legs under ' + (limit || 22) + ' m apart']]);
  cv.text(Math.round(w / vw.s * 0.15) + ' m', w - 100, h - 16, 2, [30, 30, 30]);
  cv.save(path); return { vw, bb };
}

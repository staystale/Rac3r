// cq-mugrails.mjs - the guard rails Mugello's map does not carry: OSM draws the circuit but none
// of its Armco, so a rail is laid along each side of the lap at OFF_M from the centreline (a
// stand-in, not a trace), left out where it would stand by another stretch of road or the pit
// lane. Writes the rails into tools/venues/mugello.json's "extra" as barrier=guard_rail ways.
// node tools/scratch/cq-mugrails.mjs
import fs from 'node:fs';
import { MUGELLO_VENUE as D } from '../../src/world/levels/venues/mugello.ts';
const ORIGIN = [43.9970, 11.3707], OFF_M = 15, KEEP_M = 12, STEP_M = 8;
const mLat = 111320, mLon = 111320 * Math.cos(ORIGIN[0] * Math.PI / 180);
const line = [];
for (const [name, dir] of D.layouts.gp) {
  const pts = D.pieces.find((p) => p.name === name).pts;
  for (const p of dir > 0 ? pts : pts.slice().reverse()) if (!line.length || Math.hypot(p[0] - line.at(-1)[0], p[1] - line.at(-1)[1]) > 0.5) line.push(p);
}
// resample every STEP_M
const re = [line[0]]; let carry = 0;
for (let i = 1; i < line.length; i++) {
  const [ax, ay] = line[i - 1], [bx, by] = line[i], len = Math.hypot(bx - ax, by - ay);
  for (let t = STEP_M - carry; t <= len; t += STEP_M) { re.push([ax + (bx - ax) * t / len, ay + (by - ay) * t / len]); carry = len - t; }
  if (!re.length) continue;
}
const n = re.length;
const normal = (i) => { const a = re[Math.max(0, i - 1)], b = re[Math.min(n - 1, i + 1)]; const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l]; };
const dseg = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy || 1; const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l2)); return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy); };
const pit = D.pitLanes[0].pts;
const keepPoint = (p, i) => {
  for (let j = 0; j < n; j++) { const gap = Math.min(Math.abs(j - i), n - Math.abs(j - i)) * STEP_M; if (gap > 60 && Math.hypot(p[0] - re[j][0], p[1] - re[j][1]) < OFF_M - KEEP_M + 7 + 4) return false; }
  for (let j = 1; j < pit.length; j++) if (dseg(p, pit[j - 1], pit[j]) < 12) return false;
  return true;
};
const extra = [];
for (const side of [1, -1]) {
  let run = [];
  const flush = () => { if (run.length > 4) extra.push(run); run = []; };
  for (let i = 0; i < n; i++) {
    const [nx, ny] = normal(i), p = [re[i][0] + nx * OFF_M * side, re[i][1] + ny * OFF_M * side];
    if (keepPoint(p, i)) run.push(p); else flush();
  }
  flush();
}
const toLL = ([x, y]) => [+(ORIGIN[0] - y / mLat).toFixed(7), +(ORIGIN[1] + x / mLon).toFixed(7)];
const cfg = JSON.parse(fs.readFileSync('tools/venues/mugello.json', 'utf8'));
cfg.extra = extra.map((r) => ({ source: 'laid beside the lap (the map carries no rails)', tags: { barrier: 'guard_rail' }, pts: r.map(toLL) }));
fs.writeFileSync('tools/venues/mugello.json', JSON.stringify(cfg, null, 2) + '\n');
console.log('rails', extra.length, 'points', extra.reduce((a, r) => a + r.length, 0), 'metres', (extra.reduce((a, r) => a + r.length, 0) * STEP_M).toFixed(0));

// ds-mugtraps.mjs - Mugello's gravel traps and the guard rails behind them. OSM has neither, so
// both are laid here from the lap and written into tools/venues/mugello.json's "extra" (traps as
// closed natural=shingle ways, which tools/osmvenue.mjs reads as traps; rails as barrier=guard_rail
// ways). A trap lies on the OUTSIDE of each real gravel-trap corner, from the road's edge out to a
// depth that ramps up and down along the corner; the rail runs RAIL_BACK_M behind the trap's outer
// edge (or 15 m out where there is no trap: the old stand-in). Replaces cq-mugrails.mjs.
//   node tools/scratch/ds-mugtraps.mjs          (then: node tools/osmvenue.mjs tools/venues/mugello.json)
import fs from 'node:fs';
import { MUGELLO_VENUE as D } from '../../src/world/levels/venues/mugello.ts';
const ORIGIN = [43.9970, 11.3707];
const mLat = 111320, mLon = 111320 * Math.cos(ORIGIN[0] * Math.PI / 180);
const STEP = 4;           // m along the lap between samples (real m)
const IN_M = 15;          // real m from the centre where the gravel starts (the road edge is 13 / 0.4994 = 14 )
const OFF_M = 15;         // the old stand-in rail
const RAIL_BACK_M = 5;    // real m behind a trap's outer edge (the game puts the Armco 2.5 m game behind)
const CLEAR_M = 20;       // a trap stops this far (real m) from another stretch of road
const KEEP_M = 14;        // a rail point nearer another stretch is left out
// each trap: [corner, lap distance from, to (real m), depth (real m), side: 'out' of the turn, or 'L'/'R']
// depths follow the real circuit's traps (wide on the fast corners); Bucine's are estimated
const TRAPS = [
  ['Arrabbiata 1', 10, 215, 50], ['Arrabbiata 2', 270, 440, 50], ['Scarperia', 665, 760, 35],
  ['Palagio', 790, 890, 30], ['Correntaio', 1190, 1440, 28],
  ['Biondetti left', 1525, 1565, 20], ['Biondetti right', 1610, 1665, 20],
  ['Bucine', 2060, 2340, 30], ['San Donato', 3540, 3750, 55], ['Luco', 3830, 3905, 35],
  ['Poggio Secco', 3955, 4065, 40], ['Materassi', 4370, 4450, 32], ['Borgo San Lorenzo', 4485, 4570, 35],
  ['Casanova', 4830, 4910, 30], ['Savelli', 4955, 5095, 30],
];
const line = [];
for (const [name, dir] of D.layouts.gp) {
  const pts = D.pieces.find((p) => p.name === name).pts;
  for (const p of dir > 0 ? pts : pts.slice().reverse()) if (!line.length || Math.hypot(p[0] - line.at(-1)[0], p[1] - line.at(-1)[1]) > 0.5) line.push(p);
}
const re = [line[0]]; let carry = 0;   // carry: m since the last sample
for (let i = 1; i < line.length; i++) {
  const [ax, ay] = line[i - 1], [bx, by] = line[i], len = Math.hypot(bx - ax, by - ay);
  let t = STEP - carry;
  for (; t <= len; t += STEP) re.push([ax + (bx - ax) * t / len, ay + (by - ay) * t / len]);
  carry = len - (t - STEP);
}
const n = re.length;
const normal = (i) => { const a = re[(i - 1 + n) % n], b = re[(i + 1) % n]; const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l]; };
const turnAt = (i, span = 6) => { const h = (j) => { const a = re[(j + n) % n], b = re[(j + 1 + n) % n]; return Math.atan2(b[1] - a[1], b[0] - a[0]); }; let d = h(i + span) - h(i - span); while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; };
const dseg = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy || 1; const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l2)); return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy); };
const pit = D.pitLanes[0].pts;
const apartDist = (p, i, minGap = 60) => { let best = Infinity; for (let j = 0; j < n; j++) { const gap = Math.min(Math.abs(j - i), n - Math.abs(j - i)) * STEP; if (gap > minGap) best = Math.min(best, Math.hypot(p[0] - re[j][0], p[1] - re[j][1])); } for (let j = 1; j < pit.length; j++) best = Math.min(best, dseg(p, pit[j - 1], pit[j])); return best; };
const at = (i, side, off) => { const [nx, ny] = normal(i); return [re[i][0] + nx * off * side, re[i][1] + ny * off * side]; };
// depth[side][i]: the trap's outer edge from the centre (0 = none)
const depth = { 1: new Float32Array(n), '-1': new Float32Array(n) };
const report = [];
for (const [name, from, to, maxD] of TRAPS) {
  const i0 = Math.round(from / STEP), i1 = Math.round(to / STEP), len = i1 - i0;
  let net = 0; for (let i = i0; i <= i1; i++) net += turnAt(i % n, 2);
  const side = net > 0 ? -1 : 1;
  const ramp = Math.min(Math.round(60 / STEP), Math.round(len * 0.35));
  let area = 0, maxUsed = 0;
  for (let i = i0; i <= i1; i++) {
    const k = Math.min(i - i0, i1 - i) / ramp, w = k >= 1 ? 1 : Math.sin(Math.max(k, 0) * Math.PI / 2);
    let d = IN_M + (maxD - 0) * w;
    const ii = ((i % n) + n) % n;
    while (d > IN_M + 1 && apartDist(at(ii, side, d), ii) < CLEAR_M) d -= 2;
    if (d <= IN_M + 1) d = 0;
    depth[side][ii] = Math.max(depth[side][ii], d); area += Math.max(0, d - IN_M) * STEP; maxUsed = Math.max(maxUsed, d - IN_M);
  }
  report.push(`${name.padEnd(18)} ${side > 0 ? 'left ' : 'right'} ${from}-${to} depth ${maxUsed.toFixed(0)} m, ${(area / 1000).toFixed(1)}k m2`);
}
// the traps: one polygon per run of nonzero depth per side
const toLL = ([x, y]) => [+(ORIGIN[0] - y / mLat).toFixed(7), +(ORIGIN[1] + x / mLon).toFixed(7)];
const extra = [];
for (const side of [1, -1]) {
  const d = depth[side]; let i = 0;
  while (i < n && d[i] > 0) i++;     // start at a gap (the lap's start is not inside a trap)
  for (let k = 0; k < n;) {
    const s = (i + k) % n; if (!(d[s] > 0)) { k++; continue; }
    const run = []; while (k < n && d[(i + k) % n] > 0) { run.push((i + k) % n); k++; }
    if (run.length < 3) continue;
    const inner = run.map((j) => at(j, side, IN_M)), outer = run.map((j) => at(j, side, d[j])).reverse();
    const ring = [...inner, ...outer]; ring.push(ring[0]);
    extra.push({ source: 'laid beside the lap (the map carries no gravel traps)', tags: { natural: 'shingle' }, pts: ring.map(toLL) });
  }
}
console.log(report.join('\n')); console.log('trap polygons', extra.length);
// the rails: 15 m out, or RAIL_BACK_M behind a trap's outer edge
const rails = [];
for (const side of [1, -1]) {
  let run = [];
  const flush = () => { if (run.length > 2) rails.push(run); run = []; };
  for (let i = 0; i < n; i += 2) {
    // the trap's depth, eased over its neighbours (a rail never steps)
    let dd = 0; for (let j = -3; j <= 3; j++) dd = Math.max(dd, depth[side][(i + j * 1 + n) % n]);
    const off = dd > 0 ? dd + RAIL_BACK_M : OFF_M, p = at(i, side, off);
    let keep = true; for (let j = 0; j < n && keep; j++) { const gap = Math.min(Math.abs(j - i), n - Math.abs(j - i)) * STEP; if (gap > 60 && Math.hypot(p[0] - re[j][0], p[1] - re[j][1]) < KEEP_M) keep = false; }
    for (let j = 1; j < pit.length && keep; j++) if (dseg(p, pit[j - 1], pit[j]) < 12) keep = false;
    if (keep) run.push(p); else flush();
  }
  flush();
}
for (const r of rails) extra.push({ source: 'laid beside the lap (the map carries no rails)', tags: { barrier: 'guard_rail' }, pts: r.map(toLL) });
console.log('rails', rails.length, 'points', rails.reduce((a, r) => a + r.length, 0), 'metres', rails.reduce((a, r) => a + r.length, 0) * 8);
const cfg = JSON.parse(fs.readFileSync('tools/venues/mugello.json', 'utf8'));
cfg.extra = extra;
fs.writeFileSync('tools/venues/mugello.json', JSON.stringify(cfg, null, 2) + '\n');

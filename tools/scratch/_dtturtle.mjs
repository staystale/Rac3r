// _dtturtle.mjs: a point-symmetric drift loop from a half-lap of segments; prints lap, min separation, radii share
const SEGS = JSON.parse(process.env.SEGS), SCALE = Number(process.env.SCALE ?? 1), STEP = 2;
const half = [];
let x = 0, y = 0, h = 0;
const pts = [];
for (let rep = 0; rep < 2; rep++) for (const [kind, a, b] of SEGS) {
  if (kind === 'S') { const len = a * SCALE; for (let s = 0; s < len; s += STEP) { pts.push([x, y]); x += Math.cos(h) * STEP; y += Math.sin(h) * STEP; } }
  else { const R = a * SCALE, turn = b * Math.PI / 180, arc = Math.abs(turn) * R; for (let s = 0; s < arc; s += STEP) { pts.push([x, y]); const dh = Math.sign(turn) * STEP / R; h += dh; x += Math.cos(h) * STEP; y += Math.sin(h) * STEP; } }
}
console.log('closure', x.toFixed(1), y.toFixed(1), 'heading', (h * 57.3).toFixed(0), 'n', pts.length);
let sep = 1e9, at = '';
for (let i = 0; i < pts.length; i += 3) for (let j = i + 1; j < pts.length; j += 3) { const gap = Math.min(j - i, pts.length - (j - i)) * STEP; if (gap < 160) continue; const d = Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]); if (d < sep) { sep = d; at = (i * STEP) + '/' + (j * STEP); } }
const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
console.log('lap', (pts.length * STEP).toFixed(0), 'sep', sep.toFixed(1), at, 'bbox', Math.min(...xs).toFixed(0), Math.max(...xs).toFixed(0), Math.min(...ys).toFixed(0), Math.max(...ys).toFixed(0));

import { ovalLoop, spotAt } from '../../src/world/levels/venues/grassgeo.ts';
const loop = ovalLoop(36, 52), R = 34;
const pool = (d) => d >= R ? 0 : d < 0.4 * R ? 1 - 0.5 * d / (0.4 * R) : 0.8 * (R - d) / (0.6 * R);
// the region: inside the fence (road + infield): stadium oval radius 52+8.5
const inside = (x, y) => { const cx = Math.max(-36, Math.min(36, x)); return Math.hypot(x - cx, y) <= 58; };
const pts = []; for (let x = -95; x <= 95; x += 4) for (let y = -62; y <= 62; y += 4) if (inside(x, y)) pts.push([x, y]);
const outer = (n, off) => Array.from({ length: n }, (_, i) => { const s = spotAt(loop, 0.02 + i / n); return [s.x + s.outX * off, s.y + s.outY * off]; });
const cands = []; for (let x = -40; x <= 75; x += 5) for (let y = -30; y <= 30; y += 5) { const cx = Math.max(-36, Math.min(36, x)); if (Math.hypot(x - cx, y) <= 52 - 26) cands.push([x, y]); }
function score(lamps) { let dark = 0, minV = 9, sum = 0; for (const [x, y] of pts) { let v = 0; for (const [lx, ly] of lamps) v += pool(Math.hypot(x - lx, y - ly)); minV = Math.min(minV, v); if (v < 0.5) dark++; sum += Math.min(v, 1.5); } return { dark: (100 * dark / pts.length).toFixed(1), minV: minV.toFixed(2), mean: (sum / pts.length).toFixed(2) }; }
for (const nOut of [10, 12, 14]) for (const nIn of [4, 5, 6]) {
  let lamps = outer(nOut, 12.5), chosen = [];
  for (let k = 0; k < nIn; k++) { let best = null, bestDark = 1e9; for (const c of cands) { const sc = score([...lamps, ...chosen, c]); const d = +sc.dark * 100 - +sc.mean; if (d < bestDark) { bestDark = d; best = c; } } chosen.push(best); }
  console.log(nOut, nIn, JSON.stringify(score([...lamps, ...chosen])), JSON.stringify(chosen));
}

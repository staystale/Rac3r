// _moradius.mjs - a level's road by BIN_M bins of the lap: the tightest radius of the subtrack's
// centreline (m) in each bin and whether it is in the tunnel / under a crossing (labels for
// _crawl.mjs). node tools/scratch/_moradius.mjs [level] [binM]
import * as L from '../../src/lab.ts';
const [level = 'moanaco', binArg = '50'] = process.argv.slice(2);
const BIN = +binArg;
L.setLevel(level);
const sub = L.LEVEL.subtrack, total = sub.totalDist, out = [];
for (let bin = 0; bin * BIN < total; bin++) {
  let tight = Infinity;
  for (let d = bin * BIN; d < Math.min(total, (bin + 1) * BIN); d += 2) {
    const a = L.onTrack(sub, d - 6, 0, {}), b = L.onTrack(sub, d, 0, {}), c = L.onTrack(sub, (d + 6) % total, 0, {});
    const ab = Math.hypot(b.x - a.x, b.y - a.y), bc = Math.hypot(c.x - b.x, c.y - b.y), ca = Math.hypot(a.x - c.x, a.y - c.y);
    const area2 = Math.abs((b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x));
    if (area2 > 1e-6) tight = Math.min(tight, ab * bc * ca / (2 * area2));
  }
  out.push(`${bin * BIN}:${tight === Infinity ? 'straight' : tight.toFixed(0)}`);
}
console.log(`${level} lap ${total.toFixed(0)} m, the tightest centreline radius (m) per ${BIN} m:`);
console.log(out.join('  '));

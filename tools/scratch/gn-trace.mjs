// gn-trace.mjs - the lap traced with other options: the traced length and the worst gap from the
// mapped line (game m), to find what keeps the hairpin.   node tools/scratch/gn-trace.mjs
import { traceTrack } from '../../src/world/subtrack.ts';
import { MONTREAL_VENUE as DATA } from '../../src/world/levels/venues/montreal.ts';

const scale = 0.5 * 4361 / 4367.5;
const line = DATA.pieces[0].pts.slice(0, -1);
const mapped = DATA.pieces[0].pts.map((p) => [p[0] * scale, p[1] * scale]);
const dense = [];
for (let i = 1; i < mapped.length; i++) {
  const [ax, ay] = mapped[i - 1], [bx, by] = mapped[i], len = Math.hypot(bx - ax, by - ay);
  for (let t = 0; t < len; t += 5) dense.push([ax + (bx - ax) * t / len, ay + (by - ay) * t / len]);
}
for (const options of [{ rMin: 9 }, { rMin: 9.5 }, { rMin: 8.5 }, { rMin: 9, passes: 5 }, { rMin: 9, kern: 2 }]) {
  const pts = traceTrack(line, { mpp: scale, cx: 0, cy: 0, ...options });
  let length = 0;
  for (let i = 0; i < pts.length; i++) {
    const next = pts[(i + 1) % pts.length];
    length += Math.hypot(next[0] - pts[i][0], next[1] - pts[i][1]);
  }
  const worst = Math.max(...dense.map(([x, y]) => Math.min(...pts.map((q) => Math.hypot(x - q[0], y - q[1])))));
  console.log(JSON.stringify(options), 'length', length.toFixed(0), 'worst gap', worst.toFixed(1));
}
process.exit(0);

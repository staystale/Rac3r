// _nearfar.mjs - THE NEAREST LAP POINT, near and far: the same answer as a plain scan everywhere,
// and what a call costs by distance from the lap.
import { nearestPointIndex } from '../../src/game/nearestpoint.ts';
const pts = Array.from({ length: 2000 }, (_, n) => { const a = n / 2000 * 2 * Math.PI; return { x: 636 * Math.cos(a), y: 636 * Math.sin(a) + 90 * Math.sin(5 * a) }; });
const sub = { pts }; let bad = 0, rnd = 7; const next = () => (rnd = (rnd * 16807) % 2147483647) / 2147483647;
for (let n = 0; n < 3000; n++) {
  const reach = [700, 1500, 9000][n % 3], x = (next() - 0.5) * 2 * reach, y = (next() - 0.5) * 2 * reach;
  let best = -1, low = Infinity; pts.forEach((p, i) => { const d = (x - p.x) ** 2 + (y - p.y) ** 2; if (d < low) { low = d; best = i; } });
  const got = nearestPointIndex(sub, x, y); if (got.index !== best || got.dist2 !== low) bad++;
}
for (const off of [5, 50, 200, 1000, 3000, 6000]) {
  const from = performance.now(); for (let n = 0; n < 200; n++) nearestPointIndex(sub, 636 + off + n * 0.01, 0);
  console.log(`${off} m off the lap: ${((performance.now() - from) / 200).toFixed(4)} ms a call`);
}
console.log(bad ? `FAILED: ${bad} of 3000 differ from the scan` : 'ALL OK: 3000 places, the same answer as the scan'); process.exitCode = bad ? 1 : 0;

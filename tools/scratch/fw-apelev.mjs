// fw-apelev.mjs - heights along the Albert Park lap (SRTM 30 m via Open Topo Data, read-only):
// samples the layout every 100 real m and writes lap-sample heights.
// node tools/scratch/fw-apelev.mjs <out.json>
import fs from 'node:fs';
import { ALBERTPARK_VENUE } from '../../src/world/levels/venues/albertpark.ts';
const ORIGIN = [-37.8497, 144.9690];
const mLat = 111320, mLon = 111320 * Math.cos(ORIGIN[0] * Math.PI / 180);
const data = ALBERTPARK_VENUE;
const pts = [];
for (const [name, dir] of data.layouts.gp) {
  const piece = data.pieces.find((p) => p.name === name);
  const line = dir > 0 ? piece.pts : piece.pts.slice().reverse();
  for (const p of line) pts.push(p);
}
const samples = [];
let carry = 0;
for (let i = 1; i < pts.length; i++) {
  const [ax, ay] = pts[i - 1], [bx, by] = pts[i], len = Math.hypot(bx - ax, by - ay);
  for (let t = carry; t < len; t += 100) samples.push([ax + (bx - ax) * t / len, ay + (by - ay) * t / len]);
  carry = ((carry - len) % 100 + 100) % 100;
}
const loc = (p) => `${(ORIGIN[0] - p[1] / mLat).toFixed(6)},${(ORIGIN[1] + p[0] / mLon).toFixed(6)}`;
const heights = [];
for (let i = 0; i < samples.length; i += 100) {
  const q = samples.slice(i, i + 100).map(loc).join('|');
  const body = await (await fetch(`https://api.opentopodata.org/v1/srtm30m?locations=${q}`, { headers: { 'User-Agent': 'map-tool/1.0' } })).json();
  if (body.status !== 'OK') throw new Error(JSON.stringify(body).slice(0, 200));
  heights.push(...body.results.map((r) => r.elevation));
}
fs.writeFileSync(process.argv[2], JSON.stringify(samples.map((p, i) => ({ x: +p[0].toFixed(1), y: +p[1].toFixed(1), h: heights[i] }))));
console.log(samples.length, Math.min(...heights), Math.max(...heights));
